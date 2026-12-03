import React, { useState, useRef, useEffect } from 'react';
import BeIcon from '../components/BeIcon';
import { DiceFace } from '../components/TabletopVisuals';
import { useGameBridge, GameHeader } from './gameHelpers';
import { playSound } from '../utils/soundEffects';

// Exact 52-tile clockwise outer track on a 15x15 Ludo King grid [row, col] (0..14)
// Index 0 = Red start (6, 1) -> goes right, up, across top, down right arm, etc.
const OUTER_TRACK = [
  [6,1],[6,2],[6,3],[6,4],[6,5],
  [5,6],[4,6],[3,6],[2,6],[1,6],[0,6],
  [0,7],[0,8],
  [1,8],[2,8],[3,8],[4,8],[5,8],
  [6,9],[6,10],[6,11],[6,12],[6,13],[6,14],
  [7,14],[8,14],
  [8,13],[8,12],[8,11],[8,10],[8,9],
  [9,8],[10,8],[11,8],[12,8],[13,8],[14,8],
  [14,7],[14,6],
  [13,6],[12,6],[11,6],[10,6],[9,6],
  [8,5],[8,4],[8,3],[8,2],[8,1],[8,0],
  [7,0],[6,0]
];

// Host = Red (top-left, starts at outer index 0), Guest = Yellow (bottom-right, starts at outer index 26)
const START_OFFSET = { host: 0, guest: 26 };
// Safe outer indices (starts + stars): 0, 8, 13, 21, 26, 34, 39, 47
const SAFE_OUTER = new Set([0, 8, 13, 21, 26, 34, 39, 47]);
const STAR_OUTER = new Set([8, 21, 34, 47]);

// Home stretch coordinates (steps 51..55)
const HOME_STRETCH = {
  host: [[7,1],[7,2],[7,3],[7,4],[7,5]],
  guest: [[7,13],[7,12],[7,11],[7,10],[7,9]]
};

// Yard token slot coordinates for pos === -1
const YARD_SLOTS = {
  host: [[1.5,1.5],[1.5,3.5],[3.5,1.5],[3.5,3.5]],
  guest: [[10.5,10.5],[10.5,12.5],[12.5,10.5],[12.5,12.5]]
};

function getTokenCoord(role, pos, idx) {
  if (pos === -1) return YARD_SLOTS[role][idx];
  if (pos >= 0 && pos <= 50) {
    const gIdx = (pos + START_OFFSET[role]) % 52;
    return OUTER_TRACK[gIdx];
  }
  if (pos >= 51 && pos <= 55) {
    return HOME_STRETCH[role][pos - 51];
  }
  // pos === 56 -> finished in center
  return role === 'host' ? [7, 6.2] : [7, 7.8];
}

function PinToken({ color, stroke, clickable, onClick, label }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!clickable}
      aria-label={label}
      className={clickable ? 'anim-pop' : ''}
      style={{
        width: '100%',
        height: '100%',
        maxWidth: 26,
        maxHeight: 26,
        padding: 0,
        border: 'none',
        background: 'transparent',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: clickable ? 'pointer' : 'default',
        filter: clickable ? 'drop-shadow(0 0 4px #FFFFFF)' : 'drop-shadow(0 2px 2px rgba(0,0,0,0.45))',
        transform: clickable ? 'scale(1.15)' : 'scale(1)'
      }}
    >
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
        <path
          d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"
          fill={color}
          stroke={stroke}
          strokeWidth="2"
        />
        <circle cx="12" cy="9" r="3" fill="#FFFFFF" />
      </svg>
    </button>
  );
}

export function initLudo() {
  return {
    tokens: { host: [-1, -1, -1, -1], guest: [-1, -1, -1, -1] },
    roll: null,
    rolled: false,
    turn: 'host',
    winner: null,
    note: 'Merah (Host) vs Kuning (Partner). Angka 6 untuk keluar dari markas!'
  };
}

