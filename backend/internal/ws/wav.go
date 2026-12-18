package ws

import (
    "encoding/base64"
    "errors"
)

func decodeWavB64(b64 string) ([]byte, error) {
    if b64 == "" {
        return nil, errors.New("empty audio")
    }
    b, err := base64.StdEncoding.DecodeString(b64)
    if err != nil {
        return nil, err
    }
    if len(b) < 44 || string(b[0:4]) != "RIFF" || string(b[8:12]) != "WAVE" {
        return nil, errors.New("not a WAV file")
    }
    return b, nil
}