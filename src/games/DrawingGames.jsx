import React, { useState, useRef, useEffect } from 'react';
import { useGameBridge, GameHeader } from './gameHelpers';
import { playSound } from '../utils/soundEffects';
import { DRAW_BANK } from '../data/wordCategories';
import { TopicConfigScreen } from './WordGames';

const DRAW_CATS = [
  { id: 'buah', label: 'Buah' },
  { id: 'hewan', label: 'Hewan' },
  { id: 'tumbuhan', label: 'Tumbuhan' },
  { id: 'makanan', label: 'Makanan' },
  { id: 'benda', label: 'Benda' },
  { id: 'semua', label: 'Semua Kategori' }
];
const pickDrawWord = (cat) => {
  const pool = cat === 'semua' ? Object.values(DRAW_BANK).flat() : (DRAW_BANK[cat] || Object.values(DRAW_BANK).flat());
  return pool[Math.floor(Math.random() * pool.length)];
};

const PALETTE = ['#1E1916', '#B83B4B', '#2E6B4E', '#2463EB', '#D9822B', '#7C3AED', '#FFFFFF'];
const DRAW_WORDS = ['Kucing Tidur', 'Rumah Pohon', 'Kopi Susu', 'Sepeda Ontel', 'Pelangi', 'Kue Ulang Tahun', 'Payung Hujan', 'Kapal Layar', 'Gitar Akustik', 'Gunung Berapi'];

function LiveCanvas({ width = 480, height = 300, canDraw, imgData, onSave, singleStroke = false, showClear = true, seedCurve = null, onExportRef = null }) {
  const { emitGameEvent, subscribeEvents } = useGameBridge(() => ({}));
  const canvasRef = useRef(null);
  const [color, setColor] = useState('#1E1916');
  const [size, setSize] = useState(4);
  const drawingRef = useRef(false);
  const lastRef = useRef(null);
  const usedOneRef = useRef(false);

  const drawSeg = (x1, y1, x2, y2, c, s) => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = c;
    ctx.lineWidth = s;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  };

  useEffect(() => {
    if (onExportRef) onExportRef.current = canvasRef.current;
  });

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    if (imgData) {
      const img = new Image();
      img.onload = () => ctx.drawImage(img, 0, 0);
      img.src = imgData;
    } else if (seedCurve !== null) {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, cv.width, cv.height);
      ctx.strokeStyle = '#1E1916';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(120, 140);
      ctx.bezierCurveTo(180, 40 + (seedCurve % 60), 260, 220, 320, 120);
      ctx.stroke();
    }
  }, [imgData, seedCurve]);

  useEffect(() => {
    return subscribeEvents((ev) => {
      if (ev.kind === 'draw_seg') drawSeg(ev.x1, ev.y1, ev.x2, ev.y2, ev.color, ev.size);
      if (ev.kind === 'draw_clear') {
        const cv = canvasRef.current;
        if (cv) {
          const ctx = cv.getContext('2d');
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, cv.width, cv.height);
        }
      }
    });
  }, [subscribeEvents]);

  const getPos = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvasRef.current.width,
      y: ((e.clientY - rect.top) / rect.height) * canvasRef.current.height
    };
  };

  const clearCanvas = () => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, cv.width, cv.height);
    emitGameEvent({ kind: 'draw_clear' });
    if (onSave) onSave(cv.toDataURL('image/png'));
  };

  return (
    <div className="g-center">
      {canDraw && (
        <div className="canvas-toolbar">
          {PALETTE.map((c) => (
            <button key={c} type="button" className={`swatch-btn ${color === c ? 'active' : ''}`} style={{ background: c }} aria-label={`Warna ${c}`} onClick={() => setColor(c)} />
          ))}
          <button type="button" className="btn btn-outline" onClick={() => setSize(3)}>Tipis</button>
          <button type="button" className="btn btn-outline" onClick={() => setSize(7)}>Sedang</button>
          <button type="button" className="btn btn-outline" onClick={() => setSize(14)}>Tebal</button>
          {showClear && <button type="button" className="btn btn-ghost" onClick={clearCanvas}>Bersihkan</button>}
        </div>
      )}
      <div className="canvas-wrap">
        <canvas
          ref={canvasRef}
          width={width}
          height={height}
          style={{ width: '100%', maxWidth: width, height: 'auto', display: 'block', background: '#fff' }}
          onPointerDown={(e) => {
            if (!canDraw || (singleStroke && usedOneRef.current)) return;
            drawingRef.current = true;
            lastRef.current = getPos(e);
            canvasRef.current.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (!drawingRef.current) return;
            const p = getPos(e);
            drawSeg(lastRef.current.x, lastRef.current.y, p.x, p.y, color, size);
            emitGameEvent({ kind: 'draw_seg', x1: lastRef.current.x, y1: lastRef.current.y, x2: p.x, y2: p.y, color, size });
            lastRef.current = p;
          }}
          onPointerUp={() => {
            if (!drawingRef.current) return;
            drawingRef.current = false;
            if (singleStroke) usedOneRef.current = true;
            if (onSave && canvasRef.current) onSave(canvasRef.current.toDataURL('image/png'));
          }}
        />
      </div>
    </div>
  );
}

