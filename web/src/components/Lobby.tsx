import { useState } from 'react'
import { Box, Button, Grid, Paper, TextField, Typography } from '@mui/material'

export const Lobby = ({
    onCreate,
    onJoin,
    error,
}: {
    onCreate: (name: string, id: string) => void
    onJoin: (name: string, id: string) => void
    error: string
}) => {

    const [name, setName] = useState('')
    const [roomId, setRoomId] = useState('')

    return (
        <Grid
        container
        sx={{ justifyContent: 'center' }}
        style={{ paddingTop: 50, maxWidth: 400, width: '100%', margin: '0 auto' }}
        spacing={4}
        >
        <Grid size={12}>
            <Box sx={{ display: 'flex', justifyContent: 'center' }}>
            <img src="/logo.svg" alt="Cuss logo" width={80} height={80} />
            </Box>
            <Typography align="center" variant="h4" gutterBottom>
            Cuss
            </Typography>
            <Paper elevation={3} style={{ padding: 20 }}>
            {error && (
                <Typography color="error" gutterBottom>
                {error}
                </Typography>
            )}
            <TextField
                fullWidth
                label="Your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                margin="dense"
            />
            <TextField
                fullWidth
                label="Room ID"
                value={roomId}
                onChange={(e) => setRoomId(e.target.value)}
                margin="dense"
            />
            <Box sx={{ display: 'flex', gap: 1, marginTop: 2 }}>
                <Button
                fullWidth
                variant="contained"
                onClick={() => onCreate(name, roomId || Math.random().toString(36).slice(2, 8))}
                >
                Create Room
                </Button>
                <Button fullWidth variant="outlined" onClick={() => onJoin(name, roomId)}>
                Join Room
                </Button>
            </Box>
            </Paper>
        </Grid>
        </Grid>
    )
}