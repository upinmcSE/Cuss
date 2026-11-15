package ws

import (
	"net"
	"time"

	"github.com/gorilla/websocket"
	"github.com/rs/xid"
	"github.com/rs/zerolog/log"
)

type Client struct {
	conn *websocket.Conn
	info ClientInfo
	read chan<- ClientMessage
}

type ClientMessage struct {
	Info     ClientInfo
	Incoming Event
}

type ClientInfo struct {
	ID               xid.ID // unique
	Write            chan Typed
	Addr             net.IP
	Authenticated    bool
	AuthenticateUser string
}

func newClient(conn *websocket.Conn, read chan ClientMessage, authenticated bool, user string) *Client {
	write := make(chan Typed, 1)
	addr, _ := conn.RemoteAddr().(*net.TCPAddr)

	var ip net.IP
	if addr != nil {
		ip = addr.IP
	}

	return &Client{
		conn: conn,
		info: ClientInfo{
			ID:               xid.New(),
			Addr:             ip,
			Write:            write,
			Authenticated:    authenticated,
			AuthenticateUser: user,
		},
		read: read,
	}
}

func (c *Client) startReading() {
	defer c.conn.Close()
	defer func() {
		c.read <- ClientMessage{
			Info:     c.info,
			Incoming: &Disconnected{},
		}
	}()

	c.conn.SetReadDeadline(time.Now().Add(60 * time.Second))
	c.conn.SetPongHandler(func(string) error {
		c.conn.SetReadDeadline(time.Now().Add(60 * time.Second))
		return nil
	})

	for {
		t, m, err := c.conn.NextReader()
		if err != nil {
			return
		}

		if t == websocket.BinaryMessage {
			continue
		}

		event, err := ReadTypedIncoming(m)
		if err != nil {
			continue
		}

		c.read <- ClientMessage{
			Info:     c.info,
			Incoming: event,
		}
	}
}

func (c *Client) startWriting(pingPeriod time.Duration) {
	ticker := time.NewTicker(pingPeriod)
	defer ticker.Stop()
	defer c.conn.Close()
	for {
		select {
		case msg := <-c.info.Write:
			if err := c.conn.WriteJSON(msg); err != nil {
				log.Debug().Err(err).Str("client", c.info.ID.String()).Msg("write failed")
				return
			}
		case <-ticker.C:
			if err := c.conn.WriteMessage(websocket.PingMessage, nil); err != nil {
				log.Debug().Err(err).Str("client", c.info.ID.String()).Msg("ping failed")
				return
			}
		}
	}
}
