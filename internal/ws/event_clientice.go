package ws

import (
	"encoding/json"
	"fmt"
)

func init() {
	register("clientice", func() Event { return &ClientICE{} })
}

type ClientICE P2PMessage

func (e *ClientICE) Execute(rooms *Rooms, current ClientInfo) error {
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
	room.Users[session.Host].writeTimeout(Typed{Type: "clientice", Payload: payload})
	return nil
}
