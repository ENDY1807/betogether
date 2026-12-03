import React, { useState, useRef, useEffect } from 'react';
import BeIcon from '../components/BeIcon';
import { useGameBridge, GameHeader } from './gameHelpers';
import { playSound } from '../utils/soundEffects';

// 51. ADU REFLEKS KILAT
export const initReactionDuel = () => ({ times: { host: null, guest: null }, turn: 'host', winner: null });
export function ReactionDuelGame() {
  const { gs, activeRole, isLocal, getPlayerName, commit, awardPoint } = useGameBridge(initReactionDuel);
  const [phase, setPhase] = useState('idle');
  const goAtRef = useRef(0);
  const timerRef = useRef(null);

  useEffect(() => () => { if (timerRef.current) clearTimeout(timerRef.current); }, []);

  const onPad = () => {
    if (gs.times[activeRole]) return;
    if (phase === 'idle' || phase === 'early') {
      setPhase('wait');
      timerRef.current = setTimeout(() => {
        goAtRef.current = performance.now();
        playSound('ping');
        setPhase('go');
      }, 1500 + Math.random() * 2500);
    } else if (phase === 'wait') {
      clearTimeout(timerRef.current);
      playSound('error');
      setPhase('early');
    } else if (phase === 'go') {
      playSound('click');
      const ms = Math.round(performance.now() - goAtRef.current);
      setPhase('idle');
      const next = JSON.parse(JSON.stringify(gs));
      next.times[activeRole] = ms;
      if (isLocal && !next.times.guest) next.turn = 'guest';
      else if (next.times.host && next.times.guest) {
        next.winner = next.times.host <= next.times.guest ? 'host' : 'guest';
        awardPoint(next.winner, 1);
      }
      commit(next);
    }
  };

  const label = gs.times[activeRole] ? `Waktumu: ${gs.times[activeRole]} ms`
    : phase === 'wait' ? 'Tunggu sinyal hijau...'
    : phase === 'go' ? 'TAP SEKARANG!'
    : phase === 'early' ? 'Terlalu cepat! Klik lagi untuk ulang.'
    : 'Tekan untuk Mulai Uji Refleks';

  return (
    <>
      <GameHeader gs={gs} isMyTurn={true} getPlayerName={getPlayerName} customStatus={gs.winner ? `Tercepat: ${getPlayerName(gs.winner)}` : 'Tunggu Hijau Lalu Tap!'} />
      <div className="g-center">
        <button type="button" className="btn btn-outline" onClick={onPad} style={{ width: '100%', maxWidth: 380, height: 180, fontSize: '1.3rem', background: phase === 'wait' ? 'var(--primary)' : phase === 'go' ? 'var(--secondary)' : undefined, color: (phase === 'wait' || phase === 'go') ? '#fff' : undefined }}>
          {label}
        </button>
        <p className="muted-note">{getPlayerName('host')}: {gs.times.host ? `${gs.times.host} ms` : '-'} | {getPlayerName('guest')}: {gs.times.guest ? `${gs.times.guest} ms` : '-'}</p>
      </div>
    </>
  );
}

