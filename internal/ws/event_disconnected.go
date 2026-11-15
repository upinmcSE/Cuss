package ws

import "github.com/rs/zerolog/log"

type Disconnected struct{}

func (e *Disconnected) Execute(rooms *Rooms, clientInfo ClientInfo) error {
	roomID, ok := rooms.connected[clientInfo.ID]
	if !ok || roomID == "" {
		return nil
	}

	room, ok := rooms.Rooms[roomID]
	if !ok {
		delete(rooms.connected, clientInfo.ID)
		return nil
	}

	for sid, s := range room.Sessions {
		if s.Host == clientInfo.ID || s.Client == clientInfo.ID {
			delete(room.Sessions, sid)
		}
	}

	delete(room.Users, clientInfo.ID)
	delete(rooms.connected, clientInfo.ID)
	log.Info().Str("room", roomID).Str("client", clientInfo.ID.String()).Msg("user left room")

	if len(room.Users) == 0 {
		delete(rooms.Rooms, roomID)
		log.Info().Str("room", roomID).Msg("room closed (empty)")
		return nil
	}

	room.notifyInfoChanged()
	return nil
}
