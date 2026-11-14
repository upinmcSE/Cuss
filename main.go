package main

import (
	"net/http"

	"github.com/rs/zerolog"
	"github.com/rs/zerolog/log"
	"github.com/upinmcse/cuss/internal/router"
	"github.com/upinmcse/cuss/internal/ws"
	"github.com/upinmcse/cuss/pkg/logger"
)

func main() {
	logger.Init(zerolog.DebugLevel)

	rooms := ws.NewRooms()
	go rooms.Start()

	mux := router.Router(rooms)
	log.Fatal().Err((http.ListenAndServe(":8080", mux))).Msg("Server stopped")
}