export function LudoGame() {
  const { gs, isMyTurn, getPlayerName, commit, awardPoint } = useGameBridge(initLudo);
  const [rolling, setRolling] = useState(false);
  const [previewRoll, setPreviewRoll] = useState(1);
  const rollIvRef = useRef(null);
  const cur = gs.turn;
  const canMove = (pos, r) => pos !== 56 && (pos === -1 ? r === 6 : pos + r <= 56);
  const anyValid = gs.rolled && gs.tokens[cur].some((p) => canMove(p, gs.roll));

  useEffect(() => () => { if (rollIvRef.current) clearInterval(rollIvRef.current); }, []);

  const handleRollDice = () => {
    if (rolling) return;
    playSound('dice');
    setRolling(true);
    let ticks = 0;
    rollIvRef.current = setInterval(() => {
      ticks++;
      setPreviewRoll(Math.floor(Math.random() * 6) + 1);
      if (ticks >= 7) {
        clearInterval(rollIvRef.current);
        const finalRoll = Math.floor(Math.random() * 6) + 1;
        setRolling(false);
        const hasMove = gs.tokens[cur].some((p) => canMove(p, finalRoll));
        if (!hasMove) {
          const opp = cur === 'host' ? 'guest' : 'host';
          commit({
            ...gs,
            roll: finalRoll,
            rolled: false,
            turn: opp,
            note: `${getPlayerName(cur)} dapat dadu ${finalRoll}, belum ada pion yang bisa maju. Giliran ${getPlayerName(opp)}.`
          });
        } else {
          commit({ ...gs, roll: finalRoll, rolled: true, note: `Dadu ${finalRoll}! Klik pion yang menyala.` });
        }
      }
    }, 65);
  };

  const moveToken = (idx) => {
    const next = JSON.parse(JSON.stringify(gs));
    const old = next.tokens[cur][idx];
    const nxt = old === -1 ? 0 : old + next.roll;
    next.tokens[cur][idx] = nxt;
    const opp = cur === 'host' ? 'guest' : 'host';
    let captured = false;

    if (nxt >= 0 && nxt <= 50) {
      const myG = (nxt + START_OFFSET[cur]) % 52;
      if (!SAFE_OUTER.has(myG)) {
        next.tokens[opp] = next.tokens[opp].map((op) => {
          if (op >= 0 && op <= 50 && (op + START_OFFSET[opp]) % 52 === myG) {
            captured = true;
            return -1;
          }
          return op;
        });
      }
    }

    if (next.tokens[cur].every((p) => p === 56)) {
      next.winner = cur;
      next.note = `${getPlayerName(cur)} memasukkan semua pion!`;
      awardPoint(cur, 1);
    } else if (next.roll === 6 || captured) {
      next.note = captured ? `${getPlayerName(cur)} memakan pion lawan! Jalan lagi.` : 'Angka 6! Lempar dadu lagi.';
    } else {
      next.turn = opp;
      next.note = `Giliran ${getPlayerName(opp)}.`;
    }
    next.rolled = false;
    playSound(captured ? 'capture' : 'piece');
    commit(next);
  };

  // Helper to classify each cell (r, c) in the 15x15 Ludo King board
  const cellBg = (r, c) => {
    // 4 Corner Yards
    if (r < 6 && c < 6) return (r >= 1 && r <= 4 && c >= 1 && c <= 4) ? '#FFFFFF' : '#DC2626'; // Red
    if (r < 6 && c > 8) return (r >= 1 && r <= 4 && c >= 10 && c <= 13) ? '#FFFFFF' : '#16A34A'; // Green
    if (r > 8 && c < 6) return (r >= 10 && r <= 13 && c >= 1 && c <= 4) ? '#FFFFFF' : '#2563EB'; // Blue
    if (r > 8 && c > 8) return (r >= 10 && r <= 13 && c >= 10 && c <= 13) ? '#FFFFFF' : '#EAB308'; // Yellow
    // Center 3x3 Home
    if (r >= 6 && r <= 8 && c >= 6 && c <= 8) return '#1E1916';
    // Colored Home Stretches + Start Tiles
    if (r === 7 && c >= 1 && c <= 5) return '#DC2626';
    if (r === 6 && c === 1) return '#DC2626';
    if (c === 7 && r >= 1 && r <= 5) return '#16A34A';
    if (r === 1 && c === 8) return '#16A34A';
    if (c === 7 && r >= 9 && r <= 13) return '#2563EB';
    if (r === 13 && c === 6) return '#2563EB';
    if (r === 7 && c >= 9 && c <= 13) return '#EAB308';
    if (r === 8 && c === 13) return '#EAB308';
    return '#FAF8F5';
  };

  // Map outer track star cells
  const isStarCell = (r, c) => {
    const idx = OUTER_TRACK.findIndex(([tr, tc]) => tr === r && tc === c);
    return idx !== -1 && STAR_OUTER.has(idx);
  };

  return (
    <>
      <GameHeader gs={gs} isMyTurn={isMyTurn} getPlayerName={getPlayerName} />
      <div className="g-center">
        <div style={{ display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap', justifyContent: 'center' }}>
          <button
            type="button"
            className={`btn btn-primary ${isMyTurn && !gs.rolled && !gs.winner ? 'turn-pulse' : ''}`}
            disabled={!isMyTurn || !!gs.winner || gs.rolled || rolling}
            onClick={handleRollDice}
          >
            <BeIcon name="dice" /> {rolling ? 'Mengacak...' : 'Lempar Dadu'}
          </button>
          {(rolling || gs.roll) && <DiceFace value={rolling ? previewRoll : gs.roll} rolling={rolling} />}
        </div>

        {/* 15x15 Ludo King Board */}
        <div style={{ position: 'relative', width: '100%', maxWidth: 450, aspectRatio: '1', border: '3px solid var(--border)', borderRadius: 12, overflow: 'hidden', background: '#FAF8F5', boxShadow: 'var(--shadow-elevated)' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(15, 1fr)', gridTemplateRows: 'repeat(15, 1fr)', width: '100%', height: '100%' }}>
            {Array.from({ length: 225 }, (_, cellIdx) => {
              const r = Math.floor(cellIdx / 15), c = cellIdx % 15;
              const isYard = (r < 6 && c < 6) || (r < 6 && c > 8) || (r > 8 && c < 6) || (r > 8 && c > 8);
              const isCenter = r >= 6 && r <= 8 && c >= 6 && c <= 8;
              const star = isStarCell(r, c);
              return (
                <div
                  key={cellIdx}
                  style={{
                    background: cellBg(r, c),
                    border: (isYard || isCenter) ? 'none' : '0.5px solid rgba(30,25,22,0.22)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#5C5248'
                  }}
                >
                  {star && <BeIcon name="star" size={12} />}
                </div>
              );
            })}
          </div>

          {/* Center 4-Triangle Finish SVG */}
          <svg viewBox="0 0 100 100" style={{ position: 'absolute', left: '40%', top: '40%', width: '20%', height: '20%', pointerEvents: 'none' }} aria-hidden="true">
            <polygon points="0,0 50,50 0,100" fill="#DC2626" stroke="#fff" strokeWidth="1" />
            <polygon points="0,0 100,0 50,50" fill="#16A34A" stroke="#fff" strokeWidth="1" />
            <polygon points="100,0 100,100 50,50" fill="#EAB308" stroke="#fff" strokeWidth="1" />
            <polygon points="0,100 100,100 50,50" fill="#2563EB" stroke="#fff" strokeWidth="1" />
          </svg>

          {/* Yard Base Circles */}
          {[...YARD_SLOTS.host, ...YARD_SLOTS.guest].map(([yr, yc], i) => (
            <div
              key={`base-${i}`}
              style={{
                position: 'absolute',
                left: `${(yc / 15) * 100}%`,
                top: `${(yr / 15) * 100}%`,
                width: '7.5%',
                height: '7.5%',
                transform: 'translate(-15%, -15%)',
                borderRadius: '50%',
                background: i < 4 ? 'rgba(220,38,38,0.2)' : 'rgba(234,179,8,0.25)',
                border: `2px solid ${i < 4 ? '#DC2626' : '#CA8A04'}`,
                pointerEvents: 'none'
              }}
            />
          ))}

          {/* Interactive Pin Tokens */}
          {['host', 'guest'].map((rKey) =>
            gs.tokens[rKey].map((pos, idx) => {
              const [tr, tc] = getTokenCoord(rKey, pos, idx);
              const clickable = isMyTurn && rKey === cur && gs.rolled && canMove(pos, gs.roll);
              return (
                <div
                  key={`${rKey}-${idx}`}
                  style={{
                    position: 'absolute',
                    left: `${((tc + 0.5) / 15) * 100}%`,
                    top: `${((tr + 0.5) / 15) * 100}%`,
                    width: '6.6%',
                    height: '6.6%',
                    transform: 'translate(-50%, -50%)',
                    zIndex: clickable ? 10 : 5,
                    transition: 'left 0.2s ease, top 0.2s ease'
                  }}
                >
                  <PinToken
                    color={rKey === 'host' ? '#DC2626' : '#EAB308'}
                    stroke={rKey === 'host' ? '#7F1D1D' : '#713F12'}
                    clickable={clickable}
                    onClick={() => moveToken(idx)}
                    label={`Pion ${idx + 1} ${getPlayerName(rKey)}`}
                  />
                </div>
              );
            })
          )}
        </div>
        <p className="muted-note" style={{ margin: 0 }}>
          Merah: {getPlayerName('host')} | Kuning: {getPlayerName('guest')} (Klik pion yang menyala di papan untuk melangkah)
        </p>
      </div>
    </>
  );
}