// 52. MEMORY MATCH
const MEM_ICONS = ['heartPair', 'crown', 'star', 'anchor', 'shield', 'flag', 'key', 'bell'];
export const initMemoryMatch = () => ({ deck: [...MEM_ICONS, ...MEM_ICONS].sort(() => Math.random() - 0.5), matched: [], flipped: [], scores: { host: 0, guest: 0 }, turn: 'host', winner: null });
export function MemoryMatchGame() {
  const { gs, isMyTurn, getPlayerName, commit, awardPoint } = useGameBridge(initMemoryMatch);
  const flip = (i) => {
    if (gs.flipped.length >= 2) return;
    playSound('flip');
    const next = JSON.parse(JSON.stringify(gs));
    next.flipped.push(i);
    if (next.flipped.length === 2) {
      const [a, c] = next.flipped;
      if (next.deck[a] === next.deck[c]) {
        playSound('ping');
        next.matched.push(a, c);
        next.scores[next.turn]++;
        next.flipped = [];
        if (next.matched.length === 16) {
          next.winner = next.scores.host > next.scores.guest ? 'host' : next.scores.guest > next.scores.host ? 'guest' : 'draw';
          if (next.winner !== 'draw') awardPoint(next.winner, 1);
        }
        commit(next);
      } else {
        commit(next);
        setTimeout(() => {
          commit({ ...next, flipped: [], turn: next.turn === 'host' ? 'guest' : 'host' });
        }, 700);
      }
    } else commit(next);
  };
  return (
    <>
      <div className="g-header-bar"><span className={`g-status-pill ${gs.winner ? 'winner' : isMyTurn ? 'my-turn' : ''}`}>{gs.winner ? (gs.winner === 'draw' ? 'Seri!' : `Pemenang: ${getPlayerName(gs.winner)}`) : `Giliran ${getPlayerName(gs.turn)}`}</span><span>Cocok: {getPlayerName('host')} {gs.scores.host} | {getPlayerName('guest')} {gs.scores.guest}</span></div>
      <div className="g-center">
        <div className="g-board-grid" style={{ gridTemplateColumns: 'repeat(4,68px)' }}>
          {gs.deck.map((ic, i) => {
            const open = gs.matched.includes(i) || gs.flipped.includes(i);
            return <button key={i} type="button" className={`g-cell-btn ${open ? 'anim-tile-flip' : ''}`} style={{ height: 68, background: gs.matched.includes(i) ? 'rgba(46,107,78,0.2)' : 'var(--surface)' }} disabled={open || !isMyTurn || !!gs.winner} onClick={() => flip(i)}>{open ? <BeIcon name={ic} size={22} /> : '?'}</button>;
          })}
        </div>
      </div>
    </>
  );
}

// 53. MINESWEEPER DUEL
export function initMinesweeper() {
  const mines = new Set();
  while (mines.size < 8) mines.add(Math.floor(Math.random() * 49));
  return { mines: [...mines], opened: [], turn: 'host', winner: null };
}
export function MinesweeperGame() {
  const { gs, isMyTurn, getPlayerName, commit, awardPoint } = useGameBridge(initMinesweeper);
  const adj = (i) => {
    const r = Math.floor(i / 7), c = i % 7;
    let cnt = 0;
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
      const nr = r + dr, nc = c + dc;
      if (nr >= 0 && nr < 7 && nc >= 0 && nc < 7 && gs.mines.includes(nr * 7 + nc)) cnt++;
    }
    return cnt;
  };
  return (
    <>
      <GameHeader gs={gs} isMyTurn={isMyTurn} getPlayerName={getPlayerName} />
      <div className="g-center">
        <div className="g-board-grid" style={{ gridTemplateColumns: 'repeat(7,42px)', gap: 4 }}>
          {Array.from({ length: 49 }, (_, i) => {
            const isOpen = gs.opened.includes(i), showMine = !!gs.winner && gs.mines.includes(i);
            return <button key={i} type="button" className={`g-cell-btn ${isOpen || showMine ? 'anim-tile-flip' : ''}`} style={{ minWidth: 42, minHeight: 42, background: showMine ? 'var(--primary)' : isOpen ? 'var(--surface-subtle)' : 'var(--surface)', color: showMine ? '#fff' : 'inherit' }} disabled={isOpen || !isMyTurn || !!gs.winner} onClick={() => {
              const next = { ...gs, opened: [...gs.opened, i] };
              if (next.mines.includes(i)) { playSound('capture'); next.winner = next.turn === 'host' ? 'guest' : 'host'; awardPoint(next.winner, 1); }
              else if (next.opened.length >= 49 - next.mines.length) { next.winner = next.turn; awardPoint(next.winner, 1); }
              else { playSound('flip'); next.turn = next.turn === 'host' ? 'guest' : 'host'; }
              commit(next);
            }}>{showMine ? <BeIcon name="bomb" size={16} /> : isOpen ? (adj(i) || '') : ''}</button>;
          })}
        </div>
      </div>
    </>
  );
}

