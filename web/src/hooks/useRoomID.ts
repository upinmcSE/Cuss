import { useEffect, useState, useCallback } from 'react'

const parseRoomID = (pathname: string) => {
    const match = pathname.match(/^\/r\/([^/]+)/)
    return match ? match[1] : null
}

export const useRoomID = () => {
    const [roomID, setRoomID] = useState<string | null>(
        () => parseRoomID(window.location.pathname)
    )

    useEffect(() => {
        const onPopState = () => setRoomID(parseRoomID(window.location.pathname))
        window.addEventListener('popstate', onPopState)
        return () => window.removeEventListener('popstate', onPopState)
    }, [])

    const navigateToRoom = useCallback((id: string, create: boolean) => {
        window.history.pushState({}, '', `/r/${id}${create ? '?create=true' : ''}`)
        setRoomID(id)
    }, [])

    const navigateHome = useCallback(() => {
        window.history.pushState({}, '', '/')
        setRoomID(null)
    }, [])

    return { roomID, navigateToRoom, navigateHome }
}