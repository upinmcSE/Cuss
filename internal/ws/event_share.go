package ws

import (
	"encoding/json"

	"github.com/rs/xid"
	"github.com/upinmcse/cuss/internal/metrics"
)

func init() {
	register("share", func() Event { return &StartShare{} })
}

type StartShare struct{}

func (e *StartShare) Execute(rooms *Rooms, current ClientInfo) error {
	room, err := rooms.currentRoom(current)
	if err != nil {
		return err
	}

	room.Users[current.ID].Sharing = true

	for id, user := range room.Users {
		if id == current.ID {
			continue
		}

		sid := xid.New()
		room.Sessions[sid] = &RoomSession{Host: current.ID, Client: id}

		metrics.SessionsCreatedTotal.Inc()

		hostPayload, _ := json.Marshal(HostSession{ID: sid, Peer: id})
		clientPayload, _ := json.Marshal(ClientSession{ID: sid, Peer: current.ID})

		room.Users[current.ID].writeTimeout(Typed{Type: "hostsession", Payload: hostPayload})
		user.writeTimeout(Typed{Type: "clientsession", Payload: clientPayload})
	}

	return nil
}
