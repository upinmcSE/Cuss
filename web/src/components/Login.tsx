import { useState } from 'react'
import { Box, Button, Paper, TextField, Typography } from '@mui/material'
import { API_BASE } from '../constants/constants'

export const Login = ({ onLoggedIn }: { onLoggedIn: () => void }) => {
    const [user, setUser] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')

    const submit = async () => {
        const res = await fetch(`${API_BASE}/login`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ user, pass: password }),
        })

        if (!res.ok) {
        setError('Sai tên đăng nhập hoặc mật khẩu')
        return
        }

        setError('')
        onLoggedIn()
    }

    return (
        <Box style={{ paddingTop: 50, maxWidth: 400, width: '100%', margin: '0 auto' }}>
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
                label="Username"
                value={user}
                onChange={(e) => setUser(e.target.value)}
                margin="dense"
                />
                <TextField
                fullWidth
                label="Password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                margin="dense"
                />
                <Button fullWidth variant="contained" style={{ marginTop: 16 }} onClick={submit}>
                Login
                </Button>
            </Paper>
        </Box>
    )
}