// 21. PICTIONARY
export const initPictionary = () => ({ phase: 'config', category: null, drawer: 'host', word: 'Kucing Tidur', guesses: [], imgData: null, winner: null });
export function PictionaryGame() {
  const { gs, activeRole, isLocal, isHost, getPlayerName, commit, awardPoint } = useGameBridge(initPictionary);
  const [guess, setGuess] = useState('');
  const amDrawer = isLocal || activeRole === gs.drawer;
  if (gs.phase === 'config') {
    return (
      <TopicConfigScreen
        title="Pilih Kategori Gambar Pictionary"
        subtitle="Tentukan tema kata yang akan digambar dan ditebak."
        options={DRAW_CATS}
        onSelect={(isHost || isLocal) ? (cat) => {
          commit({ ...gs, phase: 'play', category: cat, word: pickDrawWord(cat) });
        } : null}
      />
    );
  }
  return (
    <>
      <div className="g-header-bar">
        <span className={`g-status-pill ${amDrawer ? 'my-turn' : ''}`}>{amDrawer ? `Penggambar: ${getPlayerName(gs.drawer)}` : `Tebak gambar ${getPlayerName(gs.drawer)}!`}</span>
        {amDrawer ? <strong>Kata Rahasia: {gs.word}</strong> : <span>Panjang kata: {gs.word.length} huruf</span>}
      </div>
      <div className="g-center">
        <LiveCanvas canDraw={amDrawer && !gs.winner} imgData={gs.imgData} onSave={(d) => commit({ ...gs, imgData: d })} />
        {(!amDrawer || isLocal) && !gs.winner && (
          <form style={{ display: 'flex', gap: 8, width: '100%', maxWidth: 420 }} onSubmit={(e) => {
            e.preventDefault();
            if (!guess.trim()) return;
            const next = { ...gs, guesses: [...gs.guesses, guess.trim()] };
            if (guess.trim().toLowerCase() === gs.word.toLowerCase()) {
              const gRole = gs.drawer === 'host' ? 'guest' : 'host';
              next.winner = gRole;
              awardPoint(gRole, 1);
            }
            setGuess('');
            commit(next);
          }}>
            <input type="text" className="form-input" placeholder="Ketik tebakanmu..." value={guess} onChange={(e) => setGuess(e.target.value)} />
            <button type="submit" className="btn btn-primary">Tebak</button>
          </form>
        )}
        {gs.winner && <div className="g-status-pill winner">Tebakan Benar! Kata: {gs.word}</div>}
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>{gs.guesses.slice(-6).map((g, i) => <span key={i} className="room-pill">{g}</span>)}</div>
      </div>
    </>
  );
}

