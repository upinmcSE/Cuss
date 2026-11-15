package ws

import (
	"errors"

	"github.com/rs/xid"
	"github.com/rs/zerolog/log"
)

func init() {
	register("create", func() Event { return &Create{} })
}

type Create struct {
	ID       string `json:"id"`
	UserName string `json:"username"`
}

func (e *Create) Execute(rooms *Rooms, clientInfo ClientInfo) error {
	if rooms.connected[clientInfo.ID] != "" {
		return errors.New("Already in a room")
	}

	if _, ok := rooms.Rooms[e.ID]; ok {
		return errors.New("Room already exists")
	}

	name := e.UserName
	if name == "" {
		name = clientInfo.ID.String()
	}

	room := &Room{
		ID: e.ID,
		Users: map[xid.ID]*User{
			clientInfo.ID: {
				ID:    clientInfo.ID,
				Addr:  clientInfo.Addr,
				Name:  name,
				Owner: true,
				Write: clientInfo.Write,
			},
		},
		Sessions: map[xid.ID]*RoomSession{},
	}

	rooms.Rooms[e.ID] = room
	rooms.connected[clientInfo.ID] = room.ID

	room.notifyInfoChanged()

	log.Info().
		Str("room", e.ID).
		Str("client", clientInfo.ID.String()).
		Msg("room created")

	return nil
}
