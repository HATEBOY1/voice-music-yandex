package yandex

import (
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"net/url"
	"strconv"
	"time"
)

const apiBase = "https://api.music.yandex.net"

type Client struct {
	token string
	http  *http.Client
}

func New(token string) *Client {
	return &Client{
		token: token,
		http:  &http.Client{Timeout: 10 * time.Second},
	}
}

func (c *Client) Enabled() bool { return c.token != "" }

type searchResp struct {
	Result struct {
		Tracks struct {
			Results []struct {
				ID      json.Number `json:"id"`
				Title   string      `json:"title"`
				Artists []struct {
					Name string `json:"name"`
				} `json:"artists"`
				Albums []struct {
					Title string `json:"title"`
				} `json:"albums"`
			} `json:"results"`
		} `json:"tracks"`
	} `json:"result"`
}

// SearchTrack ищет один трек по запросу. Возвращает первый результат.
func (c *Client) SearchTrack(ctx context.Context, query string) (*Track, error) {
	if !c.Enabled() {
		return nil, fmt.Errorf("yandex token not configured")
	}
	u := fmt.Sprintf("%s/search?text=%s&type=track&page=0&pageSize=1",
		apiBase, url.QueryEscape(query))

	req, err := http.NewRequestWithContext(ctx, http.MethodGet, u, nil)
	if err != nil {
		return nil, err
	}
	req.Header.Set("Authorization", "OAuth "+c.token)

	resp, err := c.http.Do(req)
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()

	if resp.StatusCode != 200 {
		return nil, fmt.Errorf("yandex search %d", resp.StatusCode)
	}

	var sr searchResp
	if err := json.NewDecoder(resp.Body).Decode(&sr); err != nil {
		return nil, err
	}
	if len(sr.Result.Tracks.Results) == 0 {
		return nil, fmt.Errorf("no tracks found for %q", query)
	}

	r := sr.Result.Tracks.Results[0]
	t := &Track{Title: r.Title}
	if id, err := r.ID.Int64(); err == nil {
		t.ID = strconv.FormatInt(id, 10)
		t.URL = fmt.Sprintf("https://music.yandex.ru/track/%d", id)
	}
	if len(r.Artists) > 0 {
		t.Artist = r.Artists[0].Name
	}
	if len(r.Albums) > 0 {
		t.Album = r.Albums[0].Title
	}
	return t, nil
}
