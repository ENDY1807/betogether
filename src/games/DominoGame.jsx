import React, { useState, useRef, useEffect } from 'react';
import { DominoTile } from '../components/TabletopVisuals';
import { shuffle, useGameBridge, GameHeader } from './gameHelpers';
import { playSound } from '../utils/soundEffects';

export function initDomino() {
  const tiles = [];
  for (let i = 0; i <= 6; i++) for (let j = i; j <= 6; j++) tiles.push([i, j]);
  const deck = shuffle(tiles);
  return {
    hands: { host: deck.splice(0, 7), guest: deck.splice(0, 7) },
    boneyard: deck,
    chain: [],
    passes: 0,
    turn: 'host',
    winner: null,
    note: 'Seret balak yang cocok ke ujung kiri atau kanan rantai.'
  };
}

export function DominoGame() {
  const { gs, activeRole, isMyTurn, getPlayerName, commit, awardPoint } = useGameBridge(initDomino);
  const [dragState, setDragState] = useState(null); // { idx, tile, x, y, overTarget }
  const leftDropRef = useRef(null);
  const rightDropRef = useRef(null);
  const centerDropRef = useRef(null);

  const oppR = activeRole === 'host' ? 'guest' : 'host';
  const getEnds = (item) => (Array.isArray(item) ? item : [item.a, item.b]);
  const leftEnd = gs.chain.length ? getEnds(gs.chain[0])[0] : null;
  const rightEnd = gs.chain.length ? getEnds(gs.chain[gs.chain.length - 1])[1] : null;

  const fitsLeft = (t) => !gs.chain.length || t[0] === leftEnd || t[1] === leftEnd;
  const fitsRight = (t) => !gs.chain.length || t[0] === rightEnd || t[1] === rightEnd;
  const fitsAny = (t) => fitsLeft(t) || fitsRight(t);
  const hasAnyPlayable = (gs.hands[activeRole] || []).some(fitsAny);

  const playTile = (i, side) => {
    const next = JSON.parse(JSON.stringify(gs));
    const t = next.hands[activeRole][i];
    if (!t) return;

    if (next.chain.length === 0) {
      next.hands[activeRole].splice(i, 1);
      next.chain.push({ a: t[0], b: t[1] });
      next.lastAddedSide = 'center';
    } else if (side === 'left') {
      if (t[0] !== leftEnd && t[1] !== leftEnd) {
        playSound('error');
        commit({ ...gs, note: `Balak ${t[0]}|${t[1]} tidak cocok dengan Ujung Kiri (${leftEnd}). Kartu dikembalikan ke tangan.` });
        return;
      }
      next.hands[activeRole].splice(i, 1);
      const pair = t[1] === leftEnd ? t : [t[1], t[0]];
      next.chain.unshift({ a: pair[0], b: pair[1] });
      next.lastAddedSide = 'left';
    } else if (side === 'right') {
      if (t[0] !== rightEnd && t[1] !== rightEnd) {
        playSound('error');
        commit({ ...gs, note: `Balak ${t[0]}|${t[1]} tidak cocok dengan Ujung Kanan (${rightEnd}). Kartu dikembalikan ke tangan.` });
        return;
      }
      next.hands[activeRole].splice(i, 1);
      const pair = t[0] === rightEnd ? t : [t[1], t[0]];
      next.chain.push({ a: pair[0], b: pair[1] });
      next.lastAddedSide = 'right';
    } else {
      return;
    }

    playSound('card');
    next.seq = (gs.seq || 0) + 1;

    next.passes = 0;
    next.note = `${getPlayerName(activeRole)} meletakkan balak ${t[0]}|${t[1]}.`;
    if (next.hands[activeRole].length === 0) {
      next.winner = activeRole;
      next.note = `${getPlayerName(activeRole)} menghabiskan semua balak dan menang!`;
      awardPoint(activeRole, 1);
    } else {
      next.turn = oppR;
    }
    commit(next);
  };

  useEffect(() => {
    if (!dragState) return;
    const hitRef = (ref, cx, cy) => {
      if (!ref.current) return false;
      const r = ref.current.getBoundingClientRect();
      return cx >= r.left - 10 && cx <= r.right + 10 && cy >= r.top - 10 && cy <= r.bottom + 10;
    };
    const detectTarget = (cx, cy) => {
      if (gs.chain.length === 0) return hitRef(centerDropRef, cx, cy) ? 'center' : null;
      if (hitRef(leftDropRef, cx, cy)) return 'left';
      if (hitRef(rightDropRef, cx, cy)) return 'right';
      return null;
    };
    const onMove = (e) => {
      setDragState((prev) => (prev ? { ...prev, x: e.clientX, y: e.clientY, overTarget: detectTarget(e.clientX, e.clientY) } : null));
    };
    const onUp = (e) => {
      const target = detectTarget(e.clientX, e.clientY);
      if (target) {
        playTile(dragState.idx, target);
      } else {
        playSound('error');
        commit({ ...gs, note: 'Letakkan balak tepat di kotak Ujung Kiri atau Ujung Kanan! Kartu dikembalikan ke tangan.' });
      }
      setDragState(null);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, [dragState]);

  const passTurn = () => {
    const next = JSON.parse(JSON.stringify(gs));
    next.passes = (next.passes || 0) + 1;
    if (next.passes >= 2) {
      const pipSum = (h) => h.reduce((acc, [a, b]) => acc + a + b, 0);
      const hp = pipSum(next.hands.host), gp = pipSum(next.hands.guest);
      next.winner = hp < gp ? 'host' : gp < hp ? 'guest' : 'draw';
      next.note = `Gaple (kedua pemain buntu)! Total titik: ${getPlayerName('host')} ${hp} vs ${getPlayerName('guest')} ${gp}.`;
      if (next.winner !== 'draw') awardPoint(next.winner, 1);
    } else {
      playSound('click');
      next.turn = oppR;
      next.note = `${getPlayerName(activeRole)} lewat giliran.`;
    }
    commit(next);
  };

  return (
    <>
      <GameHeader gs={gs} isMyTurn={isMyTurn} getPlayerName={getPlayerName} />
      <div className="g-center">
        {/* Domino Felt Table */}
        <div
          ref={centerDropRef}
          style={{
            width: '100%',
            minHeight: 200,
            padding: '22px 14px',
            borderRadius: 16,
            background: '#1C2621',
            border: `2px solid ${dragState?.overTarget === 'center' ? 'var(--secondary)' : 'var(--border)'}`,
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '4px 2px',
            boxShadow: 'inset 0 4px 18px rgba(0,0,0,0.45)'
          }}
        >
          {gs.chain.length === 0 ? (
            <span style={{ color: '#D1D5DB', fontSize: '0.92rem' }}>
              {dragState ? 'Lepas balak pertama di meja ini!' : 'Seret balak mana saja ke meja hijau ini untuk memulai'}
            </span>
          ) : (
            <>
              {/* Left End Drop Target */}
              <div
                ref={leftDropRef}
                style={{
                  minWidth: 54,
                  height: 36,
                  borderRadius: 8,
                  border: `2px dashed ${dragState?.overTarget === 'left' ? '#16A34A' : dragState && fitsLeft(dragState.tile) ? '#C69254' : 'rgba(255,255,255,0.22)'}`,
                  background: dragState?.overTarget === 'left' ? 'rgba(22,163,74,0.28)' : 'rgba(255,255,255,0.06)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#FAF5F7',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  marginRight: 4,
                  transition: 'all 0.15s ease'
                }}
              >
                {leftEnd}
              </div>

              {/* Connected Domino Chain (Doubles stand vertical automatically) */}
              {gs.chain.map((item, idx) => {
                const [a, b] = getEnds(item);
                const isDouble = a === b;
                const isNew =
                  (gs.lastAddedSide === 'left' && idx === 0) ||
                  ((gs.lastAddedSide === 'right' || gs.lastAddedSide === 'center') && idx === gs.chain.length - 1);
                return (
                  <span
                    key={isNew ? `new-${idx}-${gs.seq || 0}` : `tile-${idx}`}
                    className={isNew ? 'anim-card-play' : ''}
                    style={{ display: 'inline-flex' }}
                  >
                    <DominoTile
                      a={a}
                      b={b}
                      orientation={isDouble ? 'vertical' : 'horizontal'}
                    />
                  </span>
                );
              })}

              {/* Right End Drop Target */}
              <div
                ref={rightDropRef}
                style={{
                  minWidth: 54,
                  height: 36,
                  borderRadius: 8,
                  border: `2px dashed ${dragState?.overTarget === 'right' ? '#16A34A' : dragState && fitsRight(dragState.tile) ? '#C69254' : 'rgba(255,255,255,0.22)'}`,
                  background: dragState?.overTarget === 'right' ? 'rgba(22,163,74,0.28)' : 'rgba(255,255,255,0.06)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#FAF5F7',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  marginLeft: 4,
                  transition: 'all 0.15s ease'
                }}
              >
                {rightEnd}
              </div>
            </>
          )}
        </div>

        {/* Draw / Pass Controls */}
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
          <button
            type="button"
            className="btn btn-outline"
            disabled={!isMyTurn || !!gs.winner || !gs.boneyard.length || hasAnyPlayable}
            onClick={() => {
              playSound('card');
              const next = JSON.parse(JSON.stringify(gs));
              if (next.boneyard.length) next.hands[activeRole].push(next.boneyard.pop());
              next.passes = 0;
              next.note = `${getPlayerName(activeRole)} mengambil 1 balak dari tumpukan.`;
              commit(next);
            }}
          >
            Ambil Balak ({gs.boneyard.length})
          </button>
          <button
            type="button"
            className="btn btn-outline"
            disabled={!isMyTurn || !!gs.winner || !!gs.boneyard.length || hasAnyPlayable}
            onClick={passTurn}
          >
            Lewat
          </button>
        </div>

        <p className="form-label" style={{ margin: 0 }}>
          Kartu {getPlayerName(activeRole)} (Lawan: {gs.hands[oppR].length} balak). Seret ke ujung yang cocok:
        </p>

        {/* Player's Hand */}
        <div className="g-card-hand">
          {gs.hands[activeRole].map((t, i) => {
            const playable = isMyTurn && !gs.winner && fitsAny(t);
            const isDragging = dragState?.idx === i;
            return (
              <DominoTile
                key={i}
                a={t[0]}
                b={t[1]}
                disabled={!playable}
                title={playable ? 'Seret ke ujung kiri atau kanan rantai' : 'Tidak cocok dengan ujung rantai'}
                style={{ touchAction: 'none', cursor: playable ? 'grab' : 'not-allowed', opacity: isDragging ? 0.35 : undefined }}
                onPointerDown={(e) => {
                  if (!playable) return;
                  e.preventDefault();
                  setDragState({ idx: i, tile: t, x: e.clientX, y: e.clientY, overTarget: null });
                }}
                onKeyDown={(e) => {
                  if (playable && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    playTile(i, fitsLeft(t) ? 'left' : 'right');
                  }
                }}
              />
            );
          })}
        </div>
      </div>

      {dragState && (
        <div
          style={{
            position: 'fixed',
            left: dragState.x,
            top: dragState.y,
            transform: 'translate(-50%, -50%) scale(1.12)',
            pointerEvents: 'none',
            zIndex: 999
          }}
        >
          <DominoTile a={dragState.tile[0]} b={dragState.tile[1]} />
        </div>
      )}
    </>
  );
}
