import React, { useState, useRef, useEffect } from 'react';
import BeIcon from '../components/BeIcon';
import { DiceFace } from '../components/TabletopVisuals';
import { useGameBridge, GameHeader } from './gameHelpers';
import { playSound } from '../utils/soundEffects';

function segmentsIntersect(a, b, c, d) {
  const ccw = (p1, p2, p3) => (p3.y - p1.y) * (p2.x - p1.x) > (p2.y - p1.y) * (p3.x - p1.x);
  return ccw(a, c, d) !== ccw(b, c, d) && ccw(a, b, c) !== ccw(a, b, d);
}

function pointSegDist(p, a, b) {
  const dx = b.x - a.x, dy = b.y - a.y;
  const len2 = dx * dx + dy * dy;
  if (len2 === 0) return Math.hypot(p.x - a.x, p.y - a.y);
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / len2));
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
}

function tileRowCol(n) {
  const idx = n - 1;
  const rFromBottom = Math.floor(idx / 10);
  const c = rFromBottom % 2 === 0 ? (idx % 10) : (9 - (idx % 10));
  return { r: rFromBottom, c };
}

function generateRandomBoard() {
  const used = new Set([1, 100]);
  const segments = [];
  const ladders = {};
  const snakes = {};

  const canPlace = (from, to) => {
    if (used.has(from) || used.has(to)) return false;
    const rc1 = tileRowCol(from), rc2 = tileRowCol(to);
    const rowDiff = Math.abs(rc2.r - rc1.r);
    const colDiff = Math.abs(rc2.c - rc1.c);
    // Keep ladders/snakes steep & compact so they never sprawl across the board
    if (rowDiff < 2 || rowDiff > 3 || colDiff > 2) return false;

    const a = tileCenter(from), b = tileCenter(to);
    const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    for (const seg of segments) {
      if (segmentsIntersect(a, b, seg.a, seg.b)) return false;
      if (pointSegDist(a, seg.a, seg.b) < 11 || pointSegDist(b, seg.a, seg.b) < 11 || pointSegDist(mid, seg.a, seg.b) < 11) {
        return false;
      }
    }
    return true;
  };

  const addItem = (map, from, to) => {
    map[from] = to;
    used.add(from);
    used.add(to);
    segments.push({ a: tileCenter(from), b: tileCenter(to) });
  };

  // Generate 6 clean, non-crossing ladders
  let guard = 0;
  while (Object.keys(ladders).length < 6 && guard < 1200) {
    guard++;
    const from = Math.floor(Math.random() * 68) + 3; // 3..70
    const to = from + Math.floor(Math.random() * 24) + 16;
    if (to <= 98 && from < to && canPlace(from, to)) {
      addItem(ladders, from, to);
    }
  }

  // Generate 6 clean, non-crossing snakes
  guard = 0;
  while (Object.keys(snakes).length < 6 && guard < 1200) {
    guard++;
    const from = Math.floor(Math.random() * 68) + 28; // 28..95
    const to = from - (Math.floor(Math.random() * 24) + 16);
    if (to >= 4 && from > to && canPlace(from, to)) {
      addItem(snakes, from, to);
    }
  }

  return { ladders, snakes };
}

function tileCenter(n) {
  const idx = n - 1;
  const rFromBottom = Math.floor(idx / 10);
  const r = 9 - rFromBottom;
  const c = rFromBottom % 2 === 0 ? (idx % 10) : (9 - (idx % 10));
  return { x: c * 10 + 5, y: r * 10 + 5 };
}

// Classic Board-Game Pawn SVG (matching Image 3: round head + tapered body with 3D shading)
function BoardPawn({ color, darkColor, idSuffix }) {
  return (
    <svg width="24" height="28" viewBox="0 0 24 28" style={{ filter: 'drop-shadow(0 2px 3px rgba(0,0,0,0.6))', display: 'block' }} aria-hidden="true">
      <defs>
        <radialGradient id={`pawn-grad-${idSuffix}`} cx="35%" cy="28%" r="70%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.45" />
          <stop offset="45%" stopColor={color} stopOpacity="1" />
          <stop offset="100%" stopColor={darkColor} stopOpacity="1" />
        </radialGradient>
      </defs>
      {/* Tapered Body */}
      <path
        d="M6.5 25 C6.5 17 8 12.5 12 12.5 C16 12.5 17.5 17 17.5 25 Z"
        fill={`url(#pawn-grad-${idSuffix})`}
        stroke="rgba(255,255,255,0.65)"
        strokeWidth="1.2"
      />
      {/* Round Head */}
      <circle
        cx="12"
        cy="7.5"
        r="5"
        fill={`url(#pawn-grad-${idSuffix})`}
        stroke="rgba(255,255,255,0.65)"
        strokeWidth="1.2"
      />
    </svg>
  );
}

