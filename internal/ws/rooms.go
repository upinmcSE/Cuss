package ws

import (
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"time"

	"github.com/gorilla/websocket"
	"github.com/rs/xid"
	"github.com/rs/zerolog/log"
	"github.com/upinmcse/cuss/internal/auth"
)

type Rooms struct {
	Rooms     map[string]*Room
	Incoming  chan ClientMessage
	connected map[xid.ID]string
	upgrader  websocket.Upgrader
	Users     *auth.Users
	AuthMode  string
}

func NewRooms(users *auth.Users) *Rooms {
	return &Rooms{
		Rooms:     map[string]*Room{},
		Incoming:  make(chan ClientMessage),
		connected: map[xid.ID]string{},
		Users:     users,
		AuthMode:  "none",
		upgrader: websocket.Upgrader{
			ReadBufferSize:  1024,
			WriteBufferSize: 1024,
			CheckOrigin:     func(r *http.Request) bool { return true },
		},
	}
}

func (r *Rooms) Upgrade(w http.ResponseWriter, req *http.Request) {
	conn, err := r.upgrader.Upgrade(w, req, nil)
	if err != nil {
		log.Error().Err(err).Msg("Websocket upgrade failed")
		return
	}

	user, loggedIn := r.Users.CurrentUser(req)
	c := newClient(conn, r.Incoming, loggedIn, user)
	log.Debug().Str("client", c.info.ID.String()).Msg("Client connected")

	go c.startWriting(10 * time.Second)
	c.startReading()

	log.Debug().Str("client", c.info.ID.String()).Msg("Client reading loop exited")
}

func (r *Rooms) Start() {
	for msg := range r.Incoming {
		log.Debug().
			Str("client", msg.Info.ID.String()).
			Str("event", fmt.Sprintf("%T", msg.Incoming)).
			Msg("executing event")

		if err := msg.Incoming.Execute(r, msg.Info); err != nil {
			log.Warn().Err(err).
				Str("client", msg.Info.ID.String()).
				Msg("Event execution failed")

			payload, _ := json.Marshal(map[string]string{"message": err.Error()})

			select {
			case msg.Info.Write <- Typed{Type: "error", Payload: payload}:
			case <-time.After(2 * time.Second):
			}
		}
	}
}

func (r *Rooms) currentRoom(info ClientInfo) (*Room, error) {
	roomID, ok := r.connected[info.ID]
	if !ok {
		return nil, errors.New("not in a room")
	}
	room, ok := r.Rooms[roomID]
	if !ok {
		return nil, errors.New("room not found")
	}
	return room, nil
}