// 54. TEBAK ANGKA RAHASIA
export const initNumberGuess = () => ({ target: Math.floor(Math.random() * 100) + 1, history: [], turn: 'host', winner: null });
export function NumberGuessGame() {
  const { gs, isMyTurn, getPlayerName, commit, awardPoint } = useGameBridge(initNumberGuess);
  const [val, setVal] = useState('');
  return (
    <>
      <GameHeader gs={gs} isMyTurn={isMyTurn} getPlayerName={getPlayerName} customStatus={gs.winner ? `Tepat! Pemenang: ${getPlayerName(gs.winner)} (${gs.target})` : `Giliran ${getPlayerName(gs.turn)}: Tebak 1-100`} />
      <div className="g-center">
        {!gs.winner && isMyTurn && (
          <form style={{ display: 'flex', gap: 8, maxWidth: 300, width: '100%' }} onSubmit={(e) => {
            e.preventDefault();
            const n = Number(val);
            const hint = n === gs.target ? 'TEPAT!' : n < gs.target ? 'Terlalu Rendah' : 'Terlalu Tinggi';
            const next = { ...gs, history: [{ by: gs.turn, val: n, hint }, ...gs.history] };
            if (n === gs.target) { next.winner = gs.turn; awardPoint(gs.turn, 1); }
            else next.turn = gs.turn === 'host' ? 'guest' : 'host';
            setVal('');
            commit(next);
          }}>
            <input type="number" className="form-input" min={1} max={100} value={val} onChange={(e) => setVal(e.target.value)} required />
            <button type="submit" className="btn btn-primary">Tebak</button>
          </form>
        )}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, width: '100%', maxWidth: 360 }}>
          {gs.history.slice(0, 8).map((h, i) => <div key={i} className="room-pill" style={{ justifyContent: 'space-between' }}><span>{getPlayerName(h.by)}: <strong>{h.val}</strong></span><span>{h.hint}</span></div>)}
        </div>
      </div>
    </>
  );
}

// 55. HITUNG CEPAT
function genMath() {
  const a = Math.floor(Math.random() * 20) + 5, b = Math.floor(Math.random() * 15) + 2;
  const op = ['+', '-', 'x'][Math.floor(Math.random() * 3)];
  return { q: `${a} ${op} ${b} = ?`, ans: op === '+' ? a + b : op === '-' ? a - b : a * b };
}
export const initMathBlitz = () => ({ round: 1, prob: genMath(), scores: { host: 0, guest: 0 }, winner: null });
export function MathBlitzGame() {
  const { gs, activeRole, getPlayerName, commit, awardPoint } = useGameBridge(initMathBlitz);
  const [ans, setAns] = useState('');
  return (
    <>
      <div className="g-header-bar"><span className={`g-status-pill ${gs.winner ? 'winner' : 'my-turn'}`}>{gs.winner ? `Pemenang: ${getPlayerName(gs.winner)}` : `Soal ${gs.round}/5`}</span><span>{getPlayerName('host')}: {gs.scores.host} | {getPlayerName('guest')}: {gs.scores.guest}</span></div>
      <div className="g-center">
        <h2 style={{ fontFamily: 'var(--font-mono)', fontSize: '2.2rem' }}>{gs.prob.q}</h2>
        {!gs.winner && (
          <form style={{ display: 'flex', gap: 8, maxWidth: 300, width: '100%' }} onSubmit={(e) => {
            e.preventDefault();
            if (Number(ans) === gs.prob.ans) {
              const next = JSON.parse(JSON.stringify(gs));
              next.scores[activeRole]++;
              awardPoint(activeRole, 1);
              if (next.round >= 5) next.winner = next.scores.host >= next.scores.guest ? 'host' : 'guest';
              else { next.round++; next.prob = genMath(); }
              setAns('');
              commit(next);
            }
          }}>
            <input type="number" className="form-input" value={ans} onChange={(e) => setAns(e.target.value)} required />
            <button type="submit" className="btn btn-primary">Jawab</button>
          </form>
        )}
      </div>
    </>
  );
}