// 22. MENGGAMBAR BARENG
export const initSharedCanvas = () => {
  const prompts = ['Rumah impian kita', 'Kencan di pantai', 'Kucing memakai topi', 'Pemandangan malam'];
  return { prompt: prompts[Math.floor(Math.random() * prompts.length)], imgData: null };
};
export function SharedCanvasGame() {
  const { gs, commit } = useGameBridge(initSharedCanvas);
  const cvRef = useRef(null);
  return (
    <>
      <div className="g-header-bar">
        <span className="g-status-pill my-turn">Kanvas Kolaborasi Live</span>
        <span>Ide gambar: <strong>{gs.prompt}</strong></span>
        <button type="button" className="btn btn-secondary" onClick={() => {
          if (!cvRef.current) return;
          const a = document.createElement('a');
          a.href = cvRef.current.toDataURL('image/png');
          a.download = 'BeTogether-Karya.png';
          a.click();
        }}>Unduh PNG</button>
      </div>
      <LiveCanvas width={560} height={360} canDraw={true} imgData={gs.imgData} onSave={(d) => commit({ ...gs, imgData: d })} onExportRef={cvRef} />
    </>
  );
}

// 23. EXQUISITE CORPSE
export const initExquisiteCorpse = () => ({ step: 0, parts: [null, null, null], turn: 'host' });
export function ExquisiteCorpseGame() {
  const { gs, activeRole, isLocal, getPlayerName, commit } = useGameBridge(initExquisiteCorpse);
  const cvRef = useRef(null);
  const labels = ['Bagian 1: Kepala', 'Bagian 2: Badan', 'Bagian 3: Kaki'];
  const done = gs.step >= 3;
  const canDraw = !done && (isLocal || activeRole === gs.turn);
  return (
    <>
      <div className="g-header-bar">
        <span className={`g-status-pill ${done ? 'winner' : canDraw ? 'my-turn' : ''}`}>{done ? 'Karakter Selesai!' : `${labels[gs.step]} (${getPlayerName(gs.turn)})`}</span>
      </div>
      <div className="g-center">
        {!done ? (
          <>
            <LiveCanvas key={gs.step} width={320} height={160} canDraw={canDraw} onExportRef={cvRef} />
            <button type="button" className="btn btn-primary" disabled={!canDraw} onClick={() => {
              const next = JSON.parse(JSON.stringify(gs));
              next.parts[next.step] = cvRef.current.toDataURL('image/png');
              next.step++;
              next.turn = next.turn === 'host' ? 'guest' : 'host';
              commit(next);
            }}>Simpan & Lanjut</button>
          </>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', border: '2px solid var(--border)', borderRadius: 10, overflow: 'hidden', background: '#fff' }}>
            {gs.parts.map((src, i) => <img key={i} src={src} width={320} height={160} alt={`Bagian ${i + 1}`} style={{ display: 'block', maxWidth: '100%', height: 'auto' }} />)}
          </div>
        )}
      </div>
    </>
  );
}

