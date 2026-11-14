import { Badge, IconButton, Paper, Tooltip, Typography, Box } from '@mui/material'
import PeopleIcon from '@mui/icons-material/People'
import type { RoomInfo, UserInfo } from '../types/message'


const flags = (u: UserInfo) => {
    const r: string[] = []
    if (u.you) r.push('You')
    if (u.owner) r.push('Owner')
    return r.length ? ` (${r.join(', ')})` : ''
}

export const RoomView = ({ room }: { room: RoomInfo }) => (
    <div style={{ position: 'relative', height: '100vh' }}>
        <Paper
        elevation={10}
        style={{ padding: 15, position: 'fixed', top: 30, left: '50%', transform: 'translateX(-50%)' }}
        >
        <Typography variant="h4">{room.id}</Typography>
        </Paper>

        <Box style={{ position: 'fixed', bottom: 30, left: '50%', transform: 'translateX(-50%)' }}>
        <Tooltip
            title={
            <div>
                <Typography variant="h6">Member List</Typography>
                {room.users.map((u) => (
                <Typography key={u.id}>
                    {u.name}
                    {flags(u)}
                </Typography>
                ))}
            </div>
            }
            arrow
        >
            <Paper elevation={10} style={{ padding: 15 }}>
            <IconButton size="large">
                <Badge badgeContent={room.users.length} color="primary">
                <PeopleIcon fontSize="large" />
                </Badge>
            </IconButton>
            </Paper>
        </Tooltip>
        </Box>
    </div>
)