import React from 'react';
import { useRoom } from '../context/RoomContext';

export function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function useGameBridge(initFn) {
  const { room, role, isLocal, isHost, getPlayerName, syncGameState, awardPoint, emitGameEvent, subscribeEvents } = useRoom();
  const gs = room?.gameState || initFn();
  const activeRole = isLocal ? (gs.turn || 'host') : role;
  const isMyTurn = isLocal || gs.turn === role;

  const commit = (nextState) => {
    syncGameState(nextState);
  };

  return {
    gs,
    role,
    activeRole,
    isMyTurn,
    isLocal,
    isHost,
    getPlayerName,
    commit,
    awardPoint,
    emitGameEvent,
    subscribeEvents
  };
}

export function GameHeader({ gs, customStatus, isMyTurn, getPlayerName }) {
  const statusText = gs.winner
    ? (gs.winner === 'draw' ? 'Hasil Seri!' : `Pemenang: ${getPlayerName(gs.winner)}`)
    : (customStatus || (isMyTurn ? `Giliranmu (${getPlayerName(gs.turn)})` : `Menunggu ${getPlayerName(gs.turn)}...`));
  const cls = gs.winner ? 'winner anim-win' : isMyTurn ? 'my-turn' : '';
  return (
    <div className="g-header-bar">
      <span className={`g-status-pill ${cls}`}>{statusText}</span>
      {gs.note && <span className="muted-note" style={{ margin: 0 }}>{gs.note}</span>}
    </div>
  );
}
