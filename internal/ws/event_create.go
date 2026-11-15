package ws

import (
	"errors"

	"github.com/rs/xid"
	"github.com/rs/zerolog/log"
	"github.com/upinmcse/cuss/internal/metrics"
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

	switch rooms.AuthMode {
	case "none":
	case "all":
		if !clientInfo.Authenticated {
			return errors.New("You need to login")
		}
	default:
		return errors.New("Invalid authmode: " + rooms.AuthMode)
	}

	name := e.UserName
	if clientInfo.Authenticated {
		name = clientInfo.AuthenticateUser
	}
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

	metrics.RoomsCreatedTotal.Inc()

	room.notifyInfoChanged()

	log.Info().
		Str("room", e.ID).
		Str("client", clientInfo.ID.String()).
		Msg("room created")

	return nil
}
