package router

import (
	"fmt"
	"net/http"

	"github.com/gorilla/websocket"
	"github.com/upinmcse/cuss/internal/ws"
)

var wsUpgrader = websocket.Upgrader{
	ReadBufferSize:  1024,
	WriteBufferSize: 1024,
	CheckOrigin:     func(r *http.Request) bool { return true },
}

func healthHandler(w http.ResponseWriter, r *http.Request) {
	fmt.Fprintf(w, "ok")
}

func configHandle(w http.ResponseWriter, r *http.Request) {
	fmt.Fprintf(w, "config")
}

func streamHandler(w http.ResponseWriter, r *http.Request) {
	conn, err := wsUpgrader.Upgrade(w, r, nil)
	if err != nil {
		return
	}
	defer conn.Close()

	for {
		var msg ws.Typed
		if err := conn.ReadJSON(&msg); err != nil {
			break
		}

		if msg.Type == "ping" {
			conn.WriteJSON(ws.Typed{
				Type:    "pong",
				Payload: msg.Payload,
			})
		}

	}
}

func Router() *http.ServeMux {
	r := http.NewServeMux()

	r.HandleFunc("GET /health", healthHandler)

	r.HandleFunc("GET /config", configHandle)

	r.HandleFunc("/stream", streamHandler)
	return r
}
