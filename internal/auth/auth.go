package auth

import (
	"encoding/csv"
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"os"

	"github.com/gorilla/sessions"
	"golang.org/x/crypto/bcrypt"
)

type Users struct {
	lookup         map[string]string
	store          sessions.Store
	sessionTimeout int
}

type userPW struct {
	Name string
	Pass string
}

func readFile(r io.Reader) ([]userPW, error) {
	reader := csv.NewReader(r)
	reader.Comma = ':'
	reader.Comment = '#'
	reader.TrimLeadingSpace = true

	records, err := reader.ReadAll()
	if err != nil {
		return nil, err
	}

	result := []userPW{}
	for _, record := range records {
		if len(record) != 2 {
			return nil, errors.New("Malformed users file")
		}
		result = append(result, userPW{Name: record[0], Pass: record[1]})
	}
	return result, nil
}

func ReadUsersFile(path string, secret []byte, sessionTimeout int) (*Users, error) {
	users := &Users{
		lookup:         map[string]string{},
		sessionTimeout: sessionTimeout,
		store:          sessions.NewCookieStore(secret),
	}
	if path == "" {
		return users, nil
	}

	file, err := os.Open(path)

	if err != nil {
		return users, err
	}
	defer file.Close()

	records, err := readFile(file)
	if err != nil {
		return users, err
	}

	for _, r := range records {
		users.lookup[r.Name] = r.Pass
	}

	return users, nil
}

func (u *Users) Validate(user, password string) bool {
	hash, ok := u.lookup[user]
	return ok && bcrypt.CompareHashAndPassword([]byte(hash), []byte(password)) == nil
}

func (u *Users) CurrentUser(r *http.Request) (string, bool) {
	s, _ := u.store.Get(r, "user")
	user, ok := s.Values["user"].(string)
	if !ok {
		return "guest", false
	}
	return user, true
}

func (u *Users) Logout(w http.ResponseWriter, r *http.Request) {
	session := sessions.NewSession(u.store, "user")
	session.IsNew = true
	_ = u.store.Save(r, w, session)
	w.WriteHeader(200)
}

func (u *Users) Authenticate(w http.ResponseWriter, r *http.Request) {
	user := r.FormValue("user")
	pass := r.FormValue("pass")

	if !u.Validate(user, pass) {
		w.WriteHeader(401)
		_ = json.NewEncoder(w).Encode(map[string]string{"message": "could not authenticate"})
		return
	}

	session := sessions.NewSession(u.store, "user")
	session.IsNew = true
	session.Options.MaxAge = u.sessionTimeout
	session.Values["user"] = user
	_ = u.store.Save(r, w, session)
	w.WriteHeader(200)
}
