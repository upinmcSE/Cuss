package ws

import "encoding/json"

type Typed struct {
	Type    string          `json:"type"`
	Payload json.RawMessage `json:"payload"`
}
