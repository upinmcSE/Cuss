package cmd

import (
	"context"
	"errors"
	"fmt"
	"net/http"
	"os/signal"
	"syscall"
	"time"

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

	logger.InitLogger(zerolog.DebugLevel, logger.FileConfig{
		Path:       cfg.Log.FilePath,
		MaxSizeMB:  cfg.Log.MaxSizeMB,
		MaxBackups: cfg.Log.MaxBackups,
		MaxAgeDays: cfg.Log.MaxAgeDays,
		Compress:   cfg.Log.Compress,
	})

	users, err := auth.ReadUsersFile(cfg.Auth.UsersFile, []byte(cfg.Auth.Secret), cfg.Auth.SessionTimeout)
	if err != nil {
		log.Fatal().Err(err).Msg("Failed to read users file")
	}

	rooms := ws.NewRooms(users)
	rooms.AuthMode = cfg.UI.AuthMode
	go rooms.Start()

	mux := router.InitRouter(rooms, users)

	addr := fmt.Sprintf(":%d", cfg.Server.Port)
	srv := &http.Server{
		Addr:    addr,
		Handler: mux,
	}

	ctx, stop := signal.NotifyContext(context.Background(), syscall.SIGINT, syscall.SIGTERM)
	defer stop()

	go func() {
		log.Info().Str("Address", addr).Msg("Server starting")
		if err := srv.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
			log.Fatal().Err(err).Msg("Server start failed")
		}
	}()

	<-ctx.Done()
	log.Info().Msg("Shutdown signal received")

	shutdownCtx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	if err := srv.Shutdown(shutdownCtx); err != nil {
		log.Error().Err(err).Msg("Graceful shutdown failed")
	}
}