// 24. SKETSA KILAT 10 DETIK
export const initSpeedSketch = () => ({ phase: 'config', category: null, drawer: 'host', word: 'Semangka', locked: false, imgData: null, winner: null });
export function SpeedSketchGame() {
  const { gs, activeRole, isLocal, isHost, getPlayerName, commit, awardPoint } = useGameBridge(initSpeedSketch);
  const [sec, setSec] = useState(10);
  const [started, setStarted] = useState(false);
  const [guess, setGuess] = useState('');
  const cvRef = useRef(null);
  const amDrawer = isLocal || activeRole === gs.drawer;

  useEffect(() => {
    if (!started || gs.locked) return;
    const iv = setInterval(() => {
      setSec((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(iv);
  }, [started, gs.locked]);

  useEffect(() => {
    if (started && sec === 0 && !gs.locked) {
      commit({ ...gs, locked: true, imgData: cvRef.current?.toDataURL('image/png') || null });
    }
  }, [started, sec, gs.locked]);

  if (gs.phase === 'config') {
    return (
      <TopicConfigScreen
        title="Pilih Kategori Sketsa Kilat"
        subtitle="Tentukan tema objek yang harus digambar dalam 10 detik."
        options={DRAW_CATS}
        onSelect={(isHost || isLocal) ? (cat) => {
          commit({ ...gs, phase: 'play', category: cat, word: pickDrawWord(cat) });
        } : null}
      />
    );
  }

  return (
    <>
      <div className="g-header-bar">
        <span className={`g-status-pill ${!gs.locked ? 'my-turn' : ''}`}>{gs.locked ? 'Waktu Menggambar Habis!' : `Gambar dalam 10 detik: ${amDrawer ? gs.word : '???'}`}</span>
        <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700 }}>{gs.locked ? '00s' : `${sec}s`}</span>
      </div>
      <div className="g-center">
        <LiveCanvas width={440} height={280} canDraw={amDrawer && !gs.locked} imgData={gs.imgData} showClear={false} onExportRef={cvRef} />
        {!gs.locked && amDrawer && !started && <button type="button" className="btn btn-primary" onClick={() => setStarted(true)}>Mulai Timer 10 Detik</button>}
        {gs.locked && !gs.winner && (
          <form style={{ display: 'flex', gap: 8, width: '100%', maxWidth: 400 }} onSubmit={(e) => {
            e.preventDefault();
            if (guess.trim().toLowerCase() === gs.word.toLowerCase()) {
              const gRole = gs.drawer === 'host' ? 'guest' : 'host';
              awardPoint(gRole, 1);
              commit({ ...gs, winner: gRole });
            }
          }}>
            <input type="text" className="form-input" placeholder="Tebak sketsa..." value={guess} onChange={(e) => setGuess(e.target.value)} />
            <button type="submit" className="btn btn-secondary">Tebak</button>
          </form>
        )}
        {gs.winner && <div className="g-status-pill winner">Benar! Jawabannya {gs.word}</div>}
      </div>
    </>
  );
}

// 25. GAMBAR SATU GARIS
export const initOneLineDraw = () => ({ drawer: 'host', word: DRAW_WORDS[Math.floor(Math.random() * DRAW_WORDS.length)], imgData: null, rated: false });
export function OneLineDrawGame() {
  const { gs, activeRole, isLocal, commit, awardPoint } = useGameBridge(initOneLineDraw);
  const amDrawer = isLocal || activeRole === gs.drawer;
  return (
    <>
      <div className="g-header-bar">
        <span className="g-status-pill my-turn">Gambar Satu Garis Tanpa Mengangkat Pena</span>
        <span>Target: <strong>{gs.word}</strong></span>
      </div>
      <div className="g-center">
        <LiveCanvas width={440} height={300} canDraw={amDrawer && !gs.imgData} imgData={gs.imgData} singleStroke={true} showClear={false} onSave={(d) => commit({ ...gs, imgData: d })} />
        <button type="button" className="btn btn-secondary" disabled={gs.rated} onClick={() => { awardPoint(gs.drawer, 1); commit({ ...gs, rated: true }); }}>Beri +1 Poin Kreativitas</button>
      </div>
    </>
  );
}

// 26. BLIND DRAW
export const initBlindDraw = () => {
  const targets = ['Lingkaran besar berisi segitiga di tengahnya', 'Rumah dengan 2 jendela bulat dan cerobong asap', 'Wajah tersenyum memakai kacamata kotak'];
  return { target: targets[Math.floor(Math.random() * targets.length)], clue: '', imgData: null };
};
export function BlindDrawGame() {
  const { gs, isHost, isLocal, commit } = useGameBridge(initBlindDraw);
  const [clue, setClue] = useState(gs.clue);
  return (
    <>
      <div className="g-header-bar"><span className="g-status-pill my-turn">{isHost ? 'Host: Beri Instruksi Teks' : 'Partner: Gambar Sesuai Instruksi'}</span></div>
      <div className="g-center">
        {isHost ? (
          <>
            <p className="parlor-card" style={{ padding: 12 }}><strong>Target Rahasia:</strong> {gs.target}</p>
            <form style={{ display: 'flex', gap: 8, width: '100%', maxWidth: 460 }} onSubmit={(e) => { e.preventDefault(); commit({ ...gs, clue: clue.trim() }); }}>
              <input type="text" className="form-input" value={clue} onChange={(e) => setClue(e.target.value)} placeholder="Tulis petunjuk bentuk untuk pasangan..." />
              <button type="submit" className="btn btn-primary">Kirim</button>
            </form>
          </>
        ) : <p className="parlor-card" style={{ padding: 12 }}><strong>Instruksi Host:</strong> {gs.clue || 'Menunggu instruksi Host...'}</p>}
        <LiveCanvas width={440} height={280} canDraw={!isHost || isLocal} imgData={gs.imgData} onSave={(d) => commit({ ...gs, imgData: d })} />
      </div>
    </>
  );
}

// 27. PIXEL ART BERDUA
export const initPixelArt = () => ({ grid: Array(256).fill('#FFFFFF') });
export function PixelArtGame() {
  const { gs, commit } = useGameBridge(initPixelArt);
  const [selColor, setSelColor] = useState('#B83B4B');
  return (
    <>
      <div className="g-header-bar"><span className="g-status-pill my-turn">Pixel Art 16x16 Bersama</span></div>
      <div className="g-center">
        <div className="canvas-toolbar">
          {PALETTE.map((c) => <button key={c} type="button" className={`swatch-btn ${selColor === c ? 'active' : ''}`} style={{ background: c }} aria-label={`Warna ${c}`} onClick={() => setSelColor(c)} />)}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(16,minmax(16px,24px))', gap: 1, background: 'var(--border)', padding: 2, border: '1px solid var(--border)' }}>
          {gs.grid.map((c, i) => (
            <button key={i} type="button" aria-label={`Piksel ${i + 1}`} style={{ aspectRatio: '1', background: c, border: 'none', padding: 0, minWidth: 16, minHeight: 16 }} onClick={() => {
              const next = { ...gs, grid: gs.grid.slice() };
              next.grid[i] = selColor;
              commit(next);
            }} />
          ))}
        </div>
      </div>
    </>
  );
}

// 28. FINISH THE DOODLE
export const initFinishDoodle = () => ({ title: '', imgData: null, seed: Math.floor(Math.random() * 100) });
export function FinishDoodleGame() {
  const { gs, commit } = useGameBridge(initFinishDoodle);
  const [title, setTitle] = useState(gs.title);
  return (
    <>
      <div className="g-header-bar"><span className="g-status-pill my-turn">Lanjutkan Coretan Awal Bersama</span></div>
      <div className="g-center">
        <LiveCanvas width={440} height={280} canDraw={true} imgData={gs.imgData} seedCurve={gs.seed} showClear={false} onSave={(d) => commit({ ...gs, imgData: d })} />
        <form style={{ display: 'flex', gap: 8, width: '100%', maxWidth: 440 }} onSubmit={(e) => { e.preventDefault(); commit({ ...gs, title: title.trim() }); }}>
          <input type="text" className="form-input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Beri judul karya kalian..." />
          <button type="submit" className="btn btn-primary">Simpan Judul</button>
        </form>
        {gs.title && <p><strong>Judul Karya:</strong> {gs.title}</p>}
      </div>
    </>
  );
}

// 29. COLOR MATCH (8s Memorize -> Colored RGB Sliders -> Partner & Target % Match Reveal)
export const initColorMatch = () => ({
  target: [Math.floor(Math.random() * 220) + 20, Math.floor(Math.random() * 220) + 20, Math.floor(Math.random() * 220) + 20],
  submissions: { host: null, guest: null }, turn: 'host', winner: null
});
export function ColorMatchGame() {
  const { gs, activeRole, isLocal, getPlayerName, commit, awardPoint } = useGameBridge(initColorMatch);
  const [rgb, setRgb] = useState([128, 128, 128]);
  const [memSec, setMemSec] = useState(8);

  useEffect(() => {
    setMemSec(8);
    setRgb([128, 128, 128]);
  }, [gs.target[0], gs.target[1], gs.target[2]]);

  useEffect(() => {
    if (memSec <= 0 || gs.winner) return;
    if (memSec <= 3) playSound('tick');
    const t = setTimeout(() => setMemSec((s) => Math.max(0, s - 1)), 1000);
    return () => clearTimeout(t);
  }, [memSec, gs.winner]);

  const matchPct = (a) => {
    if (!a) return 0;
    const dist = Math.hypot(a[0] - gs.target[0], a[1] - gs.target[1], a[2] - gs.target[2]);
    return Math.max(0, Math.round((1 - dist / 441.67) * 100));
  };

  const lock = () => {
    playSound('ping');
    const next = JSON.parse(JSON.stringify(gs));
    next.submissions[activeRole] = rgb;
    if (isLocal && !next.submissions.guest) next.turn = 'guest';
    else if (next.submissions.host && next.submissions.guest) {
      const ph = matchPct(next.submissions.host);
      const pg = matchPct(next.submissions.guest);
      next.winner = ph > pg ? 'host' : pg > ph ? 'guest' : 'draw';
      if (next.winner !== 'draw') awardPoint(next.winner, 1);
    }
    commit(next);
  };

  const both = Boolean(gs.submissions.host && gs.submissions.guest);
  const memorizing = memSec > 0 && !both;

  const sliderConfigs = [
    { label: 'Merah (R)', idx: 0, grad: 'linear-gradient(90deg, #18181B, #DC2626)' },
    { label: 'Hijau (G)', idx: 1, grad: 'linear-gradient(90deg, #18181B, #16A34A)' },
    { label: 'Biru (B)', idx: 2, grad: 'linear-gradient(90deg, #18181B, #2563EB)' }
  ];

  return (
    <>
      <GameHeader
        gs={gs}
        isMyTurn={true}
        getPlayerName={getPlayerName}
        customStatus={
          both
            ? (gs.winner === 'draw' ? 'Seri!' : `Paling Cocok: ${getPlayerName(gs.winner)}`)
            : memorizing
              ? `Hafalkan Warna Target! (${memSec} detik)`
              : 'Sekarang Racik Warna dari Ingatanmu!'
        }
      />
      <div className="g-center">
        {both ? (
          <div className="anim-pop" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(140px,1fr))', gap: 16, width: '100%', maxWidth: 540, textAlign: 'center' }}>
            <div className="parlor-card" style={{ padding: 14 }}>
              <div style={{ width: 92, height: 92, margin: '0 auto 8px', borderRadius: 12, background: `rgb(${gs.target.join(',')})`, border: '2px solid var(--border)' }} />
              <strong>Warna Target</strong>
            </div>
            {['host', 'guest'].map((r) => (
              <div key={r} className="parlor-card" style={{ padding: 14, borderColor: gs.winner === r ? 'var(--secondary)' : 'var(--border)' }}>
                <div style={{ width: 92, height: 92, margin: '0 auto 8px', borderRadius: 12, background: `rgb(${gs.submissions[r].join(',')})`, border: '2px solid var(--border)' }} />
                <strong>{getPlayerName(r)}</strong>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.15rem', fontWeight: 800, color: 'var(--secondary)', marginTop: 4 }}>
                  {matchPct(gs.submissions[r])}% Cocok
                </div>
              </div>
            ))}
          </div>
        ) : (
          <>
            <div style={{ display: 'flex', gap: 24, alignItems: 'center', flexWrap: 'wrap', justifyContent: 'center' }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ width: 116, height: 116, borderRadius: 14, background: memorizing ? `rgb(${gs.target.join(',')})` : 'var(--surface-subtle)', border: '2px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.8rem', fontWeight: 800 }}>
                  {memorizing ? '' : '?'}
                </div>
                <span className="form-label">{memorizing ? `Target (${memSec}s)` : 'Target Disembunyikan'}</span>
              </div>
              {!memorizing && (
                <div style={{ textAlign: 'center' }}>
                  <div style={{ width: 116, height: 116, borderRadius: 14, background: `rgb(${rgb.join(',')})`, border: '2px solid var(--border)' }} />
                  <span className="form-label">Racikanmu</span>
                </div>
              )}
            </div>

            {!memorizing && !gs.submissions[activeRole] && (
              <div style={{ width: '100%', maxWidth: 380, display: 'flex', flexDirection: 'column', gap: 12 }}>
                {sliderConfigs.map(({ label, idx, grad }) => (
                  <div key={label} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.86rem', fontWeight: 600 }}>
                      <span>{label}</span>
                      <span style={{ fontFamily: 'var(--font-mono)' }}>{rgb[idx]}</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={255}
                      value={rgb[idx]}
                      className="rgb-slider"
                      style={{ background: grad }}
                      onChange={(e) => {
                        const c = rgb.slice();
                        c[idx] = Number(e.target.value);
                        setRgb(c);
                      }}
                    />
                  </div>
                ))}
                <button type="button" className="btn btn-primary" onClick={lock}>Kunci Warna</button>
              </div>
            )}
            {!memorizing && gs.submissions[activeRole] && (
              <p className="muted-note">Warna {getPlayerName(activeRole)} sudah dikunci. Menunggu pasangan...</p>
            )}
          </>
        )}
      </div>
    </>
  );
}

