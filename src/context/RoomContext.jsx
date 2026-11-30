import React, { createContext, useContext, useState, useRef, useCallback, useEffect } from 'react';
import { GAME_INITIALIZERS } from '../games/registry';

const RoomContext = createContext(null);

export function RoomProvider({ children }) {
  const [mode, setMode] = useState('remote');
  const [role, setRole] = useState(null);
  const [room, setRoom] = useState(null);
  const [connected, setConnected] = useState(false);
  const [alert, setAlert] = useState('');
  const [chatMessages, setChatMessages] = useState([]);
  const [unreadChat, setUnreadChat] = useState(0);
  const [chatOpen, setChatOpen] = useState(false);

  const wsRef = useRef(null);
  const roomRef = useRef(null);
  const modeRef = useRef('remote');
  const manualLeaveRef = useRef(false);
  const eventListenersRef = useRef(new Set());
  const chatOpenRef = useRef(false);

  useEffect(() => {
    roomRef.current = room;
  }, [room]);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    chatOpenRef.current = chatOpen;
    if (chatOpen) setUnreadChat(0);
  }, [chatOpen]);

  const ensureWs = useCallback((onOpen) => {
    if (wsRef.current && wsRef.current.readyState === 1) {
      onOpen(wsRef.current);
      return;
    }
    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const ws = new WebSocket(`${proto}//${window.location.host}/ws`);
    wsRef.current = ws;
    let opened = false;

    ws.onopen = () => {
      opened = true;
      setConnected(true);
      setAlert('');
      onOpen(ws);
    };

    ws.onerror = () => {
      if (!opened) {
        setAlert('Gagal terhubung ke server multiplayer. Pastikan server aktif (jalankan "npm start" lalu buka http://localhost:3000).');
      }
    };

    ws.onmessage = (ev) => {
      let msg;
      try { msg = JSON.parse(ev.data); } catch { return; }

      if (msg.type === 'error') {
        setAlert(msg.message);
        return;
      }
      if (msg.type === 'room_created' || msg.type === 'room_joined') {
        setRole(msg.role);
        roomRef.current = msg.room;
        setRoom(msg.room);
        return;
      }
      if (msg.type === 'partner_joined') {
        roomRef.current = msg.room;
        setRoom(msg.room);
        setAlert(`${msg.room.guest?.name || 'Pasanganmu'} berhasil bergabung ke room!`);
        return;
      }
      if (msg.type === 'partner_disconnected') {
        roomRef.current = msg.room;
        setRoom(msg.room);
        setAlert('Koneksi pasangan terputus sementara.');
        return;
      }
      if (msg.type === 'game_selected') {
        roomRef.current = msg.room;
        setRoom(msg.room);
        return;
      }
      if (msg.type === 'state_synced') {
        setRoom((prev) => {
          const next = prev ? { ...prev, gameState: msg.gameState, scores: msg.scores || prev.scores } : prev;
          roomRef.current = next;
          return next;
        });
        return;
      }
      if (msg.type === 'game_event') {
        eventListenersRef.current.forEach((fn) => fn(msg.event, msg.fromRole));
        return;
      }
      if (msg.type === 'chat_message') {
        setChatMessages((prev) => [...prev, msg]);
        if (!chatOpenRef.current) setUnreadChat((u) => u + 1);
      }
    };

    ws.onclose = () => {
      setConnected(false);
      if (manualLeaveRef.current) {
        manualLeaveRef.current = false;
        return;
      }
      if (!opened) {
        setAlert('Koneksi ke server terputus. Pastikan server berjalan (npm start) dan muat ulang halaman.');
      }
    };
  }, []);

  const createRoom = useCallback((name) => {
    setMode('remote');
    modeRef.current = 'remote';
    ensureWs((ws) => {
      ws.send(JSON.stringify({ type: 'create_room', name: name.trim() || 'Host' }));
    });
  }, [ensureWs]);

  const joinRoom = useCallback((name, code) => {
    const clean = code.trim().toUpperCase();
    if (clean.length < 4) {
      setAlert('Masukkan kode room 6 huruf dari pasanganmu.');
      return;
    }
    setMode('remote');
    modeRef.current = 'remote';
    ensureWs((ws) => {
      ws.send(JSON.stringify({ type: 'join_room', name: name.trim() || 'Partner', code: clean }));
    });
  }, [ensureWs]);

  const startLocalMode = useCallback(() => {
    setMode('local');
    modeRef.current = 'local';
    setRole('host');
    setConnected(true);
    const localRoom = {
      code: 'LOKAL',
      host: { id: 'local1', name: 'Pemain 1', connected: true },
      guest: { id: 'local2', name: 'Pemain 2', connected: true },
      currentGameId: null,
      gameState: null,
      scores: { host: 0, guest: 0 }
    };
    roomRef.current = localRoom;
    setRoom(localRoom);
  }, []);

  const selectGame = useCallback((gameId) => {
    const initFn = gameId ? GAME_INITIALIZERS[gameId] : null;
    const initialState = initFn ? initFn() : (gameId ? { round: 1 } : null);

    if (modeRef.current === 'local') {
      const next = { ...roomRef.current, currentGameId: gameId, gameState: initialState };
      roomRef.current = next;
      setRoom(next);
      return;
    }
    if (wsRef.current && wsRef.current.readyState === 1) {
      wsRef.current.send(JSON.stringify({ type: 'select_game', gameId, initialState }));
    }
  }, []);

  const syncGameState = useCallback((nextState, nextScores) => {
    const cur = roomRef.current;
    if (!cur) return;
    const updated = {
      ...cur,
      gameState: nextState,
      scores: nextScores || cur.scores
    };
    roomRef.current = updated;
    setRoom(updated);
    if (modeRef.current === 'remote' && wsRef.current && wsRef.current.readyState === 1) {
      wsRef.current.send(JSON.stringify({
        type: 'sync_state',
        gameState: updated.gameState,
        scores: updated.scores
      }));
    }
  }, []);

  const awardPoint = useCallback((targetRole, delta = 1) => {
    const cur = roomRef.current;
    if (!cur) return;
    const nextScores = {
      ...cur.scores,
      [targetRole]: (cur.scores?.[targetRole] || 0) + delta
    };
    const updated = { ...cur, scores: nextScores };
    roomRef.current = updated;
    setRoom(updated);
    if (modeRef.current === 'remote' && wsRef.current && wsRef.current.readyState === 1) {
      wsRef.current.send(JSON.stringify({
        type: 'sync_state',
        gameState: updated.gameState,
        scores: updated.scores
      }));
    }
  }, []);

  const emitGameEvent = useCallback((event) => {
    if (modeRef.current === 'remote' && wsRef.current && wsRef.current.readyState === 1) {
      wsRef.current.send(JSON.stringify({ type: 'game_event', event }));
    }
  }, []);

  const subscribeEvents = useCallback((fn) => {
    eventListenersRef.current.add(fn);
    return () => eventListenersRef.current.delete(fn);
  }, []);

  const sendChat = useCallback((text) => {
    if (wsRef.current && wsRef.current.readyState === 1) {
      wsRef.current.send(JSON.stringify({ type: 'chat_message', text }));
    }
  }, []);

  const leaveRoom = useCallback(() => {
    manualLeaveRef.current = true;
    if (wsRef.current) {
      try { wsRef.current.close(); } catch {}
      wsRef.current = null;
    }
    roomRef.current = null;
    modeRef.current = 'remote';
    setMode('remote');
    setRole(null);
    setRoom(null);
    setConnected(false);
    setAlert('');
    setChatMessages([]);
    setUnreadChat(0);
    setChatOpen(false);
  }, []);

  const isHost = mode === 'local' || role === 'host';
  const isLocal = mode === 'local';

  const getPlayerName = useCallback((r) => {
    if (mode === 'local') return r === 'host' ? 'Pemain 1' : 'Pemain 2';
    if (!room) return r === 'host' ? 'Host' : 'Partner';
    return r === 'host' ? (room.host?.name || 'Host') : (room.guest?.name || 'Partner');
  }, [mode, room]);

  return (
    <RoomContext.Provider value={{
      mode, role, room, connected, alert, setAlert,
      createRoom, joinRoom, startLocalMode, selectGame, leaveRoom,
      syncGameState, awardPoint, emitGameEvent, subscribeEvents,
      chatMessages, sendChat, unreadChat, chatOpen, setChatOpen,
      isHost, isLocal, getPlayerName
    }}>
      {children}
    </RoomContext.Provider>
  );
}

export function useRoom() {
  return useContext(RoomContext);
}
