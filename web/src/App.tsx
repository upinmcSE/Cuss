import { useEffect, useRef, useState } from 'react'
import './App.css'

function App(){
  const wsRef = useRef<WebSocket | null>(null)
  const [log, setLog] = useState<string[]>([])

  useEffect(() => {
    const ws = new WebSocket("ws://localhost:8080/stream");
    ws.onmessage = (ev) => setLog((l) => [...l, ev.data]);
    ws.onopen = () => setLog((l) => [...l, "connected"]);
    ws.onclose = () => setLog((l) => [...l, "closed"]);
    wsRef.current = ws;
    return () => ws.close();
  }, [])

  const sendPing = () => {
      wsRef.current?.send(JSON.stringify({ type: "ping", payload: {} }));
    };

    return (
      <div>
        <button onClick={sendPing}>Ping</button>
        <pre>{log.join("\n")}</pre>
      </div>
    );
}

export default App
