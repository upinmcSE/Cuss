package cmd

import (
	"fmt"
	"net/http"

	"github.com/rs/zerolog"
	"github.com/rs/zerolog/log"
	"github.com/upinmcse/cuss/config"
	"github.com/upinmcse/cuss/internal/auth"
	"github.com/upinmcse/cuss/internal/router"
	"github.com/upinmcse/cuss/internal/ws"
	"github.com/upinmcse/cuss/pkg/logger"
)

func StartCuss() {
	cfg, err := config.LoadConfig()
	if err != nil {
		log.Fatal().Err(err).Msg("Failed to load config")
	}

	logger.InitLogger(zerolog.DebugLevel)

	users, err := auth.ReadUsersFile(cfg.Auth.UsersFile, []byte(cfg.Auth.Secret), cfg.Auth.SessionTimeout)
	if err != nil {
		log.Fatal().Err(err).Msg("Failed to read users file")
	}

	rooms := ws.NewRooms(users)
	rooms.AuthMode = cfg.UI.AuthMode
	go rooms.Start()

	mux := router.InitRouter(rooms, users)

	addr := fmt.Sprintf(":%d", cfg.Server.Port)
	log.Fatal().Err((http.ListenAndServe(addr, mux))).Msg("Server stopped")
}
