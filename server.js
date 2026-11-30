const express = require('express');
const http = require('http');
const path = require('path');
const fs = require('fs');
const { WebSocketServer } = require('ws');

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });

const distDir = path.join(__dirname, 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
}

const rooms = new Map();

function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return rooms.has(code) ? generateRoomCode() : code;
}

function generatePlayerId() {
  return 'p_' + Math.random().toString(36).slice(2, 10);
}

function safeSend(ws, payload) {
  if (ws && ws.readyState === 1) {
    ws.send(JSON.stringify(payload));
  }
}

function broadcastRoom(room, payload, excludeWs = null) {
  for (const client of wss.clients) {
    if (client.roomCode === room.code && client !== excludeWs && client.readyState === 1) {
      safeSend(client, payload);
    }
  }
}

function getPublicRoomSnapshot(room) {
  const host = room.players[room.hostId] || null;
  const guest = room.guestId ? room.players[room.guestId] || null : null;
  return {
    code: room.code,
    host: host ? { id: host.id, name: host.name, connected: host.connected } : null,
    guest: guest ? { id: guest.id, name: guest.name, connected: guest.connected } : null,
    currentGameId: room.currentGameId,
    gameState: room.gameState,
    scores: room.scores
  };
}

setInterval(() => {
  const cutoff = Date.now() - 6 * 60 * 60 * 1000;
  for (const [code, room] of rooms.entries()) {
    const anyConnected = Object.values(room.players).some((p) => p.connected);
    if (!anyConnected && room.createdAt < cutoff) {
      rooms.delete(code);
    }
  }
}, 15 * 60 * 1000);

wss.on('connection', (ws) => {
  ws.isAlive = true;
  ws.on('pong', () => { ws.isAlive = true; });

  ws.on('message', (raw) => {
    let msg;
    try {
      msg = JSON.parse(raw.toString());
    } catch {
      safeSend(ws, { type: 'error', message: 'Format pesan tidak valid.' });
      return;
    }

    const { type } = msg;

    if (type === 'create_room') {
      const name = String(msg.name || '').trim().slice(0, 24) || 'Host';
      const code = generateRoomCode();
      const playerId = generatePlayerId();
      const room = {
        code,
        hostId: playerId,
        guestId: null,
        players: { [playerId]: { id: playerId, name, role: 'host', connected: true } },
        currentGameId: null,
        gameState: null,
        scores: { host: 0, guest: 0 },
        createdAt: Date.now()
      };
      rooms.set(code, room);
      ws.roomCode = code;
      ws.playerId = playerId;
      ws.role = 'host';
      safeSend(ws, { type: 'room_created', playerId, role: 'host', room: getPublicRoomSnapshot(room) });
      return;
    }

    if (type === 'join_room') {
      const code = String(msg.code || '').trim().toUpperCase();
      const name = String(msg.name || '').trim().slice(0, 24) || 'Partner';
      const room = rooms.get(code);
      if (!room) {
        safeSend(ws, { type: 'error', message: 'Kode room tidak ditemukan. Periksa kembali kode dari pasanganmu.' });
        return;
      }
      if (room.guestId && room.players[room.guestId]?.connected) {
        safeSend(ws, { type: 'error', message: 'Room ini sudah penuh (2 pemain aktif).' });
        return;
      }
      const playerId = generatePlayerId();
      room.guestId = playerId;
      room.players[playerId] = { id: playerId, name, role: 'guest', connected: true };
      ws.roomCode = code;
      ws.playerId = playerId;
      ws.role = 'guest';

      const snapshot = getPublicRoomSnapshot(room);
      safeSend(ws, { type: 'room_joined', playerId, role: 'guest', room: snapshot });
      broadcastRoom(room, { type: 'partner_joined', room: snapshot }, ws);
      return;
    }

    const room = ws.roomCode ? rooms.get(ws.roomCode) : null;
    if (!room) {
      safeSend(ws, { type: 'error', message: 'Kamu belum terhubung ke room.' });
      return;
    }

    if (type === 'select_game') {
      if (ws.role !== 'host') {
        safeSend(ws, { type: 'error', message: 'Hanya Host yang dapat memilih atau mengganti mini-game.' });
        return;
      }
      if (msg.gameId && (!room.guestId || !room.players[room.guestId]?.connected)) {
        safeSend(ws, { type: 'error', message: 'Tunggu pasanganmu masuk ke room menggunakan kode sebelum memulai game.' });
        return;
      }
      room.currentGameId = msg.gameId || null;
      room.gameState = msg.initialState || null;
      broadcastRoom(room, {
        type: 'game_selected',
        gameId: room.currentGameId,
        gameState: room.gameState,
        room: getPublicRoomSnapshot(room)
      });
      return;
    }

    if (type === 'sync_state') {
      if (typeof msg.gameState !== 'undefined') room.gameState = msg.gameState;
      if (msg.scores) room.scores = msg.scores;
      broadcastRoom(room, {
        type: 'state_synced',
        fromRole: ws.role,
        gameId: room.currentGameId,
        gameState: room.gameState,
        scores: room.scores
      }, ws);
      return;
    }

    if (type === 'game_event') {
      broadcastRoom(room, { type: 'game_event', fromRole: ws.role, event: msg.event }, ws);
      return;
    }

    if (type === 'chat_message') {
      const text = String(msg.text || '').trim().slice(0, 240);
      if (!text) return;
      const sender = room.players[ws.playerId];
      broadcastRoom(room, {
        type: 'chat_message',
        fromRole: ws.role,
        senderName: sender ? sender.name : ws.role,
        text,
        timestamp: Date.now()
      });
    }
  });

  ws.on('close', () => {
    if (!ws.roomCode || !ws.playerId) return;
    const room = rooms.get(ws.roomCode);
    if (!room) return;
    if (room.players[ws.playerId]) room.players[ws.playerId].connected = false;
    broadcastRoom(room, { type: 'partner_disconnected', role: ws.role, room: getPublicRoomSnapshot(room) });
  });
});

const heartbeat = setInterval(() => {
  wss.clients.forEach((ws) => {
    if (ws.isAlive === false) return ws.terminate();
    ws.isAlive = false;
    ws.ping();
  });
}, 30000);
wss.on('close', () => clearInterval(heartbeat));

app.get('*', (req, res) => {
  const indexHtml = path.join(distDir, 'index.html');
  if (fs.existsSync(indexHtml)) {
    res.sendFile(indexHtml);
  } else {
    res.status(200).send('BeTogether API & WebSocket server running. Run "npm run build" for production UI.');
  }
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`BeTogether server running on http://localhost:${PORT}`);
});
