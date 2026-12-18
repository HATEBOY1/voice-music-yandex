package main

import (
	"context"
	"encoding/json"
	"log"
	"net/http"
	"time"

	"voice-music-yandex/backend/internal/config"
	"voice-music-yandex/backend/internal/stt"
	"voice-music-yandex/backend/internal/ws"
	"voice-music-yandex/backend/internal/yandex"
)

func main() {
	cfg := config.Load()

	sttClient := stt.New(cfg.STTURL)
	yandexClient := yandex.New(cfg.YandexToken)

	h := ws.NewHandler(sttClient, yandexClient)

	mux := http.NewServeMux()
	mux.HandleFunc("/ws", h.ServeWS)

	mux.HandleFunc("/health", func(w http.ResponseWriter, r *http.Request) {
		ctx, cancel := context.WithTimeout(r.Context(), 3*time.Second)
		defer cancel()

		sttOK := "ok"
		if err := sttClient.Health(ctx); err != nil {
			sttOK = "down: " + err.Error()
		}
		writeJSON(w, 200, map[string]any{
			"status": "ok",
			"stt":    sttOK,
			"yandex": yandexClient.Enabled(),
		})
	})

	log.Printf("gateway listening on %s", cfg.Addr)
	log.Printf("stt: %s, yandex: %v", cfg.STTURL, yandexClient.Enabled())
	log.Fatal(http.ListenAndServe(cfg.Addr, mux))
}

func writeJSON(w http.ResponseWriter, code int, v any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(code)
	_ = json.NewEncoder(w).Encode(v)
}