// Real Ladder SVG with 2 parallel rails + rungs
function LadderSvg({ from, to }) {
  const a = tileCenter(from);
  const b = tileCenter(to);
  const dx = b.x - a.x, dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  const nx = (-dy / len) * 1.65;
  const ny = (dx / len) * 1.65;
  const steps = Math.max(4, Math.floor(len / 4.2));
  const rungs = [];
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const cx = a.x + dx * t, cy = a.y + dy * t;
    rungs.push({ x1: cx - nx, y1: cy - ny, x2: cx + nx, y2: cy + ny });
  }
  return (
    <g opacity="0.92">
      <line x1={a.x - nx} y1={a.y - ny} x2={b.x - nx} y2={b.y - ny} stroke="#E5A95C" strokeWidth="0.9" strokeLinecap="round" />
      <line x1={a.x + nx} y1={a.y + ny} x2={b.x + nx} y2={b.y + ny} stroke="#E5A95C" strokeWidth="0.9" strokeLinecap="round" />
      {rungs.map((r, i) => (
        <line key={i} x1={r.x1} y1={r.y1} x2={r.x2} y2={r.y2} stroke="#FDE68A" strokeWidth="0.7" strokeLinecap="round" />
      ))}
    </g>
  );
}

// Real S-Curve Snake SVG with patterned spots, head, eyes, and tongue
function SnakeSvg({ from, to, color, spotColor }) {
  const head = tileCenter(from);
  const tail = tileCenter(to);
  const dx = tail.x - head.x, dy = tail.y - head.y;
  const len = Math.hypot(dx, dy) || 1;
  const nx = (-dy / len) * 5.2;
  const ny = (dx / len) * 5.2;

  const c1x = head.x + dx * 0.33 + nx;
  const c1y = head.y + dy * 0.33 + ny;
  const c2x = head.x + dx * 0.66 - nx;
  const c2y = head.y + dy * 0.66 - ny;
  const pathD = `M ${head.x} ${head.y} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${tail.x} ${tail.y}`;

  return (
    <g opacity="0.94">
      {/* Snake outer shadow/outline */}
      <path d={pathD} fill="none" stroke="#141013" strokeWidth="2.9" strokeLinecap="round" />
      {/* Snake body */}
      <path d={pathD} fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round" />
      {/* Patterned spots along body */}
      <path d={pathD} fill="none" stroke={spotColor} strokeWidth="1.2" strokeDasharray="1.3 2.6" strokeLinecap="round" />
      {/* Forked tongue */}
      <path d={`M ${head.x} ${head.y - 1.8} L ${head.x - 0.8} ${head.y - 3.6} M ${head.x} ${head.y - 1.8} L ${head.x + 0.8} ${head.y - 3.6}`} stroke="#FB7185" strokeWidth="0.45" fill="none" />
      {/* Snake Head */}
      <ellipse cx={head.x} cy={head.y} rx="2.3" ry="2.6" fill={color} stroke="#141013" strokeWidth="0.5" />
      <circle cx={head.x - 0.85} cy={head.y - 0.7} r="0.55" fill="#FFFFFF" />
      <circle cx={head.x + 0.85} cy={head.y - 0.7} r="0.55" fill="#FFFFFF" />
      <circle cx={head.x - 0.85} cy={head.y - 0.7} r="0.28" fill="#111111" />
      <circle cx={head.x + 0.85} cy={head.y - 0.7} r="0.28" fill="#111111" />
    </g>
  );
}

export function initSnakesLadders() {
  const { ladders, snakes } = generateRandomBoard();
  return {
    pos: { host: 1, guest: 1 },
    ladders,
    snakes,
    lastRoll: null,
    turn: 'host',
    winner: null,
    note: 'Posisi ular & tangga diacak baru! Lempar dadu untuk mulai.'
  };
}