// 56. BALAPAN MENGETIK
const TYPE_SENTENCES = [
  'Malam ini bintang bersinar terang menemani kita berdua.',
  'Secangkir kopi hangat dan obrolan ringan selalu terasa istimewa.',
  'Jarak hanyalah angka ketika dua hati tetap berjalan searah.'
];
export const initTypingRace = () => ({ text: TYPE_SENTENCES[Math.floor(Math.random() * TYPE_SENTENCES.length)], prog: { host: 0, guest: 0 }, winner: null });
export function TypingRaceGame() {
  const { gs, activeRole, getPlayerName, commit, awardPoint } = useGameBridge(initTypingRace);
  const [typed, setTyped] = useState('');
  useEffect(() => {
    if (gs.prog[activeRole] === 0 && !gs.winner) setTyped('');
  }, [gs.text, gs.winner]);
  return (
    <>
      <GameHeader gs={gs} isMyTurn={true} getPlayerName={getPlayerName} customStatus={gs.winner ? `Tercepat: ${getPlayerName(gs.winner)}` : 'Ketik Persis Kalimat di Bawah'} />
      <div className="g-center">
        <p className="parlor-card" style={{ maxWidth: 560, width: '100%', fontSize: '1.1rem', fontWeight: 600 }}>{gs.text}</p>
        <p>{getPlayerName('host')}: <strong>{gs.prog.host}%</strong> | {getPlayerName('guest')}: <strong>{gs.prog.guest}%</strong></p>
        {!gs.winner && (
          <input type="text" className="form-input" style={{ maxWidth: 560 }} placeholder="Mulai ketik di sini..." value={typed} onChange={(e) => {
            const val = e.target.value;
            setTyped(val);
            let m = 0;
            for (let i = 0; i < val.length; i++) if (val[i] === gs.text[i]) m++; else break;
            const next = JSON.parse(JSON.stringify(gs));
            next.prog[activeRole] = Math.round((m / gs.text.length) * 100);
            if (val === gs.text) { next.winner = activeRole; awardPoint(activeRole, 1); }
            commit(next);
          }} />
        )}
      </div>
    </>
  );
}

// 57. BLIND TIMER 10S
export const initBlindTimer = () => ({ times: { host: null, guest: null }, turn: 'host', winner: null });
export function BlindTimerGame() {
  const { gs, activeRole, isLocal, getPlayerName, commit, awardPoint } = useGameBridge(initBlindTimer);
  const [running, setRunning] = useState(false);
  const [disp, setDisp] = useState('0.00s');
  const startRef = useRef(0);
  const ivRef = useRef(null);

  useEffect(() => () => { if (ivRef.current) clearInterval(ivRef.current); }, []);

  const toggle = () => {
    if (!running) {
      setRunning(true);
      startRef.current = performance.now();
      ivRef.current = setInterval(() => {
        const sec = (performance.now() - startRef.current) / 1000;
        setDisp(sec < 2 ? `${sec.toFixed(2)}s` : '??.??s');
      }, 50);
    } else {
      clearInterval(ivRef.current);
      setRunning(false);
      const sec = (performance.now() - startRef.current) / 1000;
      setDisp(`${sec.toFixed(2)}s`);
      const next = JSON.parse(JSON.stringify(gs));
      next.times[activeRole] = sec;
      if (isLocal && next.times.guest === null) next.turn = 'guest';
      else if (next.times.host !== null && next.times.guest !== null) {
        next.winner = Math.abs(next.times.host - 10) <= Math.abs(next.times.guest - 10) ? 'host' : 'guest';
        awardPoint(next.winner, 1);
      }
      commit(next);
    }
  };
  return (
    <>
      <GameHeader gs={gs} isMyTurn={true} getPlayerName={getPlayerName} customStatus={gs.winner ? `Paling Akurat: ${getPlayerName(gs.winner)}` : 'Hentikan Tepat di 10.00 Detik'} />
      <div className="g-center">
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '2.4rem', fontWeight: 700 }}>{gs.times[activeRole] !== null ? `${gs.times[activeRole].toFixed(2)}s` : disp}</div>
        {gs.times[activeRole] === null && <button type="button" className={`btn ${running ? 'btn-secondary' : 'btn-primary'}`} onClick={toggle}>{running ? 'STOP di 10.00s!' : 'Mulai Timer'}</button>}
        <p className="muted-note">{getPlayerName('host')}: {gs.times.host !== null ? `${gs.times.host.toFixed(2)}s` : '-'} | {getPlayerName('guest')}: {gs.times.guest !== null ? `${gs.times.guest.toFixed(2)}s` : '-'}</p>
      </div>
    </>
  );
}

