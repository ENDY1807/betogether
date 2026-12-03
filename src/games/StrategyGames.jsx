import React, { useState } from 'react';
import { StoneIcon, RpsIcon, ShipIcon } from '../components/TabletopVisuals';
import { useGameBridge, GameHeader } from './gameHelpers';
import { playSound } from '../utils/soundEffects';

// 11. TIC-TAC-TOE
export const initTicTacToe = () => ({ board: Array(9).fill(null), turn: 'host', winner: null });
export function TicTacToeGame() {
  const { gs, isMyTurn, getPlayerName, commit, awardPoint } = useGameBridge(initTicTacToe);
  const play = (i) => {
    playSound('piece');
    const next = { ...gs, board: gs.board.slice() };
    next.board[i] = next.turn;
    const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
    for (const [a,b,c] of lines) {
      if (next.board[a] && next.board[a] === next.board[b] && next.board[b] === next.board[c]) {
        next.winner = next.board[a]; awardPoint(next.winner, 1); break;
      }
    }
    if (!next.winner && next.board.every(Boolean)) next.winner = 'draw';
    if (!next.winner) next.turn = next.turn === 'host' ? 'guest' : 'host';
    commit(next);
  };
  return (
    <>
      <GameHeader gs={gs} isMyTurn={isMyTurn} getPlayerName={getPlayerName} />
      <div className="g-center">
        <div className="g-board-grid" style={{ gridTemplateColumns: 'repeat(3,clamp(68px,22vw,88px))' }}>
          {gs.board.map((v, i) => (
            <button key={i} type="button" className="g-cell-btn" style={{ aspectRatio: '1', height: 'auto' }} disabled={!!v || !isMyTurn || !!gs.winner} onClick={() => play(i)}>
              {v === 'host' && (
                <svg width="38" height="38" viewBox="0 0 24 24" className="anim-pop" aria-hidden="true">
                  <path d="M5 5l14 14M19 5L5 19" stroke="var(--primary)" strokeWidth="3.2" strokeLinecap="round" />
                </svg>
              )}
              {v === 'guest' && (
                <svg width="38" height="38" viewBox="0 0 24 24" className="anim-pop" aria-hidden="true">
                  <circle cx="12" cy="12" r="7.5" fill="none" stroke="var(--secondary)" strokeWidth="3.2" />
                </svg>
              )}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}

// 12. CONNECT 4
export const initConnect4 = () => ({ grid: Array.from({ length: 6 }, () => Array(7).fill(null)), turn: 'host', winner: null });
export function Connect4Game() {
  const { gs, isMyTurn, getPlayerName, commit, awardPoint } = useGameBridge(initConnect4);
  const drop = (c) => {
    playSound('piece');
    const next = JSON.parse(JSON.stringify(gs));
    let placedR = -1;
    for (let r = 5; r >= 0; r--) if (!next.grid[r][c]) { next.grid[r][c] = next.turn; placedR = r; break; }
    if (placedR === -1) return;
    for (const [dr, dc] of [[0,1],[1,0],[1,1],[1,-1]]) {
      let cnt = 1;
      for (const s of [1, -1]) {
        let nr = placedR + dr * s, nc = c + dc * s;
        while (nr >= 0 && nr < 6 && nc >= 0 && nc < 7 && next.grid[nr][nc] === next.turn) { cnt++; nr += dr * s; nc += dc * s; }
      }
      if (cnt >= 4) { next.winner = next.turn; awardPoint(next.winner, 1); break; }
    }
    if (!next.winner && next.grid[0].every(Boolean)) next.winner = 'draw';
    if (!next.winner) next.turn = next.turn === 'host' ? 'guest' : 'host';
    commit(next);
  };
  return (
    <>
      <GameHeader gs={gs} isMyTurn={isMyTurn} getPlayerName={getPlayerName} />
      <div className="g-center">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,clamp(34px,9.5vw,48px))', gap: 6 }}>
          {[0,1,2,3,4,5,6].map((c) => <button key={c} type="button" className="btn btn-outline" style={{ minHeight: 40, padding: 4 }} disabled={!isMyTurn || !!gs.winner || !!gs.grid[0][c]} onClick={() => drop(c)}>↓</button>)}
        </div>
        <div className="g-board-grid" style={{ gridTemplateColumns: 'repeat(7,clamp(34px,9.5vw,48px))' }}>
          {gs.grid.map((row, r) => row.map((cell, c) => <div key={`${r}-${c}-${cell || 'e'}`} className={cell ? 'anim-connect-drop' : ''} style={{ aspectRatio: '1', borderRadius: '50%', background: cell === 'host' ? 'var(--primary)' : cell === 'guest' ? 'var(--secondary)' : 'var(--surface)', border: '1px solid var(--border)' }} />))}
        </div>
      </div>
    </>
  );
}

// 13. REVERSI
function reversiFlips(b, r, c, s) {
  if (b[r][c]) return [];
  const opp = s === 'host' ? 'guest' : 'host', flips = [];
  for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
    if (!dr && !dc) continue;
    const line = []; let nr = r + dr, nc = c + dc;
    while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8 && b[nr][nc] === opp) { line.push([nr, nc]); nr += dr; nc += dc; }
    if (line.length && nr >= 0 && nr < 8 && nc >= 0 && nc < 8 && b[nr][nc] === s) flips.push(...line);
  }
  return flips;
}
export function initReversi() {
  const b = Array.from({ length: 8 }, () => Array(8).fill(null));
  b[3][3] = 'guest'; b[3][4] = 'host'; b[4][3] = 'host'; b[4][4] = 'guest';
  return { board: b, turn: 'host', winner: null };
}
export function ReversiGame() {
  const { gs, isMyTurn, getPlayerName, commit, awardPoint } = useGameBridge(initReversi);
  const counts = { host: 0, guest: 0 };
  gs.board.flat().forEach((v) => { if (v) counts[v]++; });
  const play = (r, c) => {
    const flips = reversiFlips(gs.board, r, c, gs.turn);
    if (!flips.length) return;
    playSound('flip');
    const next = JSON.parse(JSON.stringify(gs));
    next.board[r][c] = next.turn;
    flips.forEach(([fr, fc]) => { next.board[fr][fc] = next.turn; });
    const opp = next.turn === 'host' ? 'guest' : 'host';
    const oppHas = next.board.some((row, rr) => row.some((_, cc) => reversiFlips(next.board, rr, cc, opp).length > 0));
    const myHas = next.board.some((row, rr) => row.some((_, cc) => reversiFlips(next.board, rr, cc, next.turn).length > 0));
    if (!oppHas && !myHas) {
      let h = 0, g = 0;
      next.board.flat().forEach((v) => { if (v === 'host') h++; else if (v === 'guest') g++; });
      next.winner = h > g ? 'host' : g > h ? 'guest' : 'draw';
      if (next.winner !== 'draw') awardPoint(next.winner, 1);
    } else if (oppHas) next.turn = opp;
    commit(next);
  };
  return (
    <>
      <GameHeader gs={gs} isMyTurn={isMyTurn} getPlayerName={getPlayerName} customStatus={`${getPlayerName('host')}: ${counts.host} | ${getPlayerName('guest')}: ${counts.guest}`} />
      <div className="g-center">
        <div className="g-board-grid" style={{ gridTemplateColumns: 'repeat(8,minmax(32px,42px))', gap: 4 }}>
          {gs.board.map((row, r) => row.map((v, c) => {
            const valid = isMyTurn && !gs.winner && reversiFlips(gs.board, r, c, gs.turn).length > 0;
            return (
              <button key={`${r}-${c}`} type="button" className="g-cell-btn" style={{ minWidth: 32, minHeight: 32, aspectRatio: '1', background: valid ? 'rgba(217,130,43,0.2)' : 'var(--surface)' }} disabled={!valid} onClick={() => play(r, c)}>
                {v && <span key={`${r}-${c}-${v}`} className="anim-tile-flip" style={{ width: 24, height: 24, borderRadius: '50%', background: v === 'host' ? 'var(--primary)' : 'var(--secondary)', display: 'inline-block' }} />}
              </button>
            );
          }))}
        </div>
      </div>
    </>
  );
}

// 14. BATTLESHIP
export const initBattleship = () => ({ phase: 'place', ships: { host: [], guest: [] }, shots: { host: [], guest: [] }, turn: 'host', winner: null });
export function BattleshipGame() {
  const { gs, activeRole, isMyTurn, isLocal, getPlayerName, commit, awardPoint } = useGameBridge(initBattleship);
  const oppR = activeRole === 'host' ? 'guest' : 'host';

  if (gs.phase === 'place') {
    const myShips = gs.ships[activeRole];
    return (
      <>
        <GameHeader gs={gs} isMyTurn={true} getPlayerName={getPlayerName} customStatus={`${getPlayerName(activeRole)}: Pilih 5 sel kapal (${myShips.length}/5)`} />
        <div className="g-center">
          <div className="g-board-grid" style={{ gridTemplateColumns: 'repeat(6,44px)' }}>
            {Array.from({ length: 36 }, (_, i) => {
              const has = myShips.includes(i);
              return (
                <button key={i} type="button" className="g-cell-btn" style={{ background: has ? 'var(--secondary)' : 'var(--surface)', color: has ? '#141013' : 'inherit' }} disabled={myShips.length >= 5 && !has} onClick={() => {
                  const next = JSON.parse(JSON.stringify(gs));
                  const idx = next.ships[activeRole].indexOf(i);
                  if (idx >= 0) next.ships[activeRole].splice(idx, 1); else next.ships[activeRole].push(i);
                  commit(next);
                }}>{has ? <ShipIcon size={20} /> : ''}</button>
              );
            })}
          </div>
          <button type="button" className="btn btn-primary" disabled={myShips.length < 5} onClick={() => {
            const next = JSON.parse(JSON.stringify(gs));
            if (isLocal && next.turn === 'host' && next.ships.guest.length < 5) next.turn = 'guest';
            else if (next.ships.host.length === 5 && next.ships.guest.length === 5) { next.phase = 'battle'; next.turn = 'host'; }
            commit(next);
          }}>Kunci Posisi Kapal</button>
        </div>
      </>
    );
  }

  const myShots = gs.shots[activeRole], oppShips = gs.ships[oppR];
  const myShips = gs.ships[activeRole], oppShots = gs.shots[oppR];
  return (
    <>
      <GameHeader gs={gs} isMyTurn={isMyTurn} getPlayerName={getPlayerName} />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))', gap: 20, justifyItems: 'center' }}>
        <div className="g-center">
          <p className="form-label" style={{ margin: 0 }}>Radar Tembakan ke {getPlayerName(oppR)}</p>
          <div className="g-board-grid" style={{ gridTemplateColumns: 'repeat(6,clamp(38px,10vw,46px))' }}>
            {Array.from({ length: 36 }, (_, i) => {
              const fired = myShots.includes(i), hit = fired && oppShips.includes(i);
              return (
                <button key={i} type="button" className="g-cell-btn" style={{ aspectRatio: '1', height: 'auto', background: hit ? 'var(--primary)' : fired ? 'var(--surface-subtle)' : 'var(--surface)', color: hit ? '#fff' : 'inherit' }} disabled={fired || !isMyTurn || !!gs.winner} onClick={() => {
                  const next = JSON.parse(JSON.stringify(gs));
                  next.shots[activeRole].push(i);
                  const isHit = oppShips.includes(i);
                  playSound(isHit ? 'capture' : 'click');
                  if (next.shots[activeRole].filter((s) => oppShips.includes(s)).length >= 5) { next.winner = activeRole; awardPoint(activeRole, 1); }
                  else if (!isHit) next.turn = oppR;
                  commit(next);
                }}>{hit ? 'X' : fired ? '•' : ''}</button>
              );
            })}
          </div>
        </div>
        <div className="g-center">
          <p className="form-label" style={{ margin: 0 }}>Armada Kapal {getPlayerName(activeRole)}</p>
          <div className="g-board-grid" style={{ gridTemplateColumns: 'repeat(6,clamp(38px,10vw,46px))' }}>
            {Array.from({ length: 36 }, (_, i) => {
              const hasShip = myShips.includes(i), hitByOpp = oppShots.includes(i);
              const bg = hasShip && hitByOpp ? 'var(--primary)' : hasShip ? 'var(--secondary)' : hitByOpp ? 'var(--surface-subtle)' : 'var(--surface)';
              return (
                <div key={i} className="g-cell-btn" style={{ aspectRatio: '1', height: 'auto', background: bg, color: hasShip && hitByOpp ? '#fff' : hasShip ? '#141013' : 'inherit', cursor: 'default' }}>
                  {hasShip && hitByOpp ? 'X' : hasShip ? <ShipIcon size={20} /> : hitByOpp ? '•' : ''}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
}

// 15. DOTS & BOXES
export const initDotsBoxes = () => ({ hLines: Array(20).fill(null), vLines: Array(20).fill(null), boxes: Array(16).fill(null), turn: 'host', winner: null });
export function DotsBoxesGame() {
  const { gs, isMyTurn, getPlayerName, commit, awardPoint } = useGameBridge(initDotsBoxes);
  const hCount = gs.boxes.filter((b) => b === 'host').length, gCount = gs.boxes.filter((b) => b === 'guest').length;
  const clickLine = (type, idx) => {
    const next = JSON.parse(JSON.stringify(gs));
    if (type === 'h') next.hLines[idx] = next.turn; else next.vLines[idx] = next.turn;
    let scored = false;
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
      const bi = r * 4 + c;
      if (!next.boxes[bi] && next.hLines[r * 4 + c] && next.hLines[(r + 1) * 4 + c] && next.vLines[r * 5 + c] && next.vLines[r * 5 + c + 1]) {
        next.boxes[bi] = next.turn; scored = true;
      }
    }
    if (next.boxes.every(Boolean)) {
      const h = next.boxes.filter((x) => x === 'host').length, g = next.boxes.filter((x) => x === 'guest').length;
      next.winner = h > g ? 'host' : g > h ? 'guest' : 'draw';
      if (next.winner !== 'draw') awardPoint(next.winner, 1);
    } else if (!scored) next.turn = next.turn === 'host' ? 'guest' : 'host';
    commit(next);
  };
  return (
    <>
      <GameHeader gs={gs} isMyTurn={isMyTurn} getPlayerName={getPlayerName} customStatus={`Kotak: ${getPlayerName('host')} ${hCount} | ${getPlayerName('guest')} ${gCount}`} />
      <div className="g-center">
        <div style={{ display: 'inline-flex', flexDirection: 'column', gap: 2 }}>
          {[0,1,2,3,4].map((r) => (
            <React.Fragment key={r}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                {[0,1,2,3].map((c) => {
                  const idx = r * 4 + c, owner = gs.hLines[idx];
                  return (
                    <React.Fragment key={c}>
                      <span style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--ink)' }} />
                      <button type="button" aria-label="Garis horizontal" disabled={!!owner || !isMyTurn || !!gs.winner} onClick={() => clickLine('h', idx)} style={{ width: 48, height: 14, border: 'none', borderRadius: 4, background: owner === 'host' ? 'var(--primary)' : owner === 'guest' ? 'var(--secondary)' : 'var(--border)' }} />
                    </React.Fragment>
                  );
                })}
                <span style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--ink)' }} />
              </div>
              {r < 4 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  {[0,1,2,3,4].map((c) => {
                    const vIdx = r * 5 + c, owner = gs.vLines[vIdx], bOwner = c < 4 ? gs.boxes[r * 4 + c] : null;
                    return (
                      <React.Fragment key={c}>
                        <button type="button" aria-label="Garis vertikal" disabled={!!owner || !isMyTurn || !!gs.winner} onClick={() => clickLine('v', vIdx)} style={{ width: 14, height: 44, border: 'none', borderRadius: 4, background: owner === 'host' ? 'var(--primary)' : owner === 'guest' ? 'var(--secondary)' : 'var(--border)' }} />
                        {c < 4 && <div style={{ width: 44, height: 44, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, borderRadius: 4, background: bOwner === 'host' ? 'rgba(184,59,75,0.2)' : bOwner === 'guest' ? 'rgba(46,107,78,0.2)' : 'transparent' }}>{bOwner ? (bOwner === 'host' ? 'H' : 'P') : ''}</div>}
                      </React.Fragment>
                    );
                  })}
                </div>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>
    </>
  );
}

// 16. GOMOKU
export const initGomoku = () => ({ grid: Array.from({ length: 11 }, () => Array(11).fill(null)), turn: 'host', winner: null });
export function GomokuGame() {
  const { gs, isMyTurn, getPlayerName, commit, awardPoint } = useGameBridge(initGomoku);
  const place = (r, c) => {
    const next = JSON.parse(JSON.stringify(gs));
    next.grid[r][c] = next.turn;
    for (const [dr, dc] of [[0,1],[1,0],[1,1],[1,-1]]) {
      let cnt = 1;
      for (const s of [1, -1]) {
        let nr = r + dr * s, nc = c + dc * s;
        while (nr >= 0 && nr < 11 && nc >= 0 && nc < 11 && next.grid[nr][nc] === next.turn) { cnt++; nr += dr * s; nc += dc * s; }
      }
      if (cnt >= 5) { next.winner = next.turn; awardPoint(next.winner, 1); break; }
    }
    if (!next.winner) next.turn = next.turn === 'host' ? 'guest' : 'host';
    commit(next);
  };
  return (
    <>
      <GameHeader gs={gs} isMyTurn={isMyTurn} getPlayerName={getPlayerName} />
      <div className="g-center" style={{ overflowX: 'auto', maxWidth: '100%' }}>
        <div className="g-board-grid" style={{ gridTemplateColumns: 'repeat(11,32px)', gap: 3 }}>
          {gs.grid.map((row, r) => row.map((v, c) => (
            <button key={`${r}-${c}`} type="button" className="g-cell-btn" style={{ minWidth: 32, minHeight: 32, padding: 0 }} disabled={!!v || !isMyTurn || !!gs.winner} onClick={() => place(r, c)}>
              {v && <span style={{ width: 20, height: 20, borderRadius: '50%', background: v === 'host' ? 'var(--primary)' : 'var(--secondary)', display: 'inline-block' }} />}
            </button>
          )))}
        </div>
      </div>
    </>
  );
}

// 17. NIM
export const initNim = () => ({ piles: [3, 5, 7], turn: 'host', winner: null });
export function NimGame() {
  const { gs, isMyTurn, getPlayerName, commit, awardPoint } = useGameBridge(initNim);
  const take = (p, n) => {
    const next = { ...gs, piles: gs.piles.slice() };
    next.piles[p] -= n;
    if (next.piles.every((x) => x === 0)) {
      next.winner = next.turn === 'host' ? 'guest' : 'host';
      awardPoint(next.winner, 1);
    } else next.turn = next.turn === 'host' ? 'guest' : 'host';
    commit(next);
  };
  return (
    <>
      <GameHeader gs={gs} isMyTurn={isMyTurn} getPlayerName={getPlayerName} />
      <div className="g-center">
        {gs.piles.map((count, pIdx) => (
          <div key={pIdx} style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
            <span className="form-label" style={{ minWidth: 70 }}>Baris {pIdx + 1}:</span>
            {count > 0 ? Array.from({ length: count }, (_, k) => <StoneIcon key={k} size={24} />) : <span className="muted-note" style={{ margin: 0 }}>Kosong</span>}
            {count > 0 && isMyTurn && !gs.winner && [1,2,3].filter((n) => n <= count).map((n) => <button key={n} type="button" className="btn btn-outline" onClick={() => take(pIdx, n)}>Ambil {n}</button>)}
          </div>
        ))}
      </div>
    </>
  );
}

// 18. MASTERMIND
const MM_COLORS = [
  { id: 'R', name: 'Merah', hex: '#C83232' },
  { id: 'B', name: 'Biru', hex: '#2463EB' },
  { id: 'G', name: 'Hijau', hex: '#2E6B4E' },
  { id: 'Y', name: 'Kuning', hex: '#D9822B' },
  { id: 'P', name: 'Ungu', hex: '#7C3AED' }
];
export const initMastermind = () => ({
  secret: Array.from({ length: 4 }, () => MM_COLORS[Math.floor(Math.random() * MM_COLORS.length)].id),
  guesses: [], turn: 'host', winner: null
});
export function MastermindGame() {
  const { gs, isMyTurn, getPlayerName, commit, awardPoint } = useGameBridge(initMastermind);
  const [draft, setDraft] = useState([]);
  const hexOf = (id) => MM_COLORS.find((c) => c.id === id)?.hex || '#ccc';
  const submitGuess = () => {
    const next = JSON.parse(JSON.stringify(gs));
    let exact = 0, partial = 0;
    const secRem = [], gRem = [];
    draft.forEach((v, i) => { if (v === next.secret[i]) exact++; else { secRem.push(next.secret[i]); gRem.push(v); } });
    gRem.forEach((v) => { const idx = secRem.indexOf(v); if (idx >= 0) { partial++; secRem.splice(idx, 1); } });
    next.guesses.unshift({ by: next.turn, code: draft.slice(), exact, partial });
    setDraft([]);
    if (exact === 4) { next.winner = next.turn; awardPoint(next.winner, 1); }
    else if (next.guesses.length >= 8) next.winner = 'draw';
    else next.turn = next.turn === 'host' ? 'guest' : 'host';
    commit(next);
  };
  return (
    <>
      <GameHeader gs={gs} isMyTurn={isMyTurn} getPlayerName={getPlayerName} />
      <div className="g-center">
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
          {MM_COLORS.map((c) => <button key={c.id} type="button" className="btn btn-outline" style={{ borderColor: c.hex }} disabled={!isMyTurn || !!gs.winner || draft.length >= 4} onClick={() => setDraft([...draft, c.id])}>{c.name}</button>)}
          <button type="button" className="btn btn-ghost" disabled={!isMyTurn || !!gs.winner} onClick={() => setDraft([])}>Hapus</button>
          <button type="button" className="btn btn-primary" disabled={!isMyTurn || !!gs.winner || draft.length < 4} onClick={submitGuess}>Tebak</button>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {[0,1,2,3].map((i) => <span key={i} style={{ width: 32, height: 32, borderRadius: '50%', border: '2px solid var(--border)', background: draft[i] ? hexOf(draft[i]) : 'transparent', display: 'inline-block' }} />)}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, width: '100%', maxWidth: 420 }}>
          {gs.guesses.map((g, idx) => (
            <div key={idx} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', background: 'var(--surface-subtle)', borderRadius: 8 }}>
              <span className="muted-note" style={{ margin: 0, fontSize: '0.8rem' }}>{getPlayerName(g.by)}</span>
              <div style={{ display: 'flex', gap: 6 }}>{g.code.map((id, k) => <span key={k} style={{ width: 22, height: 22, borderRadius: '50%', background: hexOf(id), display: 'inline-block' }} />)}</div>
              <div style={{ display: 'grid', gridTemplateColumns: '10px 10px', gap: 3 }} title={`Tepat: ${g.exact}, Salah posisi: ${g.partial}`}>
                {[0, 1, 2, 3].map((pIdx) => {
                  const bg = pIdx < g.exact ? '#111111' : pIdx < g.exact + g.partial ? '#FFFFFF' : 'rgba(255,255,255,0.12)';
                  return <span key={pIdx} style={{ width: 10, height: 10, borderRadius: '50%', background: bg, border: '1px solid rgba(255,255,255,0.35)' }} />;
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

// 19. SUIT JEPANG (RPS)
export const initRps = () => ({ picks: { host: null, guest: null }, roundScores: { host: 0, guest: 0 }, round: 1, turn: 'host', winner: null });
export function RpsGame() {
  const { gs, activeRole, isLocal, getPlayerName, commit, awardPoint } = useGameBridge(initRps);
  const both = gs.picks.host && gs.picks.guest;
  const pick = (opt) => {
    const next = JSON.parse(JSON.stringify(gs));
    next.picks[activeRole] = opt;
    if (isLocal && !next.picks.guest) next.turn = 'guest';
    else if (next.picks.host && next.picks.guest) {
      const h = next.picks.host, g = next.picks.guest;
      if (h !== g) {
        const hw = (h === 'Batu' && g === 'Gunting') || (h === 'Gunting' && g === 'Kertas') || (h === 'Kertas' && g === 'Batu');
        const rw = hw ? 'host' : 'guest';
        next.roundScores[rw]++;
        if (next.roundScores[rw] >= 3) { next.winner = rw; awardPoint(rw, 1); }
      }
    }
    commit(next);
  };
  return (
    <>
      <GameHeader gs={gs} isMyTurn={true} getPlayerName={getPlayerName} customStatus={`Ronde ${gs.round} | ${getPlayerName('host')} ${gs.roundScores.host} - ${gs.roundScores.guest} ${getPlayerName('guest')}`} />
      <div className="g-center">
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {['Batu', 'Gunting', 'Kertas'].map((opt) => (
            <button key={opt} type="button" className={`btn ${gs.picks[activeRole] === opt ? 'btn-primary' : 'btn-outline'}`} disabled={!!gs.picks[activeRole] || !!gs.winner} onClick={() => pick(opt)}>
              <RpsIcon type={opt} size={20} />
              <span>{opt}</span>
            </button>
          ))}
        </div>
        {both ? (
          <div className="parlor-card">
            <p><strong>{getPlayerName('host')}:</strong> {gs.picks.host} vs <strong>{getPlayerName('guest')}:</strong> {gs.picks.guest}</p>
            {!gs.winner && <button type="button" className="btn btn-secondary" onClick={() => commit({ ...gs, picks: { host: null, guest: null }, round: gs.round + 1, turn: 'host' })}>Ronde Berikutnya</button>}
          </div>
        ) : <p className="muted-note">{gs.picks[activeRole] ? 'Kamu sudah memilih. Menunggu pasangan...' : 'Pilih Batu, Gunting, atau Kertas.'}</p>}
      </div>
    </>
  );
}

// 20. MORRA / TEBAK JUMLAH JARI
export const initFingerGuess = () => ({ picks: { host: null, guest: null }, turn: 'host', winner: null });
export function FingerGuessGame() {
  const { gs, activeRole, isLocal, getPlayerName, commit, awardPoint } = useGameBridge(initFingerGuess);
  const [f, setF] = useState(2);
  const [t, setT] = useState(5);
  const both = gs.picks.host && gs.picks.guest;
  const lock = () => {
    const next = JSON.parse(JSON.stringify(gs));
    next.picks[activeRole] = { f: Number(f), t: Number(t) };
    if (isLocal && !next.picks.guest) next.turn = 'guest';
    else if (next.picks.host && next.picks.guest) {
      const sum = next.picks.host.f + next.picks.guest.f;
      const hOk = next.picks.host.t === sum, gOk = next.picks.guest.t === sum;
      next.winner = (hOk && !gOk) ? 'host' : (gOk && !hOk) ? 'guest' : 'draw';
      if (next.winner !== 'draw') awardPoint(next.winner, 1);
    }
    commit(next);
  };
  return (
    <>
      <GameHeader gs={gs} isMyTurn={true} getPlayerName={getPlayerName} customStatus="Simultan" />
      <div className="g-center">
        {!gs.picks[activeRole] ? (
          <div className="parlor-card" style={{ maxWidth: 420, width: '100%' }}>
            <div className="form-group"><label htmlFor="fg-f" className="form-label">Jari yang kamu keluarkan (0-5)</label><input type="number" id="fg-f" className="form-input" min={0} max={5} value={f} onChange={(e) => setF(e.target.value)} /></div>
            <div className="form-group"><label htmlFor="fg-t" className="form-label">Tebakan total jari (0-10)</label><input type="number" id="fg-t" className="form-input" min={0} max={10} value={t} onChange={(e) => setT(e.target.value)} /></div>
            <button type="button" className="btn btn-primary btn-full" onClick={lock}>Kunci Pilihan</button>
          </div>
        ) : <p className="muted-note">Pilihan {getPlayerName(activeRole)} sudah dikunci.</p>}
        {both && (
          <div className="parlor-card">
            <p>{getPlayerName('host')}: {gs.picks.host.f} jari (tebak {gs.picks.host.t})</p>
            <p>{getPlayerName('guest')}: {gs.picks.guest.f} jari (tebak {gs.picks.guest.t})</p>
            <p><strong>Total sebenarnya: {gs.picks.host.f + gs.picks.guest.f}</strong></p>
          </div>
        )}
      </div>
    </>
  );
}
