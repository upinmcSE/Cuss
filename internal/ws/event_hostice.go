package ws

import (
	"encoding/json"
	"fmt"
)

func init() {
	register("hostice", func() Event { return &HostICE{} })
}

type HostICE P2PMessage

func (e *HostICE) Execute(rooms *Rooms, current ClientInfo) error {
	room, err := rooms.currentRoom(current)
	if err != nil {
		return err
	}

	session, ok := room.Sessions[e.SID]
	if !ok {
		return nil
	}
	if session.Host != current.ID {
		return fmt.Errorf("permission denied for session %s", e.SID)
	}

	payload, err := json.Marshal(e)
	if err != nil {
		return err
	}
	room.Users[session.Client].writeTimeout(Typed{Type: "hostice", Payload: payload})
	return nil
}
