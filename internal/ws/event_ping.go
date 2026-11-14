package ws

type Ping struct{}

func init() { register("ping", func() Event { return &Ping{} }) }

func (p *Ping) Execute(rooms *Rooms, clientInfo ClientInfo) error {
	clientInfo.Write <- Typed{
		Type: "pong",
	}

	return nil
}
