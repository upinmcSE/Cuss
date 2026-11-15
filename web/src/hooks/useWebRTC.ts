import { useCallback, useRef, useState } from 'react'
import type {
    OutgoingMessage,
    HostSession,
    ClientSession,
    HostOffer,
    ClientAnswer,
    HostICECandidate,
    ClientICECandidate,
    EndShare,
} from '../types/message'
import { loadSettings } from '../types/settings'

export const useWebRTC = (send: (msg: OutgoingMessage) => void) => {
    const hostConnections = useRef<Record<string, RTCPeerConnection>>({})
    const clientConnections = useRef<Record<string, RTCPeerConnection>>({})
    const pendingCandidates = useRef<Record<string, RTCIceCandidateInit[]>>({})
    const localStreamRef = useRef<MediaStream | null>(null)
    const [remoteStreams, setRemoteStreams] = useState<Record<string, MediaStream>>({})
    const [localStream, setLocalStream] = useState<MediaStream | null>(null)

    const flush = (pc: RTCPeerConnection, sid: string) => {
        const queued = pendingCandidates.current[sid] ?? []
        queued.forEach((c) => pc.addIceCandidate(c))
        pendingCandidates.current[sid] = []
    }

    const share = useCallback(async () => {
        const settings = loadSettings()
        const stream = await navigator.mediaDevices.getDisplayMedia({
            video: {
                width: { ideal: settings.width },
                height: { ideal: settings.height },
                frameRate: { ideal: settings.fps },
            },
        })
        localStreamRef.current = stream
        setLocalStream(stream)
        send({ type: 'share', payload: {} })
    }, [send])

    const onHostSession = useCallback(
        async (msg: HostSession) => {
            const sid = msg.payload.id
            const pc = new RTCPeerConnection()
            hostConnections.current[sid] = pc

            localStreamRef.current?.getTracks().forEach((t) => pc.addTrack(t, localStreamRef.current!))

            const settings = loadSettings()
            if (settings.codec) {
                const videoTrack = localStreamRef.current?.getVideoTracks()[0]
                const transceiver = pc.getTransceivers().find((t) => t.sender.track === videoTrack)
                const caps = RTCRtpSender.getCapabilities('video')
                const preferred = caps?.codecs.filter(
                    (c) => c.mimeType.toLowerCase() === settings.codec!.toLowerCase()
                )
                if (transceiver && preferred?.length) {
                    transceiver.setCodecPreferences(preferred)
                }
            }

            pc.onicecandidate = (e) => {
                if (e.candidate) send({ type: 'hostice', payload: { sid, value: e.candidate.toJSON() } })
            }

            const offer = await pc.createOffer()
            await pc.setLocalDescription(offer)
            send({ type: 'hostoffer', payload: { sid, value: offer } })
    },[send])

    const onClientSession = useCallback((msg: ClientSession) => {
        const sid = msg.payload.id
        const pc = new RTCPeerConnection()
        clientConnections.current[sid] = pc

        pc.onicecandidate = (e) => {
        if (e.candidate) send({ type: 'clientice', payload: { sid, value: e.candidate.toJSON() } })
        }

        pc.ontrack = (e) => setRemoteStreams((prev) => ({ ...prev, [sid]: e.streams[0] }))
    }, [send])

    const onHostOffer = useCallback(
        async (msg: HostOffer) => {
            const { sid, value } = msg.payload
            const pc = clientConnections.current[sid]
            if (!pc) return
            await pc.setRemoteDescription(value)
            flush(pc, sid)
            const answer = await pc.createAnswer()
            await pc.setLocalDescription(answer)
            send({ type: 'clientanswer', payload: { sid, value: answer } })
    },[send])

    const onClientAnswer = useCallback(async (msg: ClientAnswer) => {
        const { sid, value } = msg.payload
        const pc = hostConnections.current[sid]
        if (!pc) return
        await pc.setRemoteDescription(value)
        flush(pc, sid)
    }, [])

    const onHostICE = useCallback((msg: HostICECandidate) => {
        const { sid, value } = msg.payload
        const pc = clientConnections.current[sid]
        if (!pc) return
        pc.remoteDescription
        ? pc.addIceCandidate(value)
        : (pendingCandidates.current[sid] = [...(pendingCandidates.current[sid] ?? []), value])
    }, [])

    const onClientICE = useCallback((msg: ClientICECandidate) => {
        const { sid, value } = msg.payload
        const pc = hostConnections.current[sid]
        if (!pc) return
        pc.remoteDescription
        ? pc.addIceCandidate(value)
        : (pendingCandidates.current[sid] = [...(pendingCandidates.current[sid] ?? []), value])
    }, [])

    const stopShare = useCallback(() => {
        localStreamRef.current?.getTracks().forEach((t) => t.stop())
        localStreamRef.current = null
        setLocalStream(null)

        Object.values(hostConnections.current).forEach((pc) => pc.close())
        hostConnections.current = {}

        send({ type: 'stopshare', payload: {} })
    }, [send])

    const onEndShare = useCallback((msg: EndShare) => {
        const sid = msg.payload.sid
        clientConnections.current[sid]?.close()
        delete clientConnections.current[sid]
        setRemoteStreams((prev) => {
            const next = { ...prev }
            delete next[sid]
            return next
        })
    }, [])

    return {
        share,
        remoteStreams,
        localStream,
        onHostSession,
        onClientSession,
        onHostOffer,
        onClientAnswer,
        onHostICE,
        onClientICE,
        onEndShare,
        stopShare,
    }
}