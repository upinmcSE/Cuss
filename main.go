package main

import (
	"fmt"
	"log"
	"net/http"
)

func healthHandler(w http.ResponseWriter, r *http.Request) {
	fmt.Fprintf(w, "ok")
}

func configHandle(w http.ResponseWriter, r *http.Request) {
	fmt.Fprintf(w, "config")
}

func main() {
	http.HandleFunc("/health", healthHandler)
	http.HandleFunc("/config", configHandle)

	log.Fatal(http.ListenAndServe(":8080", nil))
}
