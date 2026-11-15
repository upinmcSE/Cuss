package metrics

import (
	"github.com/prometheus/client_golang/prometheus"
	"github.com/prometheus/client_golang/prometheus/promauto"
)

var (
	RoomsCreatedTotal = promauto.NewCounter(prometheus.CounterOpts{
		Name: "cuss_rooms_created_total",
		Help: "Total number of rooms created",
	})
	SessionsCreatedTotal = promauto.NewCounter(prometheus.CounterOpts{
		Name: "cuss_sessions_created_total",
		Help: "Total number of P2P sharing sessions created",
	})
)
