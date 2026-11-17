package handler

import (
	"encoding/json"
	"net/http"

	"github.com/upinmcse/cuss/internal/auth"
	"github.com/upinmcse/cuss/internal/ws"
)

type UIConfig struct {
	AuthMode string `json:"authMode"`
	LoggedIn bool   `json:"loggedIn"`
	User     string `json:"user"`
}

func ConfigHandler(rooms *ws.Rooms, users *auth.Users) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		user, loggedIn := users.CurrentUser(r)
		w.Header().Set("Content-Type", "application/json")
		_ = json.NewEncoder(w).Encode(UIConfig{
			AuthMode: rooms.AuthMode,
			LoggedIn: loggedIn,
			User:     user,
		})
	}
}
