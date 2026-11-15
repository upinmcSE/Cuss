package router

import (
	"encoding/json"
	"fmt"
	"net/http"

	"github.com/prometheus/client_golang/prometheus/promhttp"
	"github.com/upinmcse/cuss/internal/auth"
	"github.com/upinmcse/cuss/internal/middleware"
	"github.com/upinmcse/cuss/internal/ws"
	"github.com/upinmcse/cuss/web"
)

func healthHandler(w http.ResponseWriter, r *http.Request) {
	fmt.Fprintf(w, "ok")
}

func metricsHandler(w http.ResponseWriter, r *http.Request) {
	fmt.Fprintf(w, "metrics")
}

type UIConfig struct {
	AuthMode string `json:"authMode"`
	LoggedIn bool   `json:"loggedIn"`
	User     string `json:"user"`
}

func configHandler(rooms *ws.Rooms, users *auth.Users) http.HandlerFunc {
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

func InitRouter(rooms *ws.Rooms, users *auth.Users) http.Handler {
	r := http.NewServeMux()

	r.HandleFunc("GET /health", healthHandler)
	r.HandleFunc("GET /config", configHandler(rooms, users))
	r.HandleFunc("/stream", rooms.Upgrade)

	r.HandleFunc("POST /login", users.Authenticate)
	r.HandleFunc("POST /logout", users.Logout)

	r.Handle("GET /metrics", middleware.BasicAuthMiddleware(promhttp.Handler(), users))

	r.Handle("/", web.Handler())

	return middleware.CORSMiddleware(r)
}
