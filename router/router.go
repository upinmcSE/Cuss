package router

import (
	"fmt"
	"net/http"
)

func healthHandler(w http.ResponseWriter, r *http.Request) {
	fmt.Fprintf(w, "ok")
}

func configHandle(w http.ResponseWriter, r *http.Request) {
	fmt.Fprintf(w, "config")
}

func Router() *http.ServeMux {
	r := http.NewServeMux()

	r.HandleFunc("GET /health", healthHandler)

	r.HandleFunc("GET /config", configHandle)

	return r
}