export function SnakesLaddersGame() {
  const { gs, isMyTurn, getPlayerName, commit, awardPoint } = useGameBridge(initSnakesLadders);
  const LADDERS = gs.ladders || {};
  const SNAKES = gs.snakes || {};
  const [rolling, setRolling] = useState(false);
  const [previewRoll, setPreviewRoll] = useState(1);
  const [displayPos, setDisplayPos] = useState(() => ({ host: gs.pos.host, guest: gs.pos.guest }));
  const displayPosRef = useRef(displayPos);
  const rollIvRef = useRef(null);
  const stepTimerRef = useRef(null);

  useEffect(() => { displayPosRef.current = displayPos; }, [displayPos]);

  const cells = [];
  for (let r = 9; r >= 0; r--) {
    for (let c = 0; c < 10; c++) cells.push(r % 2 === 0 ? r * 10 + c + 1 : r * 10 + (10 - c));
  }

  useEffect(() => () => {
    if (rollIvRef.current) clearInterval(rollIvRef.current);
    if (stepTimerRef.current) clearTimeout(stepTimerRef.current);
  }, []);

  // Animate pawn stepping tile-by-tile whenever gs.pos changes
  useEffect(() => {
    const animateRole = (rKey) => {
      const start = displayPosRef.current[rKey];
      const target = gs.pos[rKey];
      if (start === target) return;

      // Determine intermediate tile before snake/ladder if lastRoll applies
      const roll = gs.lastRoll || 0;
      let walkEnd = target;
      let hasJump = false;
      if (roll > 0 && start + roll !== target) {
        let raw = start + roll;
        if (raw > 100) raw = 100 - (raw - 100);
        if (LADDERS[raw] === target || SNAKES[raw] === target) {
          walkEnd = raw;
          hasJump = true;
        }
      }

      const steps = [];
      let cur = start;
      // Walk forward up to 100 (and bounce back if >100)
      if (roll > 0 && (hasJump || (target > start && target - start <= 6))) {
        let dir = 1;
        for (let s = 0; s < roll; s++) {
          if (cur === 100) dir = -1;
          cur += dir;
          steps.push(cur);
          if (cur === walkEnd && !hasJump && s === roll - 1) break;
        }
      } else {
        const stepDir = walkEnd > start ? 1 : -1;
        while (cur !== walkEnd && steps.length < 12) {
          cur += stepDir;
          steps.push(cur);
        }
        if (cur !== walkEnd) steps.push(walkEnd);
      }

      let i = 0;
      const tick = () => {
        if (i < steps.length) {
          const nextTile = steps[i++];
          playSound('piece');
          setDisplayPos((prev) => ({ ...prev, [rKey]: nextTile }));
          stepTimerRef.current = setTimeout(tick, 175);
        } else if (hasJump) {
          // Pause briefly on snake/ladder mouth, then slide to final tile
          stepTimerRef.current = setTimeout(() => {
            playSound(target > start ? 'ping' : 'error');
            setDisplayPos((prev) => ({ ...prev, [rKey]: target }));
          }, 260);
        }
      };
      tick();
    };

    if (displayPosRef.current.host !== gs.pos.host) animateRole('host');
    if (displayPosRef.current.guest !== gs.pos.guest) animateRole('guest');
  }, [gs.pos.host, gs.pos.guest, gs.lastRoll]);

  const rollDice = () => {
    if (rolling) return;
    playSound('dice');
    setRolling(true);
    let ticks = 0;
    rollIvRef.current = setInterval(() => {
      ticks++;
      setPreviewRoll(Math.floor(Math.random() * 6) + 1);
      if (ticks >= 7) {
        clearInterval(rollIvRef.current);
        setRolling(false);
        const next = JSON.parse(JSON.stringify(gs));
        const cur = next.turn;
        const roll = Math.floor(Math.random() * 6) + 1;
        next.lastRoll = roll;
        let p = next.pos[cur] + roll;
        if (p > 100) p = 100 - (p - 100);
        let msg = `${getPlayerName(cur)} melempar ${roll}, maju ke petak ${p}.`;
        if (LADDERS[p]) { p = LADDERS[p]; msg = `${getPlayerName(cur)} dapat ${roll} dan naik tangga ke petak ${p}!`; }
        else if (SNAKES[p]) { p = SNAKES[p]; msg = `${getPlayerName(cur)} dapat ${roll} lalu turun ular ke petak ${p}.`; }
        next.pos[cur] = p;
        next.note = msg;
        if (p === 100) { next.winner = cur; awardPoint(cur, 1); }
        else if (roll !== 6) next.turn = cur === 'host' ? 'guest' : 'host';
        else next.note += ' Angka 6, jalan lagi!';
        commit(next);
      }
    }, 65);
  };

  // Harmonized Velvet Astral / Romantic palette for alternating tiles (inspired by Image 2)
  const tilePalette = ['#231D2E', '#2D2030', '#252638', '#33242C'];
  const snakeStyles = [
    { color: '#E11D48', spot: '#FDA4AF' },
    { color: '#D97706', spot: '#FDE68A' },
    { color: '#9333EA', spot: '#E9D5FF' },
    { color: '#059669', spot: '#A7F3D0' }
  ];

  return (
    <>
      <GameHeader gs={gs} isMyTurn={isMyTurn} getPlayerName={getPlayerName} />
      <div className="g-center">
        <div style={{ display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap', justifyContent: 'center' }}>
          <button type="button" className={`btn btn-primary ${isMyTurn && !gs.winner ? 'turn-pulse' : ''}`} disabled={!isMyTurn || !!gs.winner || rolling} onClick={rollDice}>
            <BeIcon name="dice" /> {rolling ? 'Mengacak...' : 'Lempar Dadu'}
          </button>
          {(rolling || gs.lastRoll) && <DiceFace value={rolling ? previewRoll : gs.lastRoll} rolling={rolling} />}
          <span className="muted-note" style={{ margin: 0 }}>{getPlayerName('host')}: {gs.pos.host} | {getPlayerName('guest')}: {gs.pos.guest}</span>
        </div>

        <div style={{ position: 'relative', width: '100%', maxWidth: 460, aspectRatio: '1', borderRadius: 14, overflow: 'hidden', border: '4px solid var(--secondary)', background: '#15121C', boxShadow: 'var(--shadow-elevated)' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(10,1fr)', gridTemplateRows: 'repeat(10,1fr)', width: '100%', height: '100%' }}>
            {cells.map((n, idx) => {
              const isFinish = n === 100;
              const isLad = LADDERS[n];
              const isSnk = SNAKES[n];
              const baseBg = isFinish
                ? 'rgba(229, 169, 92, 0.28)'
                : isLad
                  ? 'rgba(229, 169, 92, 0.16)'
                  : isSnk
                    ? 'rgba(200, 45, 80, 0.2)'
                    : tilePalette[idx % tilePalette.length];
              return (
                <div
                  key={n}
                  style={{
                    border: '0.5px solid rgba(255,214,224,0.12)',
                    padding: 2,
                    fontSize: 'clamp(0.58rem,1.9vw,0.78rem)',
                    fontWeight: 700,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    background: baseBg,
                    color: isFinish ? '#FDE68A' : '#FAF5F7'
                  }}
                >
                  <span style={{ lineHeight: 1 }}>{n}</span>
                  {isFinish && (
                    <span style={{ alignSelf: 'center', color: '#E5A95C' }}>
                      <BeIcon name="crown" size={16} />
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {/* SVG Ladders & Snakes Overlay */}
          <svg viewBox="0 0 100 100" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 2 }} aria-hidden="true">
            {Object.entries(LADDERS).map(([from, to]) => (
              <LadderSvg key={`lad-${from}`} from={Number(from)} to={Number(to)} />
            ))}
            {Object.entries(SNAKES).map(([from, to], i) => {
              const st = snakeStyles[i % snakeStyles.length];
              return <SnakeSvg key={`snk-${from}`} from={Number(from)} to={Number(to)} color={st.color} spotColor={st.spot} />;
            })}
          </svg>

          {/* Animated 3D Board Pawns */}
          {['host', 'guest'].map((rKey) => {
            const c = tileCenter(displayPos[rKey]);
            const sameTile = displayPos.host === displayPos.guest;
            const offset = sameTile ? (rKey === 'host' ? -2.2 : 2.2) : 0;
            return (
              <div
                key={rKey}
                style={{
                  position: 'absolute',
                  left: `${c.x + offset}%`,
                  top: `${c.y}%`,
                  transform: 'translate(-50%, -62%)',
                  zIndex: 5,
                  transition: 'left 0.16s ease-out, top 0.16s ease-out',
                  pointerEvents: 'none'
                }}
              >
                <BoardPawn
                  color={rKey === 'host' ? '#E11D48' : '#E5A95C'}
                  darkColor={rKey === 'host' ? '#881337' : '#92400E'}
                  idSuffix={rKey}
                />
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