// 58. SIMON SAYS
export const initSimonSays = () => ({ seq: [Math.floor(Math.random() * 4)], inputIdx: 0, turn: 'host', winner: null });
export function SimonSaysGame() {
  const { gs, isMyTurn, getPlayerName, commit, awardPoint } = useGameBridge(initSimonSays);
  const [lit, setLit] = useState(null);
  const colors = ['#B83B4B', '#2E6B4E', '#2463EB', '#D9822B'];
  const names = ['Merah', 'Hijau', 'Biru', 'Emas'];
  const playSeq = () => {
    gs.seq.forEach((pad, step) => {
      setTimeout(() => {
        playSound('tick');
        setLit(pad);
        setTimeout(() => setLit(null), 350);
      }, step * 550);
    });
  };
  return (
    <>
      <GameHeader gs={gs} isMyTurn={isMyTurn} getPlayerName={getPlayerName} customStatus={gs.winner ? `Pemenang: ${getPlayerName(gs.winner)}` : `Giliran ${getPlayerName(gs.turn)} (Panjang Pola: ${gs.seq.length})`} />
      <div className="g-center">
        <button type="button" className="btn btn-outline" onClick={playSeq}>Putar Pola</button>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, padding: 14, borderRadius: '50%', background: '#18141E', border: '4px solid var(--border)', boxShadow: 'var(--shadow-elevated)' }}>
          {colors.map((c, i) => {
            const radii = ['90px 10px 10px 10px', '10px 90px 10px 10px', '10px 10px 10px 90px', '10px 10px 90px 10px'];
            return (
              <button key={i} type="button" className="btn" disabled={!isMyTurn || !!gs.winner} aria-label={names[i]} style={{ width: 'clamp(96px,26vw,124px)', height: 'clamp(96px,26vw,124px)', borderRadius: radii[i], background: c, color: '#fff', filter: lit === i ? 'brightness(1.4)' : 'brightness(0.9)', transform: lit === i ? 'scale(1.05)' : undefined }} onClick={() => {
                const next = JSON.parse(JSON.stringify(gs));
                if (i !== next.seq[next.inputIdx]) {
                  playSound('error');
                  next.winner = next.turn === 'host' ? 'guest' : 'host';
                  awardPoint(next.winner, 1);
                } else {
                  playSound('ping');
                  next.inputIdx++;
                  if (next.inputIdx >= next.seq.length) {
                    next.inputIdx = 0;
                    next.seq.push(Math.floor(Math.random() * 4));
                    next.turn = next.turn === 'host' ? 'guest' : 'host';
                  }
                }
                commit(next);
              }}>{names[i]}</button>
            );
          })}
        </div>
      </div>
    </>
  );
}

