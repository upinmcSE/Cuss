import { useEffect, useRef, useState, useCallback } from 'react'
import { Lobby } from './components/Lobby'
import { RoomView } from './components/RoomView'
import { useWebRTC } from './hooks/useWebRTC'
import type { IncomingMessage, OutgoingMessage, RoomInfo } from './types/message'

function App() {
  const wsRef = useRef<WebSocket | null>(null)
  const [room, setRoom] = useState<RoomInfo | null>(null)
  const [error, setError] = useState('')

  const send = (msg: OutgoingMessage) => wsRef.current?.send(JSON.stringify(msg))
  const rtc = useWebRTC(send)

  const connect = useCallback(() => {
    const ws = new WebSocket('ws://localhost:8080/stream')
    ws.onmessage = (ev) => {
      const msg: IncomingMessage = JSON.parse(ev.data)
      switch (msg.type) {
        case 'room': setRoom(msg.payload); setError(''); break
        case 'error': setError(msg.payload.message); break
        case 'pong': break
        case 'hostsession': rtc.onHostSession(msg); break
        case 'clientsession': rtc.onClientSession(msg); break
        case 'hostoffer': rtc.onHostOffer(msg); break
        case 'clientanswer': rtc.onClientAnswer(msg); break
        case 'hostice': rtc.onHostICE(msg); break
        case 'clientice': rtc.onClientICE(msg); break
        case 'endshare': rtc.onEndShare(msg); break
      }
    }
    wsRef.current = ws
  }, [])

  useEffect(() => {
    connect()
    return () => wsRef.current?.close()
  }, [])

  const leaveRoom = () => {
    wsRef.current?.close()
    setRoom(null)
    setError('')
    connect()
  }

  if (!room) {
    return (
      <Lobby
        error={error}
        onCreate={(username, id) => send({ type: 'create', payload: { id, username } })}
        onJoin={(username, id) => send({ type: 'join', payload: { id, username } })}
      />
    )
  }

  return (
    <RoomView
      room={room}
      onShare={rtc.share}
      onStopShare={rtc.stopShare}
      onLeave={leaveRoom}
      localStream={rtc.localStream}
      remoteStreams={rtc.remoteStreams}
    />
  )
}

export default App