package ws

import "encoding/json"

func init() {
	register("stopshare", func() Event { return &StopShare{} })
}

type StopShare struct{}

func (e *StopShare) Execute(rooms *Rooms, current ClientInfo) error {
	room, err := rooms.currentRoom(current)
	if err != nil {
		return err
	}

	room.Users[current.ID].Sharing = false

	for sid, session := range room.Sessions {
		if session.Host != current.ID {
			continue
		}

		if client, ok := room.Users[session.Client]; ok {
			payload, _ := json.Marshal(map[string]string{"sid": sid.String()})
			client.writeTimeout(Typed{Type: "endshare", Payload: payload})
		}
		delete(room.Sessions, sid)
	}

	return nil
}
