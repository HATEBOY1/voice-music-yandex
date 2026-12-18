package ws

import (
	"context"
	"encoding/json"
	"log"
	"net/http"
	"time"

	"voice-music-yandex/backend/internal/intent"
	"voice-music-yandex/backend/internal/stt"
	"voice-music-yandex/backend/internal/yandex"

	"github.com/gorilla/websocket"
)

type Handler struct {
	stt    *stt.Client
	yandex *yandex.Client
}

func NewHandler(s *stt.Client, y *yandex.Client) *Handler {
	return &Handler{stt: s, yandex: y}
}

var upgrader = websocket.Upgrader{
	CheckOrigin:     func(r *http.Request) bool { return true },
	ReadBufferSize:  1 << 20, // 1 МБ
	WriteBufferSize: 1 << 20,
}

func (h *Handler) ServeWS(w http.ResponseWriter, r *http.Request) {
	conn, err := upgrader.Upgrade(w, r, nil)
	if err != nil {
		log.Println("ws upgrade:", err)
		return
	}
	defer conn.Close()
	log.Printf("ws connected: %s", r.RemoteAddr)

	var audioB64 string

	for {
		_, raw, err := conn.ReadMessage()
		if err != nil {
			log.Printf("ws read: %v", err)
			return
		}
		var m ClientMsg
		if err := json.Unmarshal(raw, &m); err != nil {
			log.Printf("bad json: %v", err)
			send(conn, ServerMsg{Type: "error", Message: "bad json"})
			continue
		}

		switch m.Type {
		case "ping":
			send(conn, ServerMsg{Type: "pong"})

		case "audio":
			audioB64 = m.Data

		case "end":
			if audioB64 == "" {
				send(conn, ServerMsg{Type: "error", Message: "no audio"})
				continue
			}
			wav, err := decodeWavB64(audioB64)
			if err != nil {
				send(conn, ServerMsg{Type: "error", Message: err.Error()})
				audioB64 = ""
				continue
			}
			audioB64 = ""

			ctx, cancel := context.WithTimeout(r.Context(), 30*time.Second)
			text, err := h.stt.Transcribe(ctx, wav)
			cancel()
			if err != nil {
				log.Printf("stt: %v", err)
				send(conn, ServerMsg{Type: "error", Message: "stt failed"})
				continue
			}
			send(conn, ServerMsg{Type: "text", Text: text})

			cmd := intent.Parse(text)
			log.Printf("text=%q -> action=%s query=%q", text, cmd.Action, cmd.Query)

			switch cmd.Action {
			case intent.ActionUnknown:
				send(conn, ServerMsg{Type: "error", Message: "unknown command"})

			case intent.ActionSearch:
				if !h.yandex.Enabled() {
					send(conn, ServerMsg{Type: "error", Message: "yandex token not configured"})
					continue
				}
				ctx2, cancel2 := context.WithTimeout(r.Context(), 10*time.Second)
				track, err := h.yandex.SearchTrack(ctx2, cmd.Query)
				cancel2()
				if err != nil {
					log.Printf("yandex: %v", err)
					send(conn, ServerMsg{Type: "error", Message: err.Error()})
					continue
				}
				send(conn, ServerMsg{
					Type:   "track",
					Action: intent.ActionSearch,
					Query:  cmd.Query,
					Track: &TrackInfo{
						ID:       track.ID,
						Title:    track.Title,
						Artist:   track.Artist,
						Album:    track.Album,
						URL:      track.URL,
						CoverURL: track.CoverURL,
					},
				})
				// дополнительно просим клиента переключиться
				send(conn, ServerMsg{Type: "command", Action: intent.ActionPlay})

			default:
				// next/prev/play/pause — клиент сам нажмёт медиа-клавишу
				send(conn, ServerMsg{Type: "command", Action: cmd.Action})
			}
		}
	}
}

func send(c *websocket.Conn, m ServerMsg) {
	if err := c.WriteJSON(m); err != nil {
		log.Printf("ws write: %v", err)
	}
}
