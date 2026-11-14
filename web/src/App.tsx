import { useEffect, useRef, useState } from 'react'
import './App.css'

type RoomInfo = { id: string; users: string[] }

function App(){
  const wsRef = useRef<WebSocket | null>(null)
  const [roomInfo, setRoomInfo] = useState<RoomInfo | null>(null)
  const [error, setError] = useState<string>("")
  const [name, setName] = useState("")
  const [roomId, setRoomId] = useState("")

  useEffect(() => {
    const ws = new WebSocket("ws://localhost:8080/stream")
    ws.onmessage = (ev) => {
      const msg = JSON.parse(ev.data)
      switch (msg.type) {
        case "room":
          setRoomInfo(msg.payload)
          setError("")
          break
        case "error":
          setError(msg.payload.message)
          break
        case "pong":
          console.log("pong")
          break
      }
    }
    wsRef.current = ws
    return () => ws.close()
  }, [])

  const send = (type: string, payload: unknown) => {
    wsRef.current?.send(JSON.stringify({ type, payload }))
  }

  const createRoom = () => {
    const id = Math.random().toString(36).slice(2, 8)
    send("create", { id, username: name })
  }

  const joinRoom = () => {
    send("join", { id: roomId, username: name })
  }

  if (!roomInfo) {
    return (
      <div>
        {error && <p style={{ color: "red" }}>{error}</p>}
        <input placeholder="Tên của bạn" value={name} onChange={(e) => setName(e.target.value)} />
        <div>
          <button onClick={createRoom}>Tạo phòng</button>
        </div>
        <div>
          <input placeholder="Room ID" value={roomId} onChange={(e) => setRoomId(e.target.value)} />
          <button onClick={joinRoom}>Join</button>
        </div>
      </div>
    )
  }

  return (
    <div>
      <h3>Room: {roomInfo.id}</h3>
      <ul>
        {roomInfo.users.map((u, i) => <li key={i}>{u}</li>)}
      </ul>
      <button onClick={() => send("ping", {})}>Ping</button>
    </div>
  )
}

export default App
