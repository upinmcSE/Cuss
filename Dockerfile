  # ---- stage 1: build frontend ----
  FROM node:22-alpine AS ui-builder
  WORKDIR /app/web
  COPY web/package.json web/package-lock.json ./
  RUN npm ci
  COPY web/ ./
  RUN npm run build

  # ---- stage 2: build Go binary ----
  FROM golang:1.27-alpine AS go-builder
  WORKDIR /app
  COPY go.mod go.sum ./
  RUN go mod download
  COPY . .
  COPY --from=ui-builder /app/web/dist ./web/dist
  RUN CGO_ENABLED=0 GOOS=linux go build -trimpath -ldflags="-s -w" -o /cuss .

  # ---- stage 3: runtime ----
  FROM scratch
  WORKDIR /app
  COPY --from=go-builder /cuss /app/cuss
  COPY config/config-dev.yaml /app/config/config-dev.yaml
  COPY config/users.txt /app/config/users.txt
  EXPOSE 8080
  ENTRYPOINT ["/app/cuss"]