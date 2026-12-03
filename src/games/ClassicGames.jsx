import React, { useState, useRef, useEffect } from 'react';
import BeIcon from '../components/BeIcon';
import ChessPiece from '../components/ChessPiece';
import { UnoCard, UnoCardBack, DiceFace, SuitCard, DominoTile, ShellIcon } from '../components/TabletopVisuals';
import { shuffle, useGameBridge, GameHeader } from './gameHelpers';

// 1. UNO KARTU (Reference-matched Tabletop Layout)
function buildUnoDeck() {
  const colors = ['red', 'blue', 'green', 'yellow'];
  const deck = [];
  colors.forEach((c) => {
    deck.push({ color: c, val: '0' });
    for (let n = 1; n <= 9; n++) deck.push({ color: c, val: String(n) }, { color: c, val: String(n) });
    ['Skip', 'Rev', '+2'].forEach((a) => deck.push({ color: c, val: a }, { color: c, val: a }));
  });
  for (let i = 0; i < 4; i++) deck.push({ color: 'wild', val: 'Wild' }, { color: 'wild', val: '+4' });
  return shuffle(deck);
}

export function initUno() {
  const deck = buildUnoDeck();
  const host = deck.splice(0, 7);
  const guest = deck.splice(0, 7);
  let first = deck.pop();
  while (first.color === 'wild') {
    deck.unshift(first);
    first = deck.pop();
  }
  return {
    deck, discard: [first], activeColor: first.color,
    hands: { host, guest }, unoCalled: { host: false, guest: false },
    turn: 'host', winner: null, pendingWild: false,
    note: 'Cocokkan warna atau angka. Tekan UNO saat tersisa 1-2 kartu!'
  };
}

