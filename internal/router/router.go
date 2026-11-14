package router

import (
	"fmt"
	"log"
	"net/http"
	"time"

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

type Client struct {
	conn  *websocket.Conn
	write chan ws.Typed
}

func (c *Client) startReading() {
	defer c.conn.Close()

	c.conn.SetReadDeadline(time.Now().Add(60 * time.Second))
	c.conn.SetPongHandler(func(string) error {
		c.conn.SetReadDeadline(time.Now().Add(60 * time.Second))
		return nil
	})

	for {
		var msg ws.Typed

		if err := c.conn.ReadJSON(&msg); err != nil {
			return
		}

		if msg.Type == "ping" {
			c.write <- ws.Typed{
				Type:    "pong",
				Payload: msg.Payload,
			}
		}
	}
}

func (c *Client) startWriting(pingPeriod time.Duration) {
	ticker := time.NewTicker(pingPeriod)
	defer ticker.Stop()
	defer c.conn.Close()

	for {
		select {
		case msg := <-c.write:
			if err := c.conn.WriteJSON(msg); err != nil {
				break
			}
		case <-ticker.C:
			log.Println("sending ping to client")
			if err := c.conn.WriteMessage(websocket.PingMessage, nil); err != nil {
				return
			}
		}
	}
}

func streamHandler(w http.ResponseWriter, r *http.Request) {
	conn, err := wsUpgrader.Upgrade(w, r, nil)
	if err != nil {
		return
	}

	defer conn.Close()

	client := &Client{
		conn:  conn,
		write: make(chan ws.Typed, 1),
	}

	go client.startWriting(10 * time.Second) // goroutine

	client.startReading() // main goroutine
}

func Router() *http.ServeMux {
	r := http.NewServeMux()

	r.HandleFunc("GET /health", healthHandler)

	r.HandleFunc("GET /config", configHandle)

	r.HandleFunc("/stream", streamHandler)
	return r
}
