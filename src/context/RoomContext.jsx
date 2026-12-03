import React, { createContext, useContext, useState, useRef, useCallback, useEffect } from 'react';
import Peer from 'peerjs';
import { GAME_INITIALIZERS } from '../games/registry';

const RoomContext = createContext(null);

const ICE_CONFIG = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
    { urls: 'stun:global.stun.twilio.com:3478' }
  ]
};

function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export function RoomProvider({ children }) {
  const [mode, setMode] = useState('remote');
  const [role, setRole] = useState(null);
  const [room, setRoom] = useState(null);
  const [connected, setConnected] = useState(false);
  const [alert, setAlert] = useState('');
  const [chatMessages, setChatMessages] = useState([]);
  const [unreadChat, setUnreadChat] = useState(0);
  const [chatOpen, setChatOpen] = useState(false);
  const [micOn, setMicOn] = useState(false);
  const [partnerMic, setPartnerMic] = useState(false);

  const peerRef = useRef(null);
  const connRef = useRef(null);
  const mediaCallRef = useRef(null);
  const localStreamRef = useRef(null);
  const remoteAudioRef = useRef(null);
  const roomRef = useRef(null);
  const roleRef = useRef(null);
  const modeRef = useRef('remote');
  const manualLeaveRef = useRef(false);
  const eventListenersRef = useRef(new Set());
  const chatOpenRef = useRef(false);

  useEffect(() => { roomRef.current = room; }, [room]);
  useEffect(() => { roleRef.current = role; }, [role]);
  useEffect(() => { modeRef.current = mode; }, [mode]);
  useEffect(() => {
    chatOpenRef.current = chatOpen;
    if (chatOpen) setUnreadChat(0);
  }, [chatOpen]);

  const sendOverPeer = useCallback((payload) => {
    if (connRef.current && connRef.current.open) {
      connRef.current.send(payload);
    }
  }, []);

  const stopMicTracks = useCallback(() => {
    if (mediaCallRef.current) {
      try { mediaCallRef.current.close(); } catch {}
      mediaCallRef.current = null;
    }
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((t) => {
        try { t.stop(); } catch {}
      });
      localStreamRef.current = null;
    }
    setMicOn(false);
  }, []);

  const attachRemoteAudio = useCallback((stream) => {
    if (remoteAudioRef.current) {
      remoteAudioRef.current.srcObject = stream;
      remoteAudioRef.current.play().catch(() => {});
    }
  }, []);

  const setupPeerCallHandler = useCallback((peer) => {
    peer.on('call', (incoming) => {
      mediaCallRef.current = incoming;
      incoming.answer(localStreamRef.current || undefined);
      incoming.on('stream', (remoteStream) => {
        attachRemoteAudio(remoteStream);
      });
      incoming.on('close', () => {
        setPartnerMic(false);
      });
    });
  }, [attachRemoteAudio]);

  const destroyPeer = useCallback(() => {
    stopMicTracks();
    setPartnerMic(false);
    if (connRef.current) {
      try { connRef.current.close(); } catch {}
      connRef.current = null;
    }
    if (peerRef.current) {
      try { peerRef.current.destroy(); } catch {}
      peerRef.current = null;
    }
  }, [stopMicTracks]);

  const handleIncomingData = useCallback((msg, conn) => {
    if (!msg || typeof msg !== 'object') return;

    if (msg.type === 'join_hello' && roleRef.current === 'host') {
      const cur = roomRef.current;
      if (!cur) return;
      const guestName = String(msg.name || 'Partner').trim().slice(0, 24) || 'Partner';
      const updated = {
        ...cur,
        guest: { id: conn.peer, name: guestName, connected: true }
      };
      roomRef.current = updated;
      setRoom(updated);
      setConnected(true);
      setAlert(`${guestName} berhasil bergabung ke room!`);
      conn.send({ type: 'room_joined', role: 'guest', room: updated });
      return;
    }

    if (msg.type === 'room_joined' && roleRef.current === 'guest') {
      roomRef.current = msg.room;
      setRoom(msg.room);
      setConnected(true);
      setAlert('');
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
      if (!chatOpenRef.current && msg.fromRole !== roleRef.current) {
        setUnreadChat((u) => u + 1);
      }
      return;
    }

    if (msg.type === 'mic_status') {
      setPartnerMic(Boolean(msg.active));
    }
  }, []);

  const createRoom = useCallback((name) => {
    destroyPeer();
    manualLeaveRef.current = false;
    setMode('remote');
    modeRef.current = 'remote';
    const hostName = String(name || '').trim().slice(0, 24) || 'Host';
    const code = generateRoomCode();
    setAlert('Membuat room online...');

    const peer = new Peer(`bt-${code}`, { config: ICE_CONFIG });
    peerRef.current = peer;
    setupPeerCallHandler(peer);

    peer.on('open', () => {
      setRole('host');
      roleRef.current = 'host';
      setConnected(true);
      setAlert('');
      const initialRoom = {
        code,
        host: { id: `bt-${code}`, name: hostName, connected: true },
        guest: null,
        currentGameId: null,
        gameState: null,
        scores: { host: 0, guest: 0 }
      };
      roomRef.current = initialRoom;
      setRoom(initialRoom);
    });

    peer.on('connection', (conn) => {
      if (connRef.current && connRef.current.open) {
        conn.on('open', () => {
          conn.send({ type: 'error', message: 'Room sudah penuh (2 pemain aktif).' });
          setTimeout(() => conn.close(), 300);
        });
        return;
      }
      connRef.current = conn;
      conn.on('data', (data) => handleIncomingData(data, conn));
      conn.on('close', () => {
        if (manualLeaveRef.current) return;
        setRoom((prev) => {
          if (!prev || !prev.guest) return prev;
          const next = { ...prev, guest: { ...prev.guest, connected: false } };
          roomRef.current = next;
          return next;
        });
        setAlert('Koneksi pasangan terputus sementara.');
      });
    });

    peer.on('error', (err) => {
      if (err.type === 'unavailable-id') {
        createRoom(hostName);
        return;
      }
      setAlert(`Gagal membuat room (${err.type || 'network'}). Periksa koneksi internetmu.`);
    });
  }, [destroyPeer, handleIncomingData]);

  const joinRoom = useCallback((name, code) => {
    const clean = String(code || '').trim().toUpperCase();
    if (clean.length < 4) {
      setAlert('Masukkan kode room 6 huruf dari pasanganmu.');
      return;
    }
    destroyPeer();
    manualLeaveRef.current = false;
    setMode('remote');
    modeRef.current = 'remote';
    const guestName = String(name || '').trim().slice(0, 24) || 'Partner';
    setAlert('Menghubungkan ke room pasanganmu...');

    const peer = new Peer({ config: ICE_CONFIG });
    peerRef.current = peer;
    setupPeerCallHandler(peer);

    peer.on('open', () => {
      setRole('guest');
      roleRef.current = 'guest';
      const conn = peer.connect(`bt-${clean}`, { reliable: true });
      connRef.current = conn;

      conn.on('open', () => {
        conn.send({ type: 'join_hello', name: guestName });
      });

      conn.on('data', (data) => {
        if (data?.type === 'error') {
          setAlert(data.message);
          return;
        }
        handleIncomingData(data, conn);
      });

      conn.on('close', () => {
        setConnected(false);
        if (manualLeaveRef.current) {
          manualLeaveRef.current = false;
          return;
        }
        setAlert('Koneksi ke Host terputus.');
      });
    });

    peer.on('error', (err) => {
      if (err.type === 'peer-unavailable') {
        setAlert('Kode room tidak ditemukan atau Host belum membuka room.');
      } else {
        setAlert(`Gagal terhubung (${err.type || 'network'}). Coba lagi.`);
      }
    });
  }, [destroyPeer, handleIncomingData]);

  const startLocalMode = useCallback(() => {
    destroyPeer();
    setMode('local');
    modeRef.current = 'local';
    setRole('host');
    roleRef.current = 'host';
    setConnected(true);
    setAlert('');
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
  }, [destroyPeer]);

  const selectGame = useCallback((gameId) => {
    const cur = roomRef.current;
    if (!cur) return;
    if (modeRef.current === 'remote' && roleRef.current !== 'host') return;
    if (modeRef.current === 'remote' && gameId && !cur.guest?.connected) {
      setAlert('Tunggu pasanganmu masuk ke room menggunakan kode sebelum memulai game.');
      return;
    }

    const initFn = gameId ? GAME_INITIALIZERS[gameId] : null;
    const initialState = initFn ? initFn() : (gameId ? { round: 1 } : null);
    const updated = { ...cur, currentGameId: gameId, gameState: initialState };
    roomRef.current = updated;
    setRoom(updated);

    if (modeRef.current === 'remote') {
      sendOverPeer({ type: 'game_selected', gameId, gameState: initialState, room: updated });
    }
  }, [sendOverPeer]);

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
    if (modeRef.current === 'remote') {
      sendOverPeer({ type: 'state_synced', gameState: updated.gameState, scores: updated.scores });
    }
  }, [sendOverPeer]);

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
    if (modeRef.current === 'remote') {
      sendOverPeer({ type: 'state_synced', gameState: updated.gameState, scores: updated.scores });
    }
  }, [sendOverPeer]);

  const emitGameEvent = useCallback((event) => {
    if (modeRef.current === 'remote') {
      sendOverPeer({ type: 'game_event', fromRole: roleRef.current, event });
    }
  }, [sendOverPeer]);

  const subscribeEvents = useCallback((fn) => {
    eventListenersRef.current.add(fn);
    return () => eventListenersRef.current.delete(fn);
  }, []);

  const sendChat = useCallback((text) => {
    const clean = String(text || '').trim().slice(0, 240);
    if (!clean) return;
    const r = roleRef.current;
    const cur = roomRef.current;
    const senderName = r === 'host' ? (cur?.host?.name || 'Host') : (cur?.guest?.name || 'Partner');
    const msg = { type: 'chat_message', fromRole: r, senderName, text: clean, timestamp: Date.now() };
    setChatMessages((prev) => [...prev, msg]);
    sendOverPeer(msg);
  }, [sendOverPeer]);

  const toggleMic = useCallback(async () => {
    if (modeRef.current !== 'remote' || !peerRef.current) return;
    if (micOn) {
      stopMicTracks();
      sendOverPeer({ type: 'mic_status', active: false });
      return;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setAlert('Browser ini tidak mendukung akses mikrofon (memerlukan HTTPS).');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      localStreamRef.current = stream;
      setMicOn(true);
      const cur = roomRef.current;
      const targetId = roleRef.current === 'host' ? cur?.guest?.id : cur?.host?.id;
      if (targetId) {
        const call = peerRef.current.call(targetId, stream);
        if (call) {
          mediaCallRef.current = call;
          call.on('stream', (remoteStream) => attachRemoteAudio(remoteStream));
        }
      }
      sendOverPeer({ type: 'mic_status', active: true });
    } catch {
      setAlert('Izin mikrofon ditolak. Aktifkan izin mikrofon di browser untuk mengobrol.');
    }
  }, [micOn, stopMicTracks, sendOverPeer, attachRemoteAudio]);

  const leaveRoom = useCallback(() => {
    manualLeaveRef.current = true;
    destroyPeer();
    roomRef.current = null;
    modeRef.current = 'remote';
    roleRef.current = null;
    setMode('remote');
    setRole(null);
    setRoom(null);
    setConnected(false);
    setAlert('');
    setChatMessages([]);
    setUnreadChat(0);
    setChatOpen(false);
  }, [destroyPeer]);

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
      micOn, partnerMic, toggleMic, remoteAudioRef,
      isHost, isLocal, getPlayerName
    }}>
      {children}
    </RoomContext.Provider>
  );
}

export function useRoom() {
  return useContext(RoomContext);
}
