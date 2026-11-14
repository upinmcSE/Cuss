import { useEffect, useRef, useState } from 'react'
import { Lobby } from './components/Lobby'
import { RoomView } from './components/RoomView'
import type { IncomingMessage, OutgoingMessage, RoomInfo } from './types/message'

function App() {
  const wsRef = useRef<WebSocket | null>(null)
  const [room, setRoom] = useState<RoomInfo | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    const ws = new WebSocket('ws://localhost:8080/stream')
    ws.onmessage = (ev) => {
      const msg: IncomingMessage = JSON.parse(ev.data)
      switch (msg.type) {
        case 'room':
          setRoom(msg.payload)
          setError('')
          break
        case 'error':
          setError(msg.payload.message)
          break
        case 'pong':
          console.log('pong')
          break
      }
    }
    wsRef.current = ws
    return () => ws.close()
  }, [])

  const send = (msg: OutgoingMessage) => wsRef.current?.send(JSON.stringify(msg))

  if (!room) {
    return (
      <Lobby
        error={error}
        onCreate={(username, id) => send({ type: 'create', payload: { id, username } })}
        onJoin={(username, id) => send({ type: 'join', payload: { id, username } })}
      />
    )
  }

  return <RoomView room={room} />
}

export default App