package ws

import "voice-music-yandex/backend/internal/intent"

// ClientMsg — что присылает клиент
type ClientMsg struct {
	Type string `json:"type"`           // "audio" | "end" | "ping"
	Data string `json:"data,omitempty"` // base64 WAV (только для type=audio)
}

// ServerMsg — что шлёт сервер
type ServerMsg struct {
	Type    string        `json:"type"`              // "text" | "command" | "track" | "error" | "pong"
	Text    string        `json:"text,omitempty"`    // распознанный текст
	Action  intent.Action `json:"action,omitempty"`  // next/prev/play/pause/search
	Query   string        `json:"query,omitempty"`   // для search
	Track   *TrackInfo    `json:"track,omitempty"`   // результат поиска
	Message string        `json:"message,omitempty"` // для error
}

type TrackInfo struct {
	ID       string `json:"id"`
	Title    string `json:"title"`
	Artist   string `json:"artist"`
	Album    string `json:"album,omitempty"`
	URL      string `json:"url,omitempty"`
	CoverURL string `json:"cover_url,omitempty"`
}
