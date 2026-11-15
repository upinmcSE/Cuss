package ws

import (
	"encoding/json"
	"net"
	"time"

	"github.com/rs/xid"
)

type Room struct {
	ID       string
	Users    map[xid.ID]*User
	Sessions map[xid.ID]*RoomSession
}

type RoomSession struct {
	Host   xid.ID
	Client xid.ID
}

type User struct {
	ID      xid.ID
	Addr    net.IP
	Name    string
	Owner   bool
	Sharing bool
	Write   chan<- Typed
}

type RoomInfo struct {
	ID    string     `json:"id"`
	Users []UserInfo `json:"users"`
}

type UserInfo struct {
	ID      string `json:"id"`
	Name    string `json:"name"`
	Owner   bool   `json:"owner"`
	Sharing bool   `json:"sharing"`
	You     bool   `json:"you"`
}

func (r *Room) notifyInfoChanged() {
	for _, current := range r.Users {
		users := make([]UserInfo, 0, len(r.Users))
		for _, u := range r.Users {
			users = append(users, UserInfo{
				ID:      u.ID.String(),
				Name:    u.Name,
				Owner:   u.Owner,
				Sharing: u.Sharing,
				You:     u.ID == current.ID,
			})
		}

		payload, err := json.Marshal(RoomInfo{ID: r.ID, Users: users})
		if err != nil {
			continue
		}

		select {
		case current.Write <- Typed{Type: "room", Payload: payload}:
		case <-time.After(2 * time.Second):
		}
	}
}

func (u *User) writeTimeout(msg Typed) {
	select {
	case u.Write <- msg:
	case <-time.After(2 * time.Second):
	}
}
