import React, { useState, useEffect } from 'react';
import BeIcon from './BeIcon';
import { BE_GAMES } from '../data/gamesCatalog';
import { useRoom } from '../context/RoomContext';
import { GAME_COMPONENTS } from '../games/registry';

const PINGS = [
  { id: 'heart', icon: 'heartPair', label: 'Kirim Hati', msg: 'mengirimkan hati untukmu' },
  { id: 'cheer', icon: 'star', label: 'Semangat', msg: 'memberi semangat untukmu' },
  { id: 'kudos', icon: 'crown', label: 'Keren', msg: 'mengagumi langkahmu' }
];

export default function GameArena() {
  const { room, mode, isHost, selectGame, emitGameEvent, subscribeEvents, getPlayerName } = useRoom();
  const [showRules, setShowRules] = useState(false);
  const [pingToast, setPingToast] = useState(null);

  const game = BE_GAMES.find((g) => g.id === room?.currentGameId);
  const GameComponent = game ? GAME_COMPONENTS[game.id] : null;

  useEffect(() => {
    setShowRules(false);
  }, [room?.currentGameId]);

  useEffect(() => {
    return subscribeEvents((ev, fromRole) => {
      if (ev.kind === 'love_ping') {
        const p = PINGS.find((x) => x.id === ev.pingId);
        if (p) {
          setPingToast({ icon: p.icon, text: `${getPlayerName(fromRole)} ${p.msg}` });
          setTimeout(() => setPingToast(null), 3500);
        }
      }
    });
  }, [subscribeEvents, getPlayerName]);

  if (!game) return null;

  return (
    <section className="view-section">
      {/* Unified Modern Game Platform HUD */}
      <div className="arena-hud">
        <div className="arena-title-group">
          {isHost ? (
            <button type="button" className="btn btn-outline" onClick={() => selectGame(null)}>
              <BeIcon name="back" />
              <span>Ganti Game</span>
            </button>
          ) : (
            <span className="guest-follow-note">
              <BeIcon name="lock" size={16} />
              <span>Dipilih oleh Host</span>
            </span>
          )}
          <h1 className="active-game-title">{game.title}</h1>
        </div>

        <div className="arena-actions">
          <button
            type="button"
            className="btn btn-ghost"
            aria-expanded={showRules}
            onClick={() => setShowRules((v) => !v)}
          >
            <BeIcon name="alert" size={16} />
            <span>{showRules ? 'Tutup Aturan' : 'Aturan'}</span>
          </button>
          {isHost && (
            <button type="button" className="btn btn-ghost" onClick={() => selectGame(game.id)}>
              <BeIcon name="reset" size={16} />
              <span>Main Ulang</span>
            </button>
          )}
        </div>
      </div>

      {showRules && (
        <div className="rules-drawer" role="region" aria-label="Aturan Permainan">
          <strong>Aturan {game.title}:</strong> {game.rules}
        </div>
      )}

      <div className="game-stage parlor-card">
        {GameComponent ? <GameComponent game={game} /> : <p>Memuat permainan...</p>}
      </div>

      {mode === 'remote' && (
        <div className="love-ping-bar">
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {PINGS.map((p) => (
              <button
                key={p.id}
                type="button"
                className="btn btn-outline"
                style={{ minHeight: 40, padding: '6px 12px', fontSize: '0.84rem' }}
                onClick={() => {
                  emitGameEvent({ kind: 'love_ping', pingId: p.id });
                  setPingToast({ icon: p.icon, text: `Kamu ${p.msg}` });
                  setTimeout(() => setPingToast(null), 2500);
                }}
              >
                <BeIcon name={p.icon} size={16} />
                <span>{p.label}</span>
              </button>
            ))}
          </div>
          {pingToast && (
            <div className="love-ping-toast" role="status" aria-live="polite">
              <BeIcon name={pingToast.icon} size={16} />
              <span>{pingToast.text}</span>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
