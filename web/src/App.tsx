import { useEffect, useRef, useState, useCallback } from 'react'
import { Lobby } from './components/Lobby'
import { Login } from './components/Login'
import { NamePrompt } from './components/NamePrompt'
import { RoomView } from './components/RoomView'
import { useWebRTC } from './hooks/useWebRTC'
import { useRoomID } from './hooks/useRoomID'
import { loadSettings, saveSettings } from './types/settings'
import type { IncomingMessage, OutgoingMessage, RoomInfo } from './types/message'
import type { UIConfig } from './types/config'
import { API_BASE, WS_URL } from './constants/constants'
import { Box, Button, Typography } from '@mui/material'


function App() {
  const wsRef = useRef<WebSocket | null>(null)
  const sentAutoJoinRef = useRef(false)
  const [wsOpen, setWsOpen] = useState(false)
  const [room, setRoom] = useState<RoomInfo | null>(null)
  const [error, setError] = useState('')
  const [config, setConfig] = useState<UIConfig | null>(null)
  const [displayName, setDisplayNameState] = useState(() => loadSettings().displayName)
  const { roomID, navigateToRoom, navigateHome } = useRoomID()

  const send = (msg: OutgoingMessage) => wsRef.current?.send(JSON.stringify(msg))
  const rtc = useWebRTC(send)

  const updateDisplayName = (name: string) => {
    saveSettings({ ...loadSettings(), displayName: name })
    setDisplayNameState(name)
  }

  const loadConfig = useCallback(async () => {
    const res = await fetch(`${API_BASE}/config`, { credentials: 'include' })
    const data: UIConfig = await res.json()
    setConfig(data)
  }, [])

  const connect = useCallback(() => {
    const ws = new WebSocket(WS_URL)
    ws.onopen = () => setWsOpen(true)
    ws.onclose = () => setWsOpen(false)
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
    loadConfig()
    connect()
    return () => wsRef.current?.close()
  }, [])

  useEffect(() => {
    if (!wsOpen || !roomID || room || !displayName || sentAutoJoinRef.current) return

    const create = new URLSearchParams(window.location.search).get('create') === 'true'
    sentAutoJoinRef.current = true

    send(create
      ? { type: 'create', payload: { id: roomID, username: displayName } }
      : { type: 'join', payload: { id: roomID, username: displayName } })

  }, [wsOpen, roomID, room, displayName])

  const leaveRoom = () => {
    wsRef.current?.close()
    setRoom(null)
    setError('')
    sentAutoJoinRef.current = false
    navigateHome()
    connect()
  }

  const handleLoggedIn = () => {
    wsRef.current?.close()
    connect()
    loadConfig()
  }

  const handleCreate = (name: string, id: string) => {
    updateDisplayName(name)
    navigateToRoom(id, true)
  }

  const handleJoin = (name: string, id: string) => {
    updateDisplayName(name)
    navigateToRoom(id, false)
  }

  if (!config) {
    return null
  }

  if (config.authMode === 'all' && !config.loggedIn) {
    return <Login onLoggedIn={handleLoggedIn} />
  }

  if (room) {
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

  if (roomID) {
    if (!displayName) {
      return <NamePrompt onSubmit={updateDisplayName} />
    }
    if (error) {
      return (
        <Box sx={{textAlign: 'center', marginTop: 10}}>
          <Typography color="error" gutterBottom>{error}</Typography>
          <Button
            variant="contained"
            onClick={() => { setError(''); sentAutoJoinRef.current = false; navigateHome() }}
          >
            Back to home
          </Button>
        </Box>
      )
    }
    return null
  }

  return (
    <Lobby
      error={error}
      onCreate={handleCreate}
      onJoin={handleJoin}
    />
  )
}
export default App