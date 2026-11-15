import { useState } from 'react'
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TextField,
    MenuItem,
} from '@mui/material'
import { loadSettings, saveSettings, type StreamSettings } from '../types/settings'

const RESOLUTIONS = [
    { label: '720p', width: 1280, height: 720 },
    { label: '1080p', width: 1920, height: 1080 },
    { label: '1440p', width: 2560, height: 1440 },
    { label: '4K', width: 3840, height: 2160 },
]

const FPS_OPTIONS = [15, 30, 60]

const CODEC_OPTIONS = [
    { label: 'Default', value: '' },
    { label: 'VP9', value: 'video/VP9' },
    { label: 'VP8', value: 'video/VP8' },
    { label: 'H264', value: 'video/H264' },
    { label: 'AV1', value: 'video/AV1' },
]

export const SettingsDialog = ({
    open,
    onClose,
}: {
    open: boolean
    onClose: () => void
}) => {
    const [settings, setSettings] = useState<StreamSettings>(() => loadSettings())

    const resolutionValue = `${settings.width}x${settings.height}`

    const handleSave = () => {
      saveSettings(settings)
      onClose()
    }

    return (
      <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs">
        <DialogTitle>Settings</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
          <TextField
            label="Display name"
            value={settings.displayName}
            fullWidth
          />
          <TextField
            select
            label="Resolution"
            value={resolutionValue}
            onChange={(e) => {
              const [width, height] = e.target.value.split('x').map(Number)
              setSettings({ ...settings, width, height })
            }}
            fullWidth
          >
            {RESOLUTIONS.map((r) => (
              <MenuItem key={r.label} value={`${r.width}x${r.height}`}>
                {r.label}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            label="Frame rate"
            value={settings.fps}
            onChange={(e) => setSettings({ ...settings, fps: Number(e.target.value) })}
            fullWidth
          >
            {FPS_OPTIONS.map((fps) => (
              <MenuItem key={fps} value={fps}>
                {fps} fps
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            label="Preferred codec"
            value={settings.codec ?? ''}
            onChange={(e) => setSettings({ ...settings, codec: e.target.value || undefined })}
            fullWidth
          >
            {CODEC_OPTIONS.map((c) => (
              <MenuItem key={c.label} value={c.value}>
                {c.label}
              </MenuItem>
            ))}
          </TextField>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="contained" onClick={handleSave}>
            Save
          </Button>
        </DialogActions>
      </Dialog>
    )
}