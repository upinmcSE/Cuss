import { useState } from 'react'
import { Box, Button, Grid, Paper, TextField, Typography } from '@mui/material'

export const NamePrompt = ({
    onSubmit,
}: {
    onSubmit: (name: string) => void
}) => {
    const [name, setName] = useState('')

    return (
      <Grid
        container
        sx={{ justifyContent: 'center' }}
        style={{ paddingTop: 50, maxWidth: 400, width: '100%', margin: '0 auto' }}
        spacing={4}
      >
        <Grid size={12}>
          <Typography align="center" variant="h4" gutterBottom>
            Cuss
          </Typography>
          <Paper elevation={3} style={{ padding: 20 }}>
            <TextField
              fullWidth
              label="Your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              margin="dense"
            />
            <Box sx={{ marginTop: 2 }}>
              <Button
                fullWidth
                variant="contained"
                disabled={!name}
                onClick={() => onSubmit(name)}
              >
                Continue
              </Button>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    )
}