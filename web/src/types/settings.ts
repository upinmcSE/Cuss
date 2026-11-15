export type StreamSettings = {
    displayName: string
    width: number
    height: number
    fps: number
    codec?: string
}

const KEY = 'cuss-settings'

const defaultSettings: StreamSettings = {
    displayName: '',
    width: 1920,
    height: 1080,
    fps: 30,
}

export const loadSettings = (): StreamSettings => {
    try {
      const raw = localStorage.getItem(KEY)
      return raw ? { ...defaultSettings, ...JSON.parse(raw) } : defaultSettings
    } catch {
      return defaultSettings
    }
}

export const saveSettings = (s: StreamSettings) => {
    localStorage.setItem(KEY, JSON.stringify(s))
}