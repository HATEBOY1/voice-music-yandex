package stt

import (
    "bytes"
    "context"
    "encoding/json"
    "fmt"
    "io"
    "mime/multipart"
    "net/http"
    "time"
)

type Client struct {
    baseURL string
    http    *http.Client
}

func New(baseURL string) *Client {
    return &Client{
        baseURL: baseURL,
        http:    &http.Client{Timeout: 30 * time.Second},
    }
}

type TranscribeResponse struct {
    Text     string `json:"text"`
    Language string `json:"language"`
}

func (c *Client) Transcribe(ctx context.Context, wav []byte) (string, error) {
    var body bytes.Buffer
    mw := multipart.NewWriter(&body)
    fw, err := mw.CreateFormFile("file", "audio.wav")
    if err != nil {
        return "", err
    }
    if _, err := fw.Write(wav); err != nil {
        return "", err
    }
    if err := mw.Close(); err != nil {
        return "", err
    }

    req, err := http.NewRequestWithContext(ctx, http.MethodPost, c.baseURL+"/transcribe", &body)
    if err != nil {
        return "", err
    }
    req.Header.Set("Content-Type", mw.FormDataContentType())

    resp, err := c.http.Do(req)
    if err != nil {
        return "", fmt.Errorf("stt request: %w", err)
    }
    defer resp.Body.Close()

    if resp.StatusCode != http.StatusOK {
        b, _ := io.ReadAll(resp.Body)
        return "", fmt.Errorf("stt %d: %s", resp.StatusCode, string(b))
    }

    var r TranscribeResponse
    if err := json.NewDecoder(resp.Body).Decode(&r); err != nil {
        return "", fmt.Errorf("stt decode: %w", err)
    }
    return r.Text, nil
}

// Health — проверка доступности STT
func (c *Client) Health(ctx context.Context) error {
    req, err := http.NewRequestWithContext(ctx, http.MethodGet, c.baseURL+"/health", nil)
    if err != nil {
        return err
    }
    resp, err := c.http.Do(req)
    if err != nil {
        return err
    }
    defer resp.Body.Close()
    if resp.StatusCode != http.StatusOK {
        return fmt.Errorf("stt health %d", resp.StatusCode)
    }
    return nil
}