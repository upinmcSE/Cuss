package ws

type Event interface {
	Execute(rooms *Rooms, clientInfo ClientInfo) error
}
