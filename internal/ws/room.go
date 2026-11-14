package ws

import (
	"encoding/json"
	"net"
	"time"

	"github.com/rs/xid"
)

type Room struct {
	ID    string
	Users map[xid.ID]*User
}

type User struct {
	ID    xid.ID
	Addr  net.IP
	Name  string
	Owner bool
	Write chan<- Typed
}

type RoomInfo struct {
	ID    string   `json:"id"`
	Users []string `json:"users"`
}

func (r *Room) notifyInfoChanged() {
	names := make([]string, 0, len(r.Users))
	for _, u := range r.Users {
		names = append(names, u.Name)
	}

	payload, err := json.Marshal(RoomInfo{
		ID:    r.ID,
		Users: names,
	})

	if err != nil {
		return
	}

	for _, u := range r.Users {
		select {
		case u.Write <- Typed{
			Type:    "room",
			Payload: payload,
		}:
		case <-time.After((2 * time.Second)):
		}
	}
}