export function UnoGame() {
  const { gs, activeRole, isMyTurn, getPlayerName, commit, awardPoint } = useGameBridge(initUno);
  const oppR = activeRole === 'host' ? 'guest' : 'host';
  const top = gs.discard[gs.discard.length - 1];
  const myHand = gs.hands[activeRole] || [];
  const oppCount = gs.hands[oppR]?.length || 0;
  const colorNames = { red: 'Merah', blue: 'Biru', green: 'Hijau', yellow: 'Kuning', wild: 'Bebas' };
  const colorHex = { red: '#E11D48', blue: '#2563EB', green: '#16A34A', yellow: '#F59E0B' };
  const canPlay = (c) => c.color === 'wild' || c.color === gs.activeColor || c.val === top.val;

  const clone = () => JSON.parse(JSON.stringify(gs));
  const drawCards = (next, target, n) => {
    for (let i = 0; i < n; i++) {
      if (next.deck.length === 0 && next.discard.length > 1) {
        const keep = next.discard.pop();
        next.deck = shuffle(next.discard);
        next.discard = [keep];
      }
      if (next.deck.length > 0) next.hands[target].push(next.deck.pop());
    }
    next.unoCalled[target] = false;
  };

  const playCard = (idx) => {
    const next = clone();
    const card = next.hands[activeRole].splice(idx, 1)[0];
    next.discard.push(card);
    if (next.hands[activeRole].length === 1 && !next.unoCalled[activeRole]) {
      drawCards(next, activeRole, 2);
      next.note = `${getPlayerName(activeRole)} lupa tekan UNO! Penalti +2 kartu.`;
    } else {
      next.note = `${getPlayerName(activeRole)} memainkan ${card.val}.`;
    }
    if (next.hands[activeRole].length === 0) {
      next.winner = activeRole;
      awardPoint(activeRole, 1);
      commit(next);
      return;
    }
    if (card.color === 'wild') {
      next.pendingWild = card.val;
      commit(next);
      return;
    }
    next.activeColor = card.color;
    if (card.val === '+2') {
      drawCards(next, oppR, 2);
      next.note = `${getPlayerName(oppR)} terkena +2 kartu dan dilewati!`;
    } else if (card.val === 'Skip' || card.val === 'Rev') {
      next.note = `${getPlayerName(oppR)} dilewati!`;
    } else {
      next.turn = oppR;
    }
    commit(next);
  };

  return (
    <>
      <GameHeader gs={gs} isMyTurn={isMyTurn} getPlayerName={getPlayerName} />
      <div className="uno-table">
        {/* Top: Opponent fanned card backs */}
        <div className="uno-opponent-row">
          <div className="uno-fan-backs">
            {Array.from({ length: Math.min(oppCount, 7) }, (_, i) => <UnoCardBack key={i} />)}
          </div>
          <span style={{ fontSize: '0.84rem', opacity: 0.9 }}>
            <strong>{getPlayerName(oppR)}</strong> ({oppCount} kartu)
          </span>
        </div>

        {/* Center: Draw Pile + Discard Pile + Active Color Diamond */}
        <div className="uno-center-arena">
          <UnoCardBack
            label={`Ambil kartu dari dek (sisa ${gs.deck.length})`}
            disabled={!isMyTurn || !!gs.winner || !!gs.pendingWild}
            onClick={() => {
              const next = clone();
              drawCards(next, activeRole, 1);
              next.note = `${getPlayerName(activeRole)} mengambil 1 kartu.`;
              next.turn = oppR;
              commit(next);
            }}
          />
          <UnoCard color={top.color === 'wild' ? gs.activeColor : top.color} val={top.val} className="anim-pop" />
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
            <div className="uno-color-diamond" style={{ background: colorHex[gs.activeColor] || '#E11D48' }} title={`Warna aktif: ${colorNames[gs.activeColor]}`} />
            <span style={{ fontSize: '0.75rem', fontWeight: 700 }}>{colorNames[gs.activeColor]}</span>
            <button
              type="button"
              className={`btn ${gs.unoCalled[activeRole] ? 'btn-secondary' : 'btn-primary'}`}
              style={{ minHeight: 38, padding: '6px 14px', fontSize: '0.82rem' }}
              disabled={!!gs.winner || myHand.length > 2 || gs.unoCalled[activeRole]}
              onClick={() => {
                const next = clone();
                next.unoCalled[activeRole] = true;
                next.note = `${getPlayerName(activeRole)} berteriak UNO!`;
                commit(next);
              }}
            >
              {gs.unoCalled[activeRole] ? 'UNO AKTIF' : 'UNO!'}
            </button>
          </div>
        </div>

        {gs.pendingWild && isMyTurn && (
          <div className="parlor-card anim-pop" style={{ padding: 12, color: 'var(--ink)' }}>
            <p style={{ margin: '0 0 8px', fontWeight: 600 }}>Pilih Warna Aktif:</p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {['red', 'blue', 'green', 'yellow'].map((c) => (
                <button
                  key={c}
                  type="button"
                  className="btn btn-outline"
                  style={{ borderColor: colorHex[c] }}
                  onClick={() => {
                    const next = clone();
                    next.activeColor = c;
                    if (next.pendingWild === '+4') {
                      drawCards(next, oppR, 4);
                      next.note = `${getPlayerName(oppR)} terkena +4 dan dilewati!`;
                    } else next.turn = oppR;
                    next.pendingWild = false;
                    commit(next);
                  }}
                >
                  {colorNames[c]}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Bottom: Player's UNO Hand */}
        <div style={{ width: '100%', textAlign: 'center' }}>
          <p style={{ fontSize: '0.84rem', margin: '0 0 6px', opacity: 0.9 }}>
            <strong>{getPlayerName(activeRole)}</strong> ({myHand.length} kartu)
          </p>
          <div className="uno-hand-fan">
            {myHand.map((c, idx) => (
              <UnoCard
                key={idx}
                color={c.color}
                val={c.val}
                disabled={!isMyTurn || !!gs.winner || !!gs.pendingWild || !canPlay(c)}
                onClick={() => playCard(idx)}
              />
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

// 2. ULAR TANGGA (Real SVG Ladders, S-Curve Snakes & 3D Board Pawns)
export { initSnakesLadders, SnakesLaddersGame } from './SnakesLaddersBoard';

// 3. CATUR KLASIK (Staunton SVG Pieces + Coordinates)
export function initChess() {
  const b = Array.from({ length: 8 }, () => Array(8).fill(null));
  const back = ['R', 'N', 'B', 'Q', 'K', 'B', 'N', 'R'];
  for (let c = 0; c < 8; c++) {
    b[0][c] = { t: back[c], s: 'guest' };
    b[1][c] = { t: 'P', s: 'guest' };
    b[6][c] = { t: 'P', s: 'host' };
    b[7][c] = { t: back[c], s: 'host' };
  }
  return { board: b, turn: 'host', lastMove: null, captured: { host: [], guest: [] }, inCheck: false, winner: null, note: 'Host = Putih (bawah), Partner = Hitam (atas).' };
}

function getChessMoves(board, r, c) {
  const p = board[r][c];
  if (!p) return [];
  const moves = [];
  const inB = (x, y) => x >= 0 && x < 8 && y >= 0 && y < 8;
  const slide = (dirs) => dirs.forEach(([dr, dc]) => {
    let nr = r + dr, nc = c + dc;
    while (inB(nr, nc)) {
      if (!board[nr][nc]) moves.push([nr, nc]);
      else { if (board[nr][nc].s !== p.s) moves.push([nr, nc]); break; }
      nr += dr; nc += dc;
    }
  });
  if (p.t === 'P') {
    const dir = p.s === 'host' ? -1 : 1, start = p.s === 'host' ? 6 : 1;
    if (inB(r + dir, c) && !board[r + dir][c]) {
      moves.push([r + dir, c]);
      if (r === start && !board[r + 2 * dir][c]) moves.push([r + 2 * dir, c]);
    }
    [-1, 1].forEach((dc) => { if (inB(r + dir, c + dc) && board[r + dir][c + dc] && board[r + dir][c + dc].s !== p.s) moves.push([r + dir, c + dc]); });
  } else if (p.t === 'R') slide([[1,0],[-1,0],[0,1],[0,-1]]);
  else if (p.t === 'B') slide([[1,1],[1,-1],[-1,1],[-1,-1]]);
  else if (p.t === 'Q') slide([[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]);
  else if (p.t === 'N') [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]].forEach(([dr, dc]) => {
    if (inB(r + dr, c + dc) && board[r + dr][c + dc]?.s !== p.s) moves.push([r + dr, c + dc]);
  });
  else if (p.t === 'K') for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
    if ((dr || dc) && inB(r + dr, c + dc) && board[r + dr][c + dc]?.s !== p.s) moves.push([r + dr, c + dc]);
  }
  return moves;
}

function isKingInCheck(board, side) {
  let kr = -1, kc = -1;
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
    if (board[r][c]?.t === 'K' && board[r][c]?.s === side) { kr = r; kc = c; }
  }
  if (kr === -1) return false;
  const opp = side === 'host' ? 'guest' : 'host';
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
    if (board[r][c]?.s === opp) {
      const mvs = getChessMoves(board, r, c);
      if (mvs.some(([mr, mc]) => mr === kr && mc === kc)) return true;
    }
  }
  return false;
}

function getLegalChessMoves(board, r, c) {
  const p = board[r][c];
  if (!p) return [];
  return getChessMoves(board, r, c).filter(([nr, nc]) => {
    const sim = board.map((row) => row.slice());
    sim[nr][nc] = p;
    sim[r][c] = null;
    return !isKingInCheck(sim, p.s);
  });
}

function hasAnyLegalChessMove(board, side) {
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
    if (board[r][c]?.s === side && getLegalChessMoves(board, r, c).length > 0) return true;
  }
  return false;
}

export function ChessGame() {
  const { gs, isMyTurn, getPlayerName, commit, awardPoint } = useGameBridge(initChess);
  const [selected, setSelected] = useState(null);
  const legal = selected ? getLegalChessMoves(gs.board, selected[0], selected[1]) : [];
  const isLegal = (r, c) => legal.some(([mr, mc]) => mr === r && mc === c);

  const onSquare = (r, c) => {
    if (selected && isLegal(r, c)) {
      const next = JSON.parse(JSON.stringify(gs));
      const [sr, sc] = selected;
      const piece = next.board[sr][sc];
      const target = next.board[r][c];
      if (target) {
        if (!next.captured) next.captured = { host: [], guest: [] };
        next.captured[next.turn].push(target.t);
      }
      next.board[r][c] = piece;
      next.board[sr][sc] = null;
      next.lastMove = [[sr, sc], [r, c]];
      if (piece.t === 'P' && (r === 0 || r === 7)) piece.t = 'Q';
      setSelected(null);

      const opp = next.turn === 'host' ? 'guest' : 'host';
      const oppInCheck = isKingInCheck(next.board, opp);
      const oppHasMoves = hasAnyLegalChessMove(next.board, opp);
      next.inCheck = oppInCheck;

      if (!oppHasMoves) {
        if (oppInCheck) {
          next.winner = next.turn;
          next.note = `SKAKMAT! ${getPlayerName(next.turn)} menang!`;
          awardPoint(next.turn, 1);
        } else {
          next.winner = 'draw';
          next.note = 'Remis (Stalemate)! Tidak ada langkah legal tersisa.';
        }
      } else {
        next.turn = opp;
        next.note = oppInCheck ? `SKAK! Raja ${getPlayerName(opp)} dalam ancaman!` : 'Giliran berjalan.';
      }
      commit(next);
      return;
    }
    setSelected(gs.board[r][c]?.s === gs.turn ? [r, c] : null);
  };

  return (
    <>
      <GameHeader gs={gs} isMyTurn={isMyTurn} getPlayerName={getPlayerName} />
      <div className="g-center">
        {gs.captured && (gs.captured.host.length > 0 || gs.captured.guest.length > 0) && (
          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', justifyContent: 'center', fontSize: '0.82rem' }}>
            <span>Tangkapan {getPlayerName('host')}: {gs.captured.host.map((t, i) => <ChessPiece key={i} type={t} side="guest" size={18} />)}</span>
            <span>Tangkapan {getPlayerName('guest')}: {gs.captured.guest.map((t, i) => <ChessPiece key={i} type={t} side="host" size={18} />)}</span>
          </div>
        )}
        <div className="chess-board-wrap">
          {gs.board.map((row, r) => row.map((cell, c) => {
            const sel = selected && selected[0] === r && selected[1] === c;
            const leg = isLegal(r, c);
            const isLast = gs.lastMove && ((gs.lastMove[0][0] === r && gs.lastMove[0][1] === c) || (gs.lastMove[1][0] === r && gs.lastMove[1][1] === c));
            const kingThreat = gs.inCheck && cell?.t === 'K' && cell?.s === gs.turn;
            const cls = [
              'chess-sq-btn',
              (r + c) % 2 === 0 ? 'light' : 'dark',
              sel ? 'selected' : '',
              leg && !cell ? 'legal' : '',
              leg && cell ? 'legal-cap' : ''
            ].filter(Boolean).join(' ');
            return (
              <button
                key={`${r}-${c}`}
                type="button"
                className={cls}
                style={{ boxShadow: kingThreat ? 'inset 0 0 0 4px #E11D48' : isLast && !sel ? 'inset 0 0 0 3px rgba(229,169,92,0.7)' : undefined }}
                disabled={!isMyTurn || !!gs.winner}
                onClick={() => onSquare(r, c)}
                aria-label={`Petak ${'abcdefgh'[c]}${8 - r}`}
              >
                {cell && <ChessPiece type={cell.t} side={cell.s} size="82%" />}
              </button>
            );
          }))}
        </div>
      </div>
    </>
  );
}

// 4. DAM / CHECKERS (Glossy 3D Discs + Crown Kings)
export function initCheckers() {
  const b = Array.from({ length: 8 }, () => Array(8).fill(null));
  for (let r = 0; r < 3; r++) for (let c = 0; c < 8; c++) if ((r + c) % 2 === 1) b[r][c] = { s: 'guest', k: false };
  for (let r = 5; r < 8; r++) for (let c = 0; c < 8; c++) if ((r + c) % 2 === 1) b[r][c] = { s: 'host', k: false };
  return { board: b, turn: 'host', winner: null, note: 'Gerak diagonal & lompati bidak lawan.' };
}

function getCheckerMoves(b, r, c) {
  const p = b[r][c];
  if (!p) return [];
  const dirs = p.k ? [[-1,-1],[-1,1],[1,-1],[1,1]] : (p.s === 'host' ? [[-1,-1],[-1,1]] : [[1,-1],[1,1]]);
  const moves = [];
  dirs.forEach(([dr, dc]) => {
    const nr = r + dr, nc = c + dc;
    if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
      if (!b[nr][nc]) moves.push({ r: nr, c: nc, cap: null });
      else if (b[nr][nc].s !== p.s) {
        const jr = nr + dr, jc = nc + dc;
        if (jr >= 0 && jr < 8 && jc >= 0 && jc < 8 && !b[jr][jc]) moves.push({ r: jr, c: jc, cap: [nr, nc] });
      }
    }
  });
  return moves;
}

export function CheckersGame() {
  const { gs, isMyTurn, getPlayerName, commit, awardPoint } = useGameBridge(initCheckers);
  const [selected, setSelected] = useState(null);
  const legal = selected ? getCheckerMoves(gs.board, selected[0], selected[1]) : [];

  const onSquare = (r, c) => {
    const leg = legal.find((m) => m.r === r && m.c === c);
    if (selected && leg) {
      const next = JSON.parse(JSON.stringify(gs));
      const [sr, sc] = selected;
      const piece = next.board[sr][sc];
      next.board[r][c] = piece;
      next.board[sr][sc] = null;
      if (leg.cap) {
        next.board[leg.cap[0]][leg.cap[1]] = null;
        const moreJumps = getCheckerMoves(next.board, r, c).filter((m) => m.cap);
        if (moreJumps.length > 0) {
          setSelected([r, c]);
          next.note = `${getPlayerName(next.turn)} melompat lagi!`;
          commit(next);
          return;
        }
      }
      setSelected(null);
      const opp = next.turn === 'host' ? 'guest' : 'host';
      const oppHasPiece = next.board.flat().some((x) => x && x.s === opp);
      const oppHasMove = next.board.some((row, rr) => row.some((x, cc) => x && x.s === opp && getCheckerMoves(next.board, rr, cc).length > 0));
      if (!oppHasPiece || !oppHasMove) { next.winner = next.turn; awardPoint(next.turn, 1); }
      else next.turn = opp;
      commit(next);
      return;
    }
    setSelected(gs.board[r][c]?.s === gs.turn ? [r, c] : null);
  };

  return (
    <>
      <GameHeader gs={gs} isMyTurn={isMyTurn} getPlayerName={getPlayerName} />
      <div className="g-center">
        <div className="chess-board-wrap">
          {gs.board.map((row, r) => row.map((cell, c) => {
            const sel = selected && selected[0] === r && selected[1] === c;
            const leg = legal.find((m) => m.r === r && m.c === c);
            return (
              <button key={`${r}-${c}`} type="button" className={`chess-sq-btn ${(r + c) % 2 === 0 ? 'light' : 'dark'} ${sel ? 'selected' : ''} ${leg ? 'legal' : ''}`} disabled={!isMyTurn || !!gs.winner} onClick={() => onSquare(r, c)}>
                {cell && (
                  <span className="anim-pop" style={{ width: '74%', height: '74%', borderRadius: '50%', background: cell.s === 'host' ? 'radial-gradient(circle at 35% 35%, #FB7185, #9F1239)' : 'radial-gradient(circle at 35% 35%, #FDE68A, #B45309)', border: '2px solid rgba(255,255,255,0.6)', boxShadow: '0 3px 6px rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}>
                    {cell.k && <BeIcon name="crown" size={14} />}
                  </span>
                )}
              </button>
            );
          }))}
        </div>
      </div>
    </>
  );
}

// 5. LUDO BERDUA (15x15 Ludo King Board)
export { initLudo, LudoGame } from './LudoBoard';

// 6. CONGKLAK / MANCALA
export function initMancala() {
  return { pits: [4,4,4,4,4,4, 0, 4,4,4,4,4,4, 0], turn: 'host', winner: null, note: 'Pilih lubang di sisimu untuk menyebar biji.' };
}
export function MancalaGame() {
  const { gs, isMyTurn, getPlayerName, commit, awardPoint } = useGameBridge(initMancala);
  const myR = gs.turn;
  const canClick = (i) => isMyTurn && !gs.winner && gs.pits[i] > 0 && ((myR === 'host' && i <= 5) || (myR === 'guest' && i >= 7 && i <= 12));
  const sow = (startIdx) => {
    const next = JSON.parse(JSON.stringify(gs));
    let idx = startIdx, seeds = next.pits[idx];
    next.pits[idx] = 0;
    const oppStore = myR === 'host' ? 13 : 6, myStore = myR === 'host' ? 6 : 13;
    while (seeds > 0) {
      idx = (idx + 1) % 14;
      if (idx === oppStore) continue;
      next.pits[idx]++; seeds--;
    }
    const isMine = myR === 'host' ? (idx >= 0 && idx <= 5) : (idx >= 7 && idx <= 12);
    if (isMine && next.pits[idx] === 1 && next.pits[12 - idx] > 0) {
      next.pits[myStore] += next.pits[12 - idx] + 1; next.pits[12 - idx] = 0; next.pits[idx] = 0;
    }
    if (next.pits.slice(0, 6).every((v) => v === 0) || next.pits.slice(7, 13).every((v) => v === 0)) {
      for (let i = 0; i < 6; i++) { next.pits[6] += next.pits[i]; next.pits[i] = 0; }
      for (let i = 7; i < 13; i++) { next.pits[13] += next.pits[i]; next.pits[i] = 0; }
      next.winner = next.pits[6] > next.pits[13] ? 'host' : next.pits[13] > next.pits[6] ? 'guest' : 'draw';
      if (next.winner !== 'draw') awardPoint(next.winner, 1);
    } else if (idx !== myStore) next.turn = myR === 'host' ? 'guest' : 'host';
    commit(next);
  };
  const renderShellCluster = (count, size = 12, maxShown = 9) => {
    const shown = Math.min(count, maxShown);
    return (
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 2, justifyContent: 'center', alignItems: 'center', padding: 2 }} title={`${count} kerang`}>
        {Array.from({ length: shown }, (_, idx) => (
          <ShellIcon key={idx} size={size} color={idx % 2 === 0 ? '#FAF5F7' : '#FDE68A'} />
        ))}
        {count > maxShown && <span style={{ fontSize: '0.68rem', fontWeight: 700, opacity: 0.85 }}>+{count - maxShown}</span>}
      </div>
    );
  };

  return (
    <>
      <GameHeader gs={gs} isMyTurn={isMyTurn} getPlayerName={getPlayerName} />
      <div className="g-center" style={{ overflowX: 'auto', maxWidth: '100%' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '76px repeat(6,minmax(48px,64px)) 76px', gap: 8, alignItems: 'center', padding: 14, background: 'var(--surface-subtle)', borderRadius: 18, border: '2px solid var(--border)' }}>
          <div style={{ gridRow: '1/3', minHeight: 118, textAlign: 'center', padding: '10px 6px', background: 'var(--surface)', border: '2px solid var(--secondary)', borderRadius: 14, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ fontSize: '0.72rem', fontWeight: 700 }}>{getPlayerName('guest')}</div>
            {renderShellCluster(gs.pits[13], 11, 12)}
            <span style={{ fontSize: '0.72rem', opacity: 0.75 }}>{gs.pits[13]} kerang</span>
          </div>
          {[12,11,10,9,8,7].map((i) => (
            <button key={i} type="button" className="g-cell-btn" style={{ borderRadius: '50%', minHeight: 56, padding: 4 }} disabled={!canClick(i)} onClick={() => sow(i)} aria-label={`Lubang ${i + 1}: ${gs.pits[i]} kerang`}>
              {renderShellCluster(gs.pits[i], 11, 8)}
            </button>
          ))}
          <div style={{ gridRow: '1/3', gridColumn: 8, minHeight: 118, textAlign: 'center', padding: '10px 6px', background: 'var(--surface)', border: '2px solid var(--primary)', borderRadius: 14, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ fontSize: '0.72rem', fontWeight: 700 }}>{getPlayerName('host')}</div>
            {renderShellCluster(gs.pits[6], 11, 12)}
            <span style={{ fontSize: '0.72rem', opacity: 0.75 }}>{gs.pits[6]} kerang</span>
          </div>
          {[0,1,2,3,4,5].map((i) => (
            <button key={i} type="button" className="g-cell-btn" style={{ borderRadius: '50%', minHeight: 56, padding: 4 }} disabled={!canClick(i)} onClick={() => sow(i)} aria-label={`Lubang ${i + 1}: ${gs.pits[i]} kerang`}>
              {renderShellCluster(gs.pits[i], 11, 8)}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}

// 7. DOMINO GAPLE (Real Pip Domino Tiles)
export function initDomino() {
  const tiles = [];
  for (let i = 0; i <= 6; i++) for (let j = i; j <= 6; j++) tiles.push([i, j]);
  const deck = shuffle(tiles);
  return { hands: { host: deck.splice(0, 7), guest: deck.splice(0, 7) }, boneyard: deck, chain: [], passes: 0, turn: 'host', winner: null };
}
export function DominoGame() {
  const { gs, activeRole, isMyTurn, getPlayerName, commit, awardPoint } = useGameBridge(initDomino);
  const [dragState, setDragState] = useState(null); // { idx, tile, x, y, overBoard }
  const [orientation, setOrientation] = useState('horizontal'); // 'horizontal' | 'vertical'
  const boardRef = useRef(null);
  const oppR = activeRole === 'host' ? 'guest' : 'host';
  const getEnds = (item) => Array.isArray(item) ? item : [item.a, item.b];
  const leftEnd = gs.chain.length ? getEnds(gs.chain[0])[0] : null;
  const rightEnd = gs.chain.length ? getEnds(gs.chain[gs.chain.length - 1])[1] : null;
  const fits = (t) => !gs.chain.length || t[0] === leftEnd || t[1] === leftEnd || t[0] === rightEnd || t[1] === rightEnd;

  const resolveSnappedPos = (chain, targetX, targetY, dir, anchorItem) => {
    const sizeOf = (d) => (d === 'vertical' ? { hw: 2.6, hh: 8.6 } : { hw: 4.6, hh: 4.8 });
    const cand = sizeOf(dir);
    const overlaps = (cx, cy) =>
      chain.some((item) => {
        const ix = item.x ?? 50, iy = item.y ?? 50;
        const idir = Array.isArray(item) ? 'horizontal' : (item.dir || 'horizontal');
        const other = sizeOf(idir);
        return Math.abs(cx - ix) < (cand.hw + other.hw - 0.1) && Math.abs(cy - iy) < (cand.hh + other.hh - 0.1);
      });

    const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
    const gap = 0.25;

    if (anchorItem) {
      const ax = anchorItem.x ?? 50, ay = anchorItem.y ?? 50;
      const adir = Array.isArray(anchorItem) ? 'horizontal' : (anchorItem.dir || 'horizontal');
      const aSz = sizeOf(adir);
      const dx = targetX - ax, dy = targetY - ay;
      const dirs = Math.abs(dx) >= Math.abs(dy)
        ? [
            { x: ax + (dx >= 0 ? 1 : -1) * (aSz.hw + cand.hw + gap), y: ay },
            { x: ax, y: ay + (dy >= 0 ? 1 : -1) * (aSz.hh + cand.hh + gap) },
            { x: ax, y: ay - (dy >= 0 ? 1 : -1) * (aSz.hh + cand.hh + gap) },
            { x: ax - (dx >= 0 ? 1 : -1) * (aSz.hw + cand.hw + gap), y: ay }
          ]
        : [
            { x: ax, y: ay + (dy >= 0 ? 1 : -1) * (aSz.hh + cand.hh + gap) },
            { x: ax + (dx >= 0 ? 1 : -1) * (aSz.hw + cand.hw + gap), y: ay },
            { x: ax - (dx >= 0 ? 1 : -1) * (aSz.hw + cand.hw + gap), y: ay },
            { x: ax, y: ay - (dy >= 0 ? 1 : -1) * (aSz.hh + cand.hh + gap) }
          ];

      for (const c of dirs) {
        const nx = clamp(c.x, cand.hw + 1.5, 98.5 - cand.hw);
        const ny = clamp(c.y, cand.hh + 1.5, 98.5 - cand.hh);
        if (!overlaps(nx, ny)) return { x: nx, y: ny };
      }
    }

    const x0 = clamp(targetX, cand.hw + 1.5, 98.5 - cand.hw);
    const y0 = clamp(targetY, cand.hh + 1.5, 98.5 - cand.hh);
    if (!overlaps(x0, y0)) return { x: x0, y: y0 };

    for (let radius = 3; radius <= 55; radius += 2.5) {
      for (let angle = 0; angle < 360; angle += 30) {
        const rad = (angle * Math.PI) / 180;
        const nx = clamp(x0 + Math.cos(rad) * radius, cand.hw + 1.5, 98.5 - cand.hw);
        const ny = clamp(y0 + Math.sin(rad) * radius, cand.hh + 1.5, 98.5 - cand.hh);
        if (!overlaps(nx, ny)) return { x: nx, y: ny };
      }
    }
    return { x: x0, y: y0 };
  };

  const playTile = (i, side = 'auto', dir = orientation, coords = null) => {
    const next = JSON.parse(JSON.stringify(gs));
    const t = next.hands[activeRole][i];
    if (!t || !fits(t)) return false;

    // Validate side if chain already exists
    if (next.chain.length > 0) {
      if (side === 'left' && t[0] !== leftEnd && t[1] !== leftEnd) {
        next.note = `Balak ${t[0]}|${t[1]} tidak cocok dengan Ujung 1 (${leftEnd}). Kartu dikembalikan ke tangan.`;
        commit(next);
        return false;
      }
      if (side === 'right' && t[0] !== rightEnd && t[1] !== rightEnd) {
        next.note = `Balak ${t[0]}|${t[1]} tidak cocok dengan Ujung 2 (${rightEnd}). Kartu dikembalikan ke tangan.`;
        commit(next);
        return false;
      }
    }

    next.hands[activeRole].splice(i, 1);

    const anchorItem = next.chain.length === 0 ? null : (side === 'left' ? next.chain[0] : next.chain[next.chain.length - 1]);
    const rawPos = coords || { x: Math.min(82, 20 + next.chain.length * 10), y: 50 };
    const pos = resolveSnappedPos(next.chain, rawPos.x, rawPos.y, dir, anchorItem);
    const makePlaced = (a, b) => ({ a, b, dir, x: pos.x, y: pos.y });
    if (!next.chain.length) {
      next.chain.push(makePlaced(t[0], t[1]));
    } else if (side === 'left') {
      const pair = t[1] === leftEnd ? t : [t[1], t[0]];
      next.chain.unshift(makePlaced(pair[0], pair[1]));
    } else if (side === 'right') {
      const pair = t[0] === rightEnd ? t : [t[1], t[0]];
      next.chain.push(makePlaced(pair[0], pair[1]));
    } else if (t[1] === leftEnd) {
      next.chain.unshift(makePlaced(t[0], t[1]));
    } else if (t[0] === leftEnd) {
      next.chain.unshift(makePlaced(t[1], t[0]));
    } else if (t[0] === rightEnd) {
      next.chain.push(makePlaced(t[0], t[1]));
    } else {
      next.chain.push(makePlaced(t[1], t[0]));
    }

    next.passes = 0;
    next.note = `${getPlayerName(activeRole)} meletakkan balak ${t[0]}|${t[1]}.`;
    if (next.hands[activeRole].length === 0) { next.winner = activeRole; awardPoint(activeRole, 1); }
    else next.turn = oppR;
    commit(next);
    return true;
  };

  useEffect(() => {
    if (!dragState) return;
    const isInsideBoard = (cx, cy) => {
      if (!boardRef.current) return false;
      const rect = boardRef.current.getBoundingClientRect();
      return cx >= rect.left && cx <= rect.right && cy >= rect.top && cy <= rect.bottom;
    };
    const onMove = (e) => {
      setDragState((prev) => prev ? { ...prev, x: e.clientX, y: e.clientY, overBoard: isInsideBoard(e.clientX, e.clientY) } : null);
    };
    const onUp = (e) => {
      if (isInsideBoard(e.clientX, e.clientY) && boardRef.current) {
        const rect = boardRef.current.getBoundingClientRect();
        const xPct = Math.max(8, Math.min(92, ((e.clientX - rect.left) / rect.width) * 100));
        const yPct = Math.max(12, Math.min(88, ((e.clientY - rect.top) / rect.height) * 100));
        let side = 'auto';
        if (gs.chain.length === 1) {
          const only = gs.chain[0];
          const ox = only.x ?? 50;
          side = xPct < ox ? 'left' : 'right';
        } else if (gs.chain.length > 1) {
          const first = gs.chain[0], last = gs.chain[gs.chain.length - 1];
          const fx = first.x ?? 30, fy = first.y ?? 50;
          const lx = last.x ?? 70, ly = last.y ?? 50;
          const dFirst = Math.hypot(xPct - fx, yPct - fy);
          const dLast = Math.hypot(xPct - lx, yPct - ly);
          // Reject drop if too far from both ends -> returns to hand
          if (Math.min(dFirst, dLast) > 36) {
            commit({ ...gs, note: 'Taruh balak lebih dekat ke salah satu ujung rantai! Kartu dikembalikan ke tangan.' });
            setDragState(null);
            return;
          }
          side = dFirst <= dLast ? 'left' : 'right';
        }
        playTile(dragState.idx, side, orientation, { x: xPct, y: yPct });
      }
      setDragState(null);
    };
    const onKey = (e) => {
      if (e.key === 'r' || e.key === 'R') {
        setOrientation((o) => (o === 'horizontal' ? 'vertical' : 'horizontal'));
      }
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      window.removeEventListener('keydown', onKey);
    };
  }, [dragState, orientation]);

  const passTurn = () => {
    const next = JSON.parse(JSON.stringify(gs));
    next.passes = (next.passes || 0) + 1;
    if (next.passes >= 2) {
      const pipSum = (h) => h.reduce((acc, [a, b]) => acc + a + b, 0);
      const hp = pipSum(next.hands.host), gp = pipSum(next.hands.guest);
      next.winner = hp < gp ? 'host' : gp < hp ? 'guest' : 'draw';
      next.note = `Kedua pemain buntu! Total titik: ${getPlayerName('host')} ${hp} vs ${getPlayerName('guest')} ${gp}.`;
      if (next.winner !== 'draw') awardPoint(next.winner, 1);
    } else {
      next.turn = oppR;
    }
    commit(next);
  };

  return (
    <>
      <GameHeader gs={gs} isMyTurn={isMyTurn} getPlayerName={getPlayerName} />
      <div className="g-center">
        {gs.chain.length > 0 && (
          <div style={{ display: 'flex', gap: 12, fontSize: '0.85rem' }}>
            <span className="room-pill">Ujung 1: <strong>{leftEnd}</strong></span>
            <span className="room-pill">Ujung 2: <strong>{rightEnd}</strong></span>
          </div>
        )}
        <div
          ref={boardRef}
          style={{
            position: 'relative',
            width: '100%',
            maxWidth: 680,
            height: 'clamp(260px, 46vh, 380px)',
            background: dragState?.overBoard ? 'rgba(229, 169, 92, 0.14)' : 'var(--surface-subtle)',
            border: `2px dashed ${dragState ? (dragState.overBoard ? 'var(--secondary)' : 'var(--primary)') : 'var(--border)'}`,
            borderRadius: 16,
            overflow: 'hidden',
            transition: 'background-color 0.15s ease, border-color 0.15s ease'
          }}
        >
          {gs.chain.length === 0 ? (
            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, textAlign: 'center' }}>
              <span className="muted-note" style={{ margin: 0 }}>
                {dragState ? 'Lepas balak di posisi mana saja!' : 'Seret balak domino ke area meja luas ini (bebas arah horizontal atau vertikal)'}
              </span>
            </div>
          ) : (
            gs.chain.map((item, idx) => {
              const [a, b] = getEnds(item);
              const dir = Array.isArray(item) ? 'horizontal' : (item.dir || 'horizontal');
              const x = item.x ?? (20 + idx * 12);
              const y = item.y ?? 50;
              return (
                <div
                  key={idx}
                  style={{
                    position: 'absolute',
                    left: `${x}%`,
                    top: `${y}%`,
                    transform: 'translate(-50%, -50%)',
                    zIndex: idx + 1
                  }}
                >
                  <DominoTile a={a} b={b} orientation={dir} />
                </div>
              );
            })
          )}
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setOrientation((o) => (o === 'horizontal' ? 'vertical' : 'horizontal'))}
          >
            <BeIcon name="reset" size={16} />
            <span>Arah: {orientation === 'horizontal' ? 'Horizontal' : 'Vertikal'}</span>
          </button>
          <button type="button" className="btn btn-outline" disabled={!isMyTurn || !!gs.winner || !gs.boneyard.length} onClick={() => {
            const next = JSON.parse(JSON.stringify(gs));
            if (next.boneyard.length) next.hands[activeRole].push(next.boneyard.pop());
            next.passes = 0;
            commit(next);
          }}>Ambil ({gs.boneyard.length})</button>
          <button type="button" className="btn btn-outline" disabled={!isMyTurn || !!gs.winner || !!gs.boneyard.length} onClick={passTurn}>Lewat</button>
        </div>
        <p className="form-label">Kartu {getPlayerName(activeRole)} (Lawan: {gs.hands[oppR].length} balak). Seret ke meja (tekan R untuk putar):</p>
        <div className="g-card-hand">
          {gs.hands[activeRole].map((t, i) => {
            const playable = isMyTurn && !gs.winner && fits(t);
            const isDragging = dragState?.idx === i;
            return (
              <DominoTile
                key={i}
                a={t[0]}
                b={t[1]}
                orientation={orientation}
                disabled={!playable}
                title={playable ? 'Seret ke area meja di atas' : 'Tidak cocok dengan ujung meja'}
                style={{ touchAction: 'none', cursor: playable ? 'grab' : 'not-allowed', opacity: isDragging ? 0.35 : undefined }}
                onPointerDown={(e) => {
                  if (!playable) return;
                  e.preventDefault();
                  setDragState({ idx: i, tile: t, x: e.clientX, y: e.clientY, overBoard: false });
                }}
                onKeyDown={(e) => {
                  if (playable && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    playTile(i);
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
          <DominoTile a={dragState.tile[0]} b={dragState.tile[1]} orientation={orientation} />
        </div>
      )}
    </>
  );
}

// 8. BLACKJACK DUEL (With Real Suit Cards)
function bjScore(hand) {
  let sum = 0, aces = 0;
  hand.forEach((c) => {
    if (c.v === 'A') { sum += 11; aces++; }
    else if (['J','Q','K'].includes(c.v)) sum += 10;
    else sum += Number(c.v);
  });
  while (sum > 21 && aces > 0) { sum -= 10; aces--; }
  return sum;
}
export function initBlackjack() {
  const suits = ['Hati', 'Sekop', 'Wajik', 'Keriting'];
  const vals = ['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
  const deck = shuffle(suits.flatMap((s) => vals.map((v) => ({ s, v }))));
  return { deck, hands: { host: [deck.pop(), deck.pop()], guest: [deck.pop(), deck.pop()] }, stand: { host: false, guest: false }, turn: 'host', winner: null };
}
export function BlackjackGame() {
  const { gs, activeRole, isMyTurn, getPlayerName, commit, awardPoint } = useGameBridge(initBlackjack);
  const oppR = activeRole === 'host' ? 'guest' : 'host';
  const revealed = !!gs.winner;
  const resolve = (next) => {
    const hs = bjScore(next.hands.host), gsV = bjScore(next.hands.guest);
    if (hs > 21 || gsV > 21 || (next.stand.host && next.stand.guest)) {
      const hOk = hs <= 21 ? hs : -1, gOk = gsV <= 21 ? gsV : -1;
      next.winner = hOk > gOk ? 'host' : gOk > hOk ? 'guest' : 'draw';
      if (next.winner !== 'draw') awardPoint(next.winner, 1);
    }
  };
  return (
    <>
      <GameHeader gs={gs} isMyTurn={isMyTurn} getPlayerName={getPlayerName} />
      <div className="g-center">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: 16, width: '100%', maxWidth: 600 }}>
          <div className="parlor-card">
            <h3 className="sub-heading">{getPlayerName(activeRole)} (Total: {bjScore(gs.hands[activeRole])})</h3>
            <div className="g-card-hand" style={{ justifyContent: 'flex-start' }}>{gs.hands[activeRole].map((c, i) => <SuitCard key={i} suit={c.s} val={c.v} />)}</div>
          </div>
          <div className="parlor-card">
            <h3 className="sub-heading">{getPlayerName(oppR)} ({revealed ? `Total: ${bjScore(gs.hands[oppR])}` : `${gs.hands[oppR].length} kartu`})</h3>
            <div className="g-card-hand" style={{ justifyContent: 'flex-start' }}>{gs.hands[oppR].map((c, i) => <SuitCard key={i} suit={c.s} val={c.v} hidden={!revealed && i > 0} />)}</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button type="button" className="btn btn-primary" disabled={!isMyTurn || !!gs.winner || gs.stand[activeRole]} onClick={() => {
            const next = JSON.parse(JSON.stringify(gs));
            next.hands[activeRole].push(next.deck.pop());
            if (bjScore(next.hands[activeRole]) > 21) next.stand[activeRole] = true;
            resolve(next);
            if (!next.winner && !next.stand[oppR]) next.turn = oppR;
            commit(next);
          }}>Hit (+1 Kartu)</button>
          <button type="button" className="btn btn-secondary" disabled={!isMyTurn || !!gs.winner || gs.stand[activeRole]} onClick={() => {
            const next = JSON.parse(JSON.stringify(gs));
            next.stand[activeRole] = true;
            resolve(next);
            if (!next.winner) next.turn = oppR;
            commit(next);
          }}>Stand</button>
        </div>
      </div>
    </>
  );
}

// 9. KARTU 31 (With Real Suit Cards)
function score31(hand) {
  const bySuit = {};
  hand.forEach((c) => {
    const v = c.v === 'A' ? 11 : ['J','Q','K'].includes(c.v) ? 10 : Number(c.v);
    bySuit[c.s] = (bySuit[c.s] || 0) + v;
  });
  return Math.max(...Object.values(bySuit));
}
export function initThirtyOne() {
  const suits = ['Hati', 'Sekop', 'Wajik', 'Keriting'];
  const vals = ['7','8','9','10','J','Q','K','A'];
  const deck = shuffle(suits.flatMap((s) => vals.map((v) => ({ s, v }))));
  return { deck, discard: [deck.pop()], hands: { host: deck.splice(0, 3), guest: deck.splice(0, 3) }, drawn: false, knockedBy: null, turn: 'host', winner: null };
}
export function ThirtyOneGame() {
  const { gs, activeRole, isMyTurn, getPlayerName, commit, awardPoint } = useGameBridge(initThirtyOne);
  const oppR = activeRole === 'host' ? 'guest' : 'host';
  const top = gs.discard[gs.discard.length - 1];
  return (
    <>
      <GameHeader gs={gs} isMyTurn={isMyTurn} getPlayerName={getPlayerName} />
      <div className="g-center">
        <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
          <button type="button" className="btn btn-outline" style={{ height: 92, minWidth: 72 }} disabled={!isMyTurn || !!gs.winner || gs.drawn} onClick={() => {
            const next = JSON.parse(JSON.stringify(gs));
            next.hands[activeRole].push(next.deck.pop());
            next.drawn = true;
            commit(next);
          }}>Dek ({gs.deck.length})</button>
          <SuitCard suit={top.s} val={top.v} disabled={!isMyTurn || !!gs.winner || gs.drawn} onClick={() => {
            const next = JSON.parse(JSON.stringify(gs));
            next.hands[activeRole].push(next.discard.pop());
            next.drawn = true;
            commit(next);
          }} />
        </div>
        <button type="button" className="btn btn-secondary" disabled={!isMyTurn || !!gs.winner || gs.drawn || !!gs.knockedBy} onClick={() => commit({ ...gs, knockedBy: activeRole, turn: oppR })}>Knock (Tutup Ronde)</button>
        <p className="form-label">Kartu {getPlayerName(activeRole)} (Skor bunga tertinggi: {score31(gs.hands[activeRole])})</p>
        <div className="g-card-hand">
          {gs.hands[activeRole].map((c, i) => (
            <SuitCard key={i} suit={c.s} val={c.v} disabled={!isMyTurn || !!gs.winner || !gs.drawn} onClick={() => {
              const next = JSON.parse(JSON.stringify(gs));
              next.discard.push(next.hands[activeRole].splice(i, 1)[0]);
              next.drawn = false;
              if (next.knockedBy === oppR || score31(next.hands[activeRole]) === 31) {
                const hs = score31(next.hands.host), gsV = score31(next.hands.guest);
                next.winner = hs > gsV ? 'host' : gsV > hs ? 'guest' : 'draw';
                if (next.winner !== 'draw') awardPoint(next.winner, 1);
              } else next.turn = oppR;
              commit(next);
            }} />
          ))}
        </div>
      </div>
    </>
  );
}

// 10. GOBBLET / TIC-TAC-TOE BERTINGKAT (Concentric Ring Pieces)
export function initGobblet() {
  return { board: Array.from({ length: 9 }, () => []), reserve: { host: [1,1,2,2,3,3], guest: [1,1,2,2,3,3] }, turn: 'host', winner: null };
}
export function GobbletGame() {
  const { gs, isMyTurn, getPlayerName, commit, awardPoint } = useGameBridge(initGobblet);
  const [selSize, setSelSize] = useState(null);
  const sizes = { 1: 'Kecil', 2: 'Sedang', 3: 'Besar' };
  const topOf = (cell) => cell.length ? cell[cell.length - 1] : null;
  const place = (i) => {
    if (!selSize) return;
    const next = JSON.parse(JSON.stringify(gs));
    const idx = next.reserve[next.turn].indexOf(selSize);
    if (idx === -1) return;
    next.reserve[next.turn].splice(idx, 1);
    next.board[i].push({ s: next.turn, sz: selSize });
    setSelSize(null);
    const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
    for (const [a,b,c] of lines) {
      const ta = topOf(next.board[a])?.s, tb = topOf(next.board[b])?.s, tc = topOf(next.board[c])?.s;
      if (ta && ta === tb && tb === tc) { next.winner = ta; awardPoint(ta, 1); break; }
    }
    if (!next.winner) next.turn = next.turn === 'host' ? 'guest' : 'host';
    commit(next);
  };
  return (
    <>
      <GameHeader gs={gs} isMyTurn={isMyTurn} getPlayerName={getPlayerName} />
      <div className="g-center">
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
          {[1,2,3].map((sz) => {
            const count = gs.reserve[gs.turn].filter((x) => x === sz).length;
            return <button key={sz} type="button" className={`btn ${selSize === sz ? 'btn-primary' : 'btn-outline'}`} disabled={!isMyTurn || !!gs.winner || count === 0} onClick={() => setSelSize(sz)}>{sizes[sz]} ({count})</button>;
          })}
        </div>
        <div className="g-board-grid" style={{ gridTemplateColumns: 'repeat(3,clamp(68px,20vw,86px))' }}>
          {gs.board.map((cell, i) => {
            const top = topOf(cell);
            const ok = selSize && (!top || selSize > top.sz);
            const px = top ? (top.sz === 1 ? 24 : top.sz === 2 ? 38 : 54) : 0;
            return (
              <button key={i} type="button" className="g-cell-btn" style={{ aspectRatio: '1', height: 'auto' }} disabled={!isMyTurn || !!gs.winner || !ok} onClick={() => place(i)}>
                {top && <span className="anim-pop" style={{ width: px, height: px, borderRadius: '50%', background: top.s === 'host' ? 'var(--primary)' : 'var(--secondary)', border: '2px solid rgba(255,255,255,0.65)', display: 'inline-block' }} />}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
}
