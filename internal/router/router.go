package router

import (
	"fmt"
	"net/http"

	"github.com/upinmcse/cuss/internal/ws"
)

func healthHandler(w http.ResponseWriter, r *http.Request) {
	fmt.Fprintf(w, "ok")
}

func configHandle(w http.ResponseWriter, r *http.Request) {
	fmt.Fprintf(w, "config")
}

func Router(rooms *ws.Rooms) *http.ServeMux {
	r := http.NewServeMux()

	r.HandleFunc("GET /health", healthHandler)

	r.HandleFunc("GET /config", configHandle)

	r.HandleFunc("/stream", rooms.Upgrade)

	return r
}
