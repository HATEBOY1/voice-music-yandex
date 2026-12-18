package intent

import (
	"regexp"
	"strings"
)

type Action string

const (
	ActionNext    Action = "next"
	ActionPrev    Action = "prev"
	ActionPlay    Action = "play"
	ActionPause   Action = "pause"
	ActionSearch  Action = "search"
	ActionUnknown Action = "unknown"
)

type Command struct {
	Action Action `json:"action"`
	Query  string `json:"query,omitempty"`
	Raw    string `json:"raw"`
}

var (
	reNext   = regexp.MustCompile(`(?i)\b(следующ\w*|дальше|переключи|next)\b`)
	rePrev   = regexp.MustCompile(`(?i)\b(предыдущ\w*|назад|prev)\b`)
	rePause  = regexp.MustCompile(`(?i)\b(пауз\w*|стоп|останов\w*|pause|stop)\b`)
	rePlay   = regexp.MustCompile(`(?i)\b(продолж\w*|играй|возобнов\w*|play)\b`)
	reSearch = regexp.MustCompile(`(?i)\b(включи|поставь|найди|запусти|сыграй)\s+(.+)`)
)

func Parse(text string) Command {
	raw := text
	t := strings.ToLower(strings.TrimSpace(text))
	c := Command{Action: ActionUnknown, Raw: raw}
	if t == "" {
		return c
	}

	if m := reSearch.FindStringSubmatch(t); len(m) > 1 {
		c.Action = ActionSearch
		c.Query = strings.TrimSpace(m[1])
		// убираем вежливые хвосты
		c.Query = strings.TrimSuffix(c.Query, " пожалуйста")
		return c
	}

	switch {
	case reNext.MatchString(t):
		c.Action = ActionNext
	case rePrev.MatchString(t):
		c.Action = ActionPrev
	case rePause.MatchString(t):
		c.Action = ActionPause
	case rePlay.MatchString(t):
		c.Action = ActionPlay
	}
	return c
}