// 30. SLIDING PUZZLE 15
export function initSlidingPuzzle() {
  const b = [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,0];
  let z = 15;
  for (let k = 0; k < 40; k++) {
    const r = Math.floor(z / 4), c = z % 4, nbrs = [];
    if (r > 0) nbrs.push(z - 4); if (r < 3) nbrs.push(z + 4);
    if (c > 0) nbrs.push(z - 1); if (c < 3) nbrs.push(z + 1);
    const pick = nbrs[Math.floor(Math.random() * nbrs.length)];
    [b[z], b[pick]] = [b[pick], b[z]];
    z = pick;
  }
  return { boards: { host: b.slice(), guest: b.slice() }, moves: { host: 0, guest: 0 }, winner: null };
}
export function SlidingPuzzleGame() {
  const { gs, activeRole, getPlayerName, commit, awardPoint } = useGameBridge(initSlidingPuzzle);
  const [lastSlide, setLastSlide] = useState(null);
  const b = gs.boards[activeRole];
  const slide = (i) => {
    const z = b.indexOf(0);
    if (Math.abs(Math.floor(i / 4) - Math.floor(z / 4)) + Math.abs((i % 4) - (z % 4)) !== 1) return;
    playSound('piece');
    setLastSlide({ to: z, dx: (i % 4) - (z % 4), dy: Math.floor(i / 4) - Math.floor(z / 4), seq: gs.moves[activeRole] + 1 });
    const next = JSON.parse(JSON.stringify(gs));
    const nb = next.boards[activeRole];
    [nb[i], nb[z]] = [nb[z], nb[i]];
    next.moves[activeRole]++;
    if (nb.slice(0, 15).every((v, idx) => v === idx + 1)) { next.winner = activeRole; awardPoint(activeRole, 1); }
    commit(next);
  };
  return (
    <>
      <GameHeader gs={gs} isMyTurn={true} getPlayerName={getPlayerName} customStatus={gs.winner ? `Pemenang: ${getPlayerName(gs.winner)}` : `Langkahmu: ${gs.moves[activeRole]}`} />
      <div className="g-center">
        <div className="g-board-grid" style={{ gridTemplateColumns: 'repeat(4,64px)' }}>
          {b.map((v, i) => {
            const isMoved = lastSlide && lastSlide.to === i && lastSlide.seq === gs.moves[activeRole];
            return (
              <button
                key={isMoved ? `sp-${i}-${lastSlide.seq}` : i}
                type="button"
                className={`g-cell-btn ${isMoved ? 'anim-piece-move' : ''}`}
                style={{ '--dx': isMoved ? lastSlide.dx : 0, '--dy': isMoved ? lastSlide.dy : 0, height: 64, background: v === 0 ? 'transparent' : 'var(--surface)', borderStyle: v === 0 ? 'dashed' : 'solid' }}
                disabled={v === 0 || !!gs.winner}
                onClick={() => slide(i)}
              >
                {v || ''}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
}
