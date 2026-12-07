import { useState } from 'react'
import { Badge, Box, IconButton, Paper, Tooltip, Typography } from '@mui/material'
import PeopleIcon from '@mui/icons-material/People'
import PresentToAllIcon from '@mui/icons-material/PresentToAll'
import ExitToAppIcon from '@mui/icons-material/ExitToApp'
import CancelPresentationIcon from '@mui/icons-material/CancelPresentation'
import SettingsIcon from '@mui/icons-material/Settings'
import type { RoomInfo, UserInfo } from '../types/message'
import { SettingsDialog } from './SettingsDialog'

const flags = (u: UserInfo) => {
    const r: string[] = []
    if (u.you) r.push('You')
    if (u.owner) r.push('Owner')
    if (u.sharing) r.push('Sharing')
    return r.length ? ` (${r.join(', ')})` : ''
}

const sortUsers = (users: UserInfo[]) =>
    [...users].sort((a, b) => {
        if (a.owner !== b.owner) return a.owner ? -1 : 1
        if (a.sharing !== b.sharing) return a.sharing ? -1 : 1
        return a.name.localeCompare(b.name)
    })

export const RoomView = ({
    room,
    onShare,
    onStopShare,
    onLeave,
    localStream,
    remoteStreams,
}: {
    room: RoomInfo
    onShare: () => void
    onStopShare: () => void
    onLeave: () => void
    localStream: MediaStream | null
    remoteStreams: Record<string, MediaStream>
}) => {
    const [settingsOpen, setSettingsOpen] = useState(false)
    const sortedUsers = sortUsers(room.users)

    return (
        <div style={{ position: 'relative', height: '100vh' }}>
            <Paper
                elevation={10}
                style={{
                    padding: 15,
                    position: 'fixed',
                    top: 30,
                    left: '50%',
                    transform: 'translateX(-50%)',
                    zIndex: 30,
                }}
            >
                <Typography variant="h4">{room.id}</Typography>
            </Paper>

            <Paper
                elevation={10}
                style={{
                    position: 'fixed',
                    bottom: 30,
                    left: '50%',
                    transform: 'translateX(-50%)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    zIndex: 30,
                }}
            >
                <Tooltip title={localStream ? 'Stop Presentation' : 'Start Presentation'} arrow>
                    <IconButton onClick={localStream ? onStopShare : onShare} size="large">
                        {localStream ? (
                            <CancelPresentationIcon fontSize="large" color="error" />
                        ) : (
                            <PresentToAllIcon fontSize="large" />
                        )}
                    </IconButton>
                </Tooltip>

                <Tooltip
                    arrow
                    title={
                    <div>
                        <Typography variant="h6">Member List</Typography>
                        {sortedUsers.map((u) => (
                        <Typography key={u.id}>
                            {u.name}
                            {flags(u)}
                        </Typography>
                        ))}
                    </div>
                    }
                >
                    <IconButton size="large">
                        <Badge badgeContent={room.users.length} color="primary">
                            <PeopleIcon fontSize="large" />
                        </Badge>
                    </IconButton>
                </Tooltip>

                <Tooltip title="Settings" arrow>
                    <IconButton onClick={() => setSettingsOpen(true)} size="large">
                        <SettingsIcon fontSize="large" />
                    </IconButton>
                </Tooltip>

                <Tooltip title="Leave Room" arrow>
                    <IconButton onClick={onLeave} size="large">
                        <ExitToAppIcon fontSize="large" />
                    </IconButton>
                </Tooltip>
            </Paper>
            <Box
                style={{
                    position: 'absolute',
                    inset: 0,
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    gap: 16,
                    flexWrap: 'wrap',
                    padding: 16,
                }}
            >
            {localStream && (
                <div>
                <video
                    ref={(el) => { if (el) el.srcObject = localStream }}
                    autoPlay
                    playsInline
                    muted
                    style={{ width: '80vw', maxWidth: 900, border: '3px solid #1976d2', borderRadius: 4 }}
                />
                    <Typography align="center">You (sharing)</Typography>
                </div>
            )}
            {Object.entries(remoteStreams).map(([sid, stream]) => (
                <video
                key={sid}
                ref={(el) => { if (el) el.srcObject = stream }}
                autoPlay
                playsInline
                style={{ width: '80vw', maxWidth: 900, borderRadius: 4 }}
                />
            ))}
            </Box>

            <SettingsDialog open={settingsOpen} onClose={() => setSettingsOpen(false)} />
        </div>
    )
}