// 59. WHACK A TARGET
export const initWhackTarget = () => ({ scores: { host: null, guest: null }, turn: 'host', winner: null });
export function WhackTargetGame() {
  const { gs, activeRole, isLocal, getPlayerName, commit, awardPoint } = useGameBridge(initWhackTarget);
  const [running, setRunning] = useState(false);
  const [activeCell, setActiveCell] = useState(4);
  const [hits, setHits] = useState(0);
  const hitsRef = useRef(0);
  const gsRef = useRef(gs);
  const timerRef = useRef(null);

  useEffect(() => { gsRef.current = gs; }, [gs]);
  useEffect(() => () => { if (timerRef.current) clearTimeout(timerRef.current); }, []);

  const start = () => {
    setRunning(true);
    hitsRef.current = 0;
    setHits(0);
    timerRef.current = setTimeout(() => {
      setRunning(false);
      const next = JSON.parse(JSON.stringify(gsRef.current));
      next.scores[activeRole] = hitsRef.current;
      if (isLocal && next.scores.guest === null) next.turn = 'guest';
      else if (next.scores.host !== null && next.scores.guest !== null) {
        next.winner = next.scores.host > next.scores.guest ? 'host' : next.scores.guest > next.scores.host ? 'guest' : 'draw';
        if (next.winner !== 'draw') awardPoint(next.winner, 1);
      }
      commit(next);
    }, 10000);
  };

  return (
    <>
      <div className="g-header-bar"><span className={`g-status-pill ${gs.winner ? 'winner' : 'my-turn'}`}>{gs.winner ? `Pemenang: ${getPlayerName(gs.winner)}` : 'Tap Target Selama 10 Detik'}</span><span>Skor: {hits}</span></div>
      <div className="g-center">
        <div className="g-board-grid" style={{ gridTemplateColumns: 'repeat(3,76px)' }}>
          {Array.from({ length: 9 }, (_, i) => (
            <button key={i} type="button" className="g-cell-btn" style={{ height: 76, background: running && i === activeCell ? 'var(--accent)' : 'var(--surface)' }} onClick={() => {
              if (!running || i !== activeCell) return;
              playSound('capture');
              hitsRef.current++;
              setHits(hitsRef.current);
              setActiveCell(Math.floor(Math.random() * 9));
            }}>{running && i === activeCell ? <BeIcon name="bolt" /> : ''}</button>
          ))}
        </div>
        {gs.scores[activeRole] === null && !running && <button type="button" className="btn btn-primary" onClick={start}>Mulai 10 Detik</button>}
        <p className="muted-note">{getPlayerName('host')}: {gs.scores.host ?? '-'} | {getPlayerName('guest')}: {gs.scores.guest ?? '-'}</p>
      </div>
    </>
  );
}

// 60. HIGH-LOW DICE
export const initHighLowDice = () => ({ current: 7, round: 1, scores: { host: 0, guest: 0 }, turn: 'host', winner: null, note: 'Tebak apakah dadu berikutnya lebih Tinggi atau Rendah!' });
export function HighLowDiceGame() {
  const { gs, isMyTurn, getPlayerName, commit, awardPoint } = useGameBridge(initHighLowDice);
  const guess = (pick) => {
    playSound('dice');
    const nxt = (Math.floor(Math.random() * 6) + 1) + (Math.floor(Math.random() * 6) + 1);
    const ok = (pick === 'high' && nxt > gs.current) || (pick === 'low' && nxt < gs.current);
    const next = JSON.parse(JSON.stringify(gs));
    if (ok) { playSound('ping'); next.scores[next.turn]++; awardPoint(next.turn, 1); next.note = `Dadu keluar ${nxt}. BENAR!`; }
    else { playSound('error'); next.note = `Dadu keluar ${nxt}. Meleset.`; }
    next.current = nxt;
    if (next.round >= 6) next.winner = next.scores.host > next.scores.guest ? 'host' : next.scores.guest > next.scores.host ? 'guest' : 'draw';
    else { next.round++; next.turn = next.turn === 'host' ? 'guest' : 'host'; }
    commit(next);
  };
  return (
    <>
      <div className="g-header-bar"><span className={`g-status-pill ${gs.winner ? 'winner' : isMyTurn ? 'my-turn' : ''}`}>{gs.winner ? `Pemenang: ${getPlayerName(gs.winner)}` : `Giliran ${getPlayerName(gs.turn)} (Ronde ${gs.round}/6)`}</span><span>{getPlayerName('host')}: {gs.scores.host} | {getPlayerName('guest')}: {gs.scores.guest}</span></div>
      <div className="g-center">
        <div key={`${gs.round}-${gs.current}`} className="parlor-card anim-pop" style={{ textAlign: 'center', minWidth: 180 }}><span className="muted-note">Total 2 Dadu Saat Ini</span><h2 style={{ fontFamily: 'var(--font-mono)', fontSize: '2.5rem', margin: '6px 0' }}>{gs.current}</h2></div>
        <p className="muted-note">{gs.note}</p>
        {!gs.winner && isMyTurn && (
          <div style={{ display: 'flex', gap: 12 }}>
            <button type="button" className="btn btn-primary" onClick={() => guess('high')}>Lebih Tinggi (&gt; {gs.current})</button>
            <button type="button" className="btn btn-secondary" onClick={() => guess('low')}>Lebih Rendah (&lt; {gs.current})</button>
          </div>
        )}
      </div>
    </>
  );
}
