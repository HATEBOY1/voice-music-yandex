package config

import (
    "os"
)

type Config struct {
    Addr       string // :8080
    STTURL     string // http://localhost:8001
    YandexToken string // OAuth-токен Яндекс.Музыки (опционально)
}

func Load() Config {
    c := Config{
        Addr:    getenv("GATEWAY_ADDR", ":8080"),
        STTURL:  getenv("STT_URL", "http://localhost:8001"),
        YandexToken: os.Getenv("YANDEX_MUSIC_TOKEN"),
    }
    return c
}

func getenv(k, def string) string {
    if v := os.Getenv(k); v != "" {
        return v
    }
    return def
}