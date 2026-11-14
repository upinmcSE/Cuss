package ws

import (
	"encoding/json"

	"github.com/rs/xid"
)

type P2PMessage struct {
	SID   xid.ID          `json:"sid"`
	Value json.RawMessage `json:"value"`
}

type HostSession struct {
	ID   xid.ID `json:"id"`
	Peer xid.ID `json:"peer"`
}

type ClientSession struct {
	ID   xid.ID `json:"id"`
	Peer xid.ID `json:"peer"`
}
