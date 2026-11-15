package ws

import (
	"encoding/json"
	"fmt"
)

func init() {
	register("hostoffer", func() Event { return &HostOffer{} })
}

type HostOffer P2PMessage

func (e *HostOffer) Execute(rooms *Rooms, current ClientInfo) error {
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
	room.Users[session.Client].writeTimeout(Typed{Type: "hostoffer", Payload: payload})
	return nil
}
