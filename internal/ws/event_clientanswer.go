package ws

import (
	"encoding/json"
	"fmt"
)

func init() {
	register("clientanswer", func() Event { return &ClientAnswer{} })
}

type ClientAnswer P2PMessage

func (e *ClientAnswer) Execute(rooms *Rooms, current ClientInfo) error {
	room, err := rooms.currentRoom(current)
	if err != nil {
		return err
	}

	session, ok := room.Sessions[e.SID]
	if !ok {
		return nil
	}
	if session.Client != current.ID {
		return fmt.Errorf("permission denied for session %s", e.SID)
	}

	payload, err := json.Marshal(e)
	if err != nil {
		return err
	}
	room.Users[session.Host].writeTimeout(Typed{Type: "clientanswer", Payload: payload})
	return nil
}
