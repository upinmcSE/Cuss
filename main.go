package main

import (
	"log"
	"net/http"

	"github.com/upinmcse/cuss/internal/router"
)

func main() {
	mux := router.Router()
	log.Fatal(http.ListenAndServe(":8080", mux))
}
