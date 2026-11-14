package ws

import (
	"errors"

	"github.com/rs/zerolog/log"
)

func init() {
	register("join", func() Event { return &Join{} })
}

type Join struct {
	ID       string `json:"id"`
	UserName string `json:"username"`
}

func (e *Join) Execute(rooms *Rooms, clientInfo ClientInfo) error {
	if rooms.connected[clientInfo.ID] != "" {
		return errors.New("Already in a room")
	}

	room, ok := rooms.Rooms[e.ID]
	if !ok {
		return errors.New("Room does not exist")
	}

	name := e.UserName
	if name == "" {
		name = clientInfo.ID.String()
	}

	room.Users[clientInfo.ID] = &User{
		ID:    clientInfo.ID,
		Addr:  clientInfo.Addr,
		Name:  name,
		Owner: false,
		Write: clientInfo.Write,
	}
	rooms.connected[clientInfo.ID] = room.ID

	room.notifyInfoChanged()

	log.Info().
		Str("room", e.ID).
		Str("client", clientInfo.ID.String()).
		Int("users", len(room.Users)).
		Msg("user joined room")

	return nil
}
