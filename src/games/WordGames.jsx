import React, { useState } from 'react';
import { useGameBridge, GameHeader } from './gameHelpers';
import { playSound } from '../utils/soundEffects';
import { WHO_AM_I_BANK, TABOO_BANK, ANAGRAM_BANK, WORDLE_BANK, TRIVIA_BANK } from '../data/wordCategories';

export function TopicConfigScreen({ title, subtitle, options, onSelect, waitingText }) {
  return (
    <div className="g-center">
      <div className="parlor-card anim-pop" style={{ maxWidth: 480, width: '100%', textAlign: 'center' }}>
        <h3 className="sub-heading" style={{ marginBottom: 6 }}>{title}</h3>
        <p className="muted-note" style={{ margin: '0 0 16px' }}>{subtitle}</p>
        {onSelect ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 10 }}>
            {options.map((opt) => (
              <button
                key={opt.id}
                type="button"
                className="btn btn-outline"
                style={{ minHeight: 48 }}
                onClick={() => {
                  playSound('click');
                  onSelect(opt.id);
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>
        ) : (
          <p className="muted-note">{waitingText || 'Menunggu Host memilih kategori...'}</p>
        )}
      </div>
    </div>
  );
}

function pickFromBank(bank, cat) {
  const pool = cat === 'semua' ? Object.values(bank).flat() : (bank[cat] || Object.values(bank).flat());
  return pool[Math.floor(Math.random() * pool.length)];
}

// 31. HANGMAN
export const initHangman = () => ({ setter: 'host', word: '', hint: '', guessed: [], lives: 6, winner: null });
export function HangmanGame() {
  const { gs, activeRole, isLocal, getPlayerName, commit, awardPoint } = useGameBridge(initHangman);
  const [w, setW] = useState('');
  const [h, setH] = useState('');
  const amSetter = isLocal ? !gs.word : activeRole === gs.setter;
  const guesser = gs.setter === 'host' ? 'guest' : 'host';

  if (!gs.word) {
    return (
      <div className="g-center">
        {amSetter ? (
          <form className="parlor-card" style={{ maxWidth: 420, width: '100%' }} onSubmit={(e) => {
            e.preventDefault();
            const clean = w.trim().toUpperCase().replace(/[^A-Z]/g, '');
            if (!clean) return;
            commit({ ...gs, word: clean, hint: h.trim() || 'Tanpa petunjuk' });
          }}>
            <h3 className="sub-heading">{getPlayerName(gs.setter)}: Buat Kata Rahasia</h3>
            <div className="form-group"><label className="form-label" htmlFor="hm-w">Kata (A-Z)</label><input id="hm-w" className="form-input" value={w} onChange={(e) => setW(e.target.value)} required /></div>
            <div className="form-group"><label className="form-label" htmlFor="hm-h">Petunjuk</label><input id="hm-h" className="form-input" value={h} onChange={(e) => setH(e.target.value)} placeholder="Misal: Buah tropis" /></div>
            <button type="submit" className="btn btn-primary btn-full">Mulai Algojo</button>
          </form>
        ) : <p className="muted-note">Menunggu {getPlayerName(gs.setter)} membuat kata rahasia...</p>}
      </div>
    );
  }

  const display = gs.word.split('').map((ch) => (gs.guessed.includes(ch) || gs.winner ? ch : '_')).join(' ');
  const canGuess = !gs.winner && (isLocal || activeRole === guesser);
  return (
    <>
      <div className="g-header-bar">
        <span className={`g-status-pill ${gs.winner ? 'winner' : 'my-turn'}`}>{gs.winner ? `Pemenang: ${getPlayerName(gs.winner)}` : `Sisa Nyawa: ${gs.lives}/6`}</span>
        <span>Petunjuk: <strong>{gs.hint}</strong></span>
      </div>
      <div className="g-center">
        <svg width="140" height="140" viewBox="0 0 140 140" stroke="var(--ink)" strokeWidth="3" fill="none" strokeLinecap="round" aria-hidden="true">
          <path d="M20 130h80M45 130V20h55v16" />
          {gs.lives <= 5 && <circle cx="100" cy="48" r="12" stroke="var(--primary)" />}
          {gs.lives <= 4 && <line x1="100" y1="60" x2="100" y2="94" stroke="var(--primary)" />}
          {gs.lives <= 3 && <line x1="100" y1="68" x2="82" y2="82" stroke="var(--primary)" />}
          {gs.lives <= 2 && <line x1="100" y1="68" x2="118" y2="82" stroke="var(--primary)" />}
          {gs.lives <= 1 && <line x1="100" y1="94" x2="84" y2="116" stroke="var(--primary)" />}
          {gs.lives <= 0 && <line x1="100" y1="94" x2="116" y2="116" stroke="var(--primary)" />}
        </svg>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '2rem', letterSpacing: '0.2em', fontWeight: 700 }}>{display}</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, maxWidth: 500, justifyContent: 'center' }}>
          {'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((l) => (
            <button key={l} type="button" className="btn btn-outline" style={{ minWidth: 44, padding: 8 }} disabled={!canGuess || gs.guessed.includes(l)} onClick={() => {
              const next = { ...gs, guessed: [...gs.guessed, l] };
              if (!next.word.includes(l)) { playSound('error'); next.lives--; }
              else playSound('flip');
              if (next.word.split('').every((ch) => next.guessed.includes(ch))) { next.winner = guesser; awardPoint(guesser, 1); }
              else if (next.lives <= 0) { next.winner = next.setter; awardPoint(next.setter, 1); }
              commit(next);
            }}>{l}</button>
          ))}
        </div>
      </div>
    </>
  );
}

// 32. WORDLE 5 HURUF
const WORDLE_CATS = [
  { id: 'umum', label: 'Umum & Romantis' },
  { id: 'buah', label: 'Buah' },
  { id: 'hewan', label: 'Hewan' },
  { id: 'makanan', label: 'Makanan' }
];
export const initWordleDuel = () => ({ phase: 'config', category: null, target: 'CINTA', guesses: [], turn: 'host', winner: null });
export function WordleDuelGame() {
  const { gs, isMyTurn, isHost, isLocal, getPlayerName, commit, awardPoint } = useGameBridge(initWordleDuel);
  const [val, setVal] = useState('');
  if (gs.phase === 'config') {
    return (
      <TopicConfigScreen
        title="Pilih Tema Kata Wordle (5 Huruf)"
        subtitle="Tentukan kategori kata rahasia yang akan ditebak bersama."
        options={WORDLE_CATS}
        onSelect={(isHost || isLocal) ? (cat) => {
          const target = pickFromBank(WORDLE_BANK, cat);
          commit({ ...gs, phase: 'play', category: cat, target });
        } : null}
      />
    );
  }
  const keyStatus = {};
  gs.guesses.forEach((g) => {
    for (let i = 0; i < 5; i++) {
      const ch = g[i];
      if (!ch) continue;
      if (gs.target[i] === ch) keyStatus[ch] = 'exact';
      else if (gs.target.includes(ch) && keyStatus[ch] !== 'exact') keyStatus[ch] = 'present';
      else if (!keyStatus[ch]) keyStatus[ch] = 'absent';
    }
  });
  const submitWord = () => {
    const w = val.trim().toUpperCase().replace(/[^A-Z]/g, '');
    if (w.length !== 5) return;
    const next = { ...gs, guesses: [...gs.guesses, w] };
    if (w === next.target) { next.winner = next.turn; awardPoint(next.winner, 1); }
    else if (next.guesses.length >= 6) next.winner = 'draw';
    else next.turn = next.turn === 'host' ? 'guest' : 'host';
    setVal('');
    commit(next);
  };
  return (
    <>
      <GameHeader gs={gs} isMyTurn={isMyTurn} getPlayerName={getPlayerName} customStatus={gs.winner ? (gs.winner === 'draw' ? `Habis! Kata: ${gs.target}` : `Benar! Pemenang: ${getPlayerName(gs.winner)}`) : `Giliran ${getPlayerName(gs.turn)} (${gs.guesses.length}/6)`} />
      <div className="g-center">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {Array.from({ length: 6 }, (_, r) => {
            const g = gs.guesses[r] || '';
            const activeRow = !gs.winner && r === gs.guesses.length && isMyTurn;
            return (
              <div key={r} style={{ display: 'flex', gap: 6 }}>
                {Array.from({ length: 5 }, (_, c) => {
                  const ch = activeRow ? (val[c] || '') : (g[c] || '');
                  let bg = 'var(--surface)', fg = 'var(--ink)';
                  if (g) {
                    if (gs.target[c] === ch) { bg = '#16A34A'; fg = '#fff'; }
                    else if (gs.target.includes(ch)) { bg = 'var(--secondary)'; fg = '#141013'; }
                    else bg = 'var(--surface-subtle)';
                  }
                  return <span key={c} className={g ? 'anim-pop' : ''} style={{ width: 'clamp(42px,11vw,50px)', height: 'clamp(42px,11vw,50px)', border: `2px solid ${activeRow && ch ? 'var(--primary)' : 'var(--border)'}`, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '1.25rem', background: bg, color: fg }}>{ch}</span>;
                })}
              </div>
            );
          })}
        </div>
        {!gs.winner && isMyTurn && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'center', maxWidth: '100%' }}>
            {['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'].map((rowStr, rIdx) => (
              <div key={rIdx} style={{ display: 'flex', gap: 4, flexWrap: 'wrap', justifyContent: 'center' }}>
                {rIdx === 2 && <button type="button" className="btn btn-primary" style={{ minHeight: 40, padding: '6px 10px', fontSize: '0.78rem' }} onClick={submitWord}>ENTER</button>}
                {rowStr.split('').map((k) => {
                  const st = keyStatus[k];
                  const bg = st === 'exact' ? '#16A34A' : st === 'present' ? 'var(--secondary)' : st === 'absent' ? 'var(--surface-subtle)' : 'var(--surface)';
                  const fg = st === 'exact' ? '#fff' : st === 'present' ? '#141013' : 'var(--ink)';
                  return <button key={k} type="button" className="btn btn-outline" style={{ minWidth: 32, minHeight: 40, padding: '6px 8px', fontSize: '0.82rem', background: bg, color: fg, opacity: st === 'absent' ? 0.5 : 1 }} onClick={() => setVal((v) => v.length < 5 ? v + k : v)}>{k}</button>;
                })}
                {rIdx === 2 && <button type="button" className="btn btn-outline" style={{ minHeight: 40, padding: '6px 10px', fontSize: '0.78rem' }} onClick={() => setVal((v) => v.slice(0, -1))}>HAPUS</button>}
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

// 33. SAMBUNG KATA
export const initWordChain = () => ({ words: ['CINTA'], turn: 'host', winner: null });
export function WordChainGame() {
  const { gs, isMyTurn, getPlayerName, commit, awardPoint } = useGameBridge(initWordChain);
  const [val, setVal] = useState('');
  const [err, setErr] = useState('');
  const last = gs.words[gs.words.length - 1];
  const need = last[last.length - 1];
  return (
    <>
      <div className="g-header-bar"><span className={`g-status-pill ${isMyTurn ? 'my-turn' : ''}`}>Giliran {getPlayerName(gs.turn)}: Awalan "{need}"</span><span>Total kata: {gs.words.length}</span></div>
      <div className="g-center">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, justifyContent: 'center', maxWidth: 560 }}>{gs.words.map((w, i) => <span key={i} className="room-pill">{w}</span>)}</div>
        {err && <p style={{ color: 'var(--danger)', fontWeight: 600 }}>{err}</p>}
        {isMyTurn && (
          <form style={{ display: 'flex', gap: 8, maxWidth: 380, width: '100%' }} onSubmit={(e) => {
            e.preventDefault();
            const w = val.trim().toUpperCase().replace(/[^A-Z]/g, '');
            if (w.length < 2 || w[0] !== need) return setErr(`Kata harus berawalan ${need} (min 2 huruf).`);
            if (gs.words.includes(w)) return setErr(`Kata ${w} sudah dipakai!`);
            setErr(''); setVal('');
            awardPoint(gs.turn, 1);
            commit({ ...gs, words: [...gs.words, w], turn: gs.turn === 'host' ? 'guest' : 'host' });
          }}>
            <input type="text" className="form-input" placeholder={`Kata berawalan ${need}...`} value={val} onChange={(e) => setVal(e.target.value)} required />
            <button type="submit" className="btn btn-primary">Sambung</button>
          </form>
        )}
      </div>
    </>
  );
}

// 34. TABOO
const TABOO_CARDS = [
  { word: 'KOPI', banned: ['HITAM', 'KAFE', 'MINUM', 'PAGI'] },
  { word: 'BIOSKOP', banned: ['FILM', 'LAYAR', 'TIKET', 'POPCORN'] },
  { word: 'PANTAI', banned: ['LAUT', 'PASIR', 'OMBAK', 'LIBURAN'] },
  { word: 'HUJAN', banned: ['AIR', 'PAYUNG', 'BASAH', 'LANGIT'] }
];
// 34. TABOO
const TABOO_CATS = [
  { id: 'buah', label: 'Buah' },
  { id: 'hewan', label: 'Hewan' },
  { id: 'tumbuhan', label: 'Tumbuhan' },
  { id: 'makanan', label: 'Makanan' },
  { id: 'tokoh', label: 'Tokoh Nasional' },
  { id: 'semua', label: 'Semua Kategori' }
];
export const initTaboo = () => ({ phase: 'config', category: null, giver: 'host', card: TABOO_BANK.buah[0], clues: [], winner: null });
export function TabooGame() {
  const { gs, activeRole, isLocal, isHost, getPlayerName, commit, awardPoint } = useGameBridge(initTaboo);
  const [clue, setClue] = useState('');
  const [guess, setGuess] = useState('');
  const [err, setErr] = useState('');
  if (gs.phase === 'config') {
    return (
      <TopicConfigScreen
        title="Pilih Kategori Taboo"
        subtitle="Tentukan tema kata rahasia dan daftar kata terlarangnya."
        options={TABOO_CATS}
        onSelect={(isHost || isLocal) ? (cat) => {
          commit({ ...gs, phase: 'play', category: cat, card: pickFromBank(TABOO_BANK, cat) });
        } : null}
      />
    );
  }
  const amGiver = isLocal || activeRole === gs.giver;
  const guesser = gs.giver === 'host' ? 'guest' : 'host';
  return (
    <>
      <div className="g-header-bar"><span className={`g-status-pill ${gs.winner ? 'winner' : 'my-turn'}`}>{gs.winner ? `Berhasil! Jawabannya ${gs.card.word}` : `Pemberi Petunjuk: ${getPlayerName(gs.giver)}`}</span></div>
      <div className="g-center">
        {amGiver && (
          <div className="parlor-card" style={{ maxWidth: 420, width: '100%' }}>
            <p style={{ margin: 0 }}>Target: <strong>{gs.card.word}</strong></p>
            <p className="muted-note" style={{ margin: '4px 0 10px' }}>Kata Terlarang: {gs.card.banned.join(', ')}</p>
            <form style={{ display: 'flex', gap: 8 }} onSubmit={(e) => {
              e.preventDefault();
              const up = clue.trim().toUpperCase();
              const hit = [gs.card.word, ...gs.card.banned].find((b) => up.includes(b));
              if (hit) return setErr(`Mengandung kata terlarang: ${hit}`);
              setErr(''); setClue('');
              commit({ ...gs, clues: [...gs.clues, clue.trim()] });
            }}>
              <input type="text" className="form-input" placeholder="Tulis petunjuk aman..." value={clue} onChange={(e) => setClue(e.target.value)} />
              <button type="submit" className="btn btn-primary">Kirim</button>
            </form>
            {err && <p style={{ color: 'var(--danger)', margin: '6px 0 0' }}>{err}</p>}
          </div>
        )}
        <div style={{ width: '100%', maxWidth: 420 }}>
          <p className="form-label">Petunjuk masuk:</p>
          {gs.clues.length ? gs.clues.map((c, i) => <span key={i} className="room-pill" style={{ margin: 4 }}>{c}</span>) : <p className="muted-note">Belum ada petunjuk.</p>}
        </div>
        {(!amGiver || isLocal) && !gs.winner && (
          <form style={{ display: 'flex', gap: 8, maxWidth: 420, width: '100%' }} onSubmit={(e) => {
            e.preventDefault();
            if (guess.trim().toUpperCase() === gs.card.word) { awardPoint(guesser, 1); commit({ ...gs, winner: guesser }); }
          }}>
            <input type="text" className="form-input" placeholder="Ketik jawaban..." value={guess} onChange={(e) => setGuess(e.target.value)} />
            <button type="submit" className="btn btn-secondary">Tebak</button>
          </form>
        )}
      </div>
    </>
  );
}

// 35. 20 PERTANYAAN
export const initTwentyQuestions = () => ({ thinker: 'host', secret: '', qa: [], winner: null });
export function TwentyQuestionsGame() {
  const { gs, activeRole, isLocal, getPlayerName, commit, awardPoint } = useGameBridge(initTwentyQuestions);
  const [sec, setSec] = useState('');
  const [q, setQ] = useState('');
  const amThinker = isLocal ? !gs.secret : activeRole === gs.thinker;
  const guesser = gs.thinker === 'host' ? 'guest' : 'host';

  if (!gs.secret) {
    return (
      <div className="g-center">
        {amThinker ? (
          <form className="parlor-card" style={{ maxWidth: 420, width: '100%' }} onSubmit={(e) => { e.preventDefault(); if (sec.trim()) commit({ ...gs, secret: sec.trim() }); }}>
            <h3 className="sub-heading">{getPlayerName(gs.thinker)}: Pikirkan 1 Benda/Tokoh</h3>
            <input type="text" className="form-input" placeholder="Misal: Menara Eiffel" value={sec} onChange={(e) => setSec(e.target.value)} required />
            <button type="submit" className="btn btn-primary btn-full" style={{ marginTop: 10 }}>Kunci Rahasia</button>
          </form>
        ) : <p className="muted-note">Menunggu {getPlayerName(gs.thinker)} menentukan rahasia...</p>}
      </div>
    );
  }
  return (
    <>
      <div className="g-header-bar"><span className={`g-status-pill ${gs.winner ? 'winner' : 'my-turn'}`}>{gs.winner ? `Berhasil! Rahasia: ${gs.secret}` : `Pertanyaan: ${gs.qa.length}/20`}</span></div>
      <div className="g-center">
        <div style={{ width: '100%', maxWidth: 500, display: 'flex', flexDirection: 'column', gap: 8 }}>
          {gs.qa.map((item, idx) => (
            <div key={idx} className="parlor-card" style={{ padding: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <span>{idx + 1}. {item.q}</span>
              {item.a ? <strong>{item.a}</strong> : (amThinker || isLocal ? (
                <span style={{ display: 'flex', gap: 6 }}>
                  <button type="button" className="btn btn-secondary" onClick={() => { const n = JSON.parse(JSON.stringify(gs)); n.qa[idx].a = 'Ya'; commit(n); }}>Ya</button>
                  <button type="button" className="btn btn-outline" onClick={() => { const n = JSON.parse(JSON.stringify(gs)); n.qa[idx].a = 'Tidak'; commit(n); }}>Tidak</button>
                </span>
              ) : <span className="muted-note">Menunggu...</span>)}
            </div>
          ))}
        </div>
        {(!amThinker || isLocal) && !gs.winner && gs.qa.length < 20 && (
          <form style={{ display: 'flex', gap: 8, width: '100%', maxWidth: 500 }} onSubmit={(e) => {
            e.preventDefault();
            if (q.trim().toLowerCase() === gs.secret.toLowerCase()) { awardPoint(guesser, 1); commit({ ...gs, winner: guesser }); }
            else commit({ ...gs, qa: [...gs.qa, { q: q.trim(), a: null }] });
            setQ('');
          }}>
            <input type="text" className="form-input" placeholder="Tanya Ya/Tidak atau tebak langsung..." value={q} onChange={(e) => setQ(e.target.value)} required />
            <button type="submit" className="btn btn-primary">Kirim</button>
          </form>
        )}
      </div>
    </>
  );
}

// 36. ANAGRAM DUEL
const ANAGRAM_CATS = [
  { id: 'buah', label: 'Buah' },
  { id: 'hewan', label: 'Hewan' },
  { id: 'tumbuhan', label: 'Tumbuhan' },
  { id: 'makanan', label: 'Makanan' },
  { id: 'tokoh', label: 'Tokoh Nasional' },
  { id: 'romantis', label: 'Romantis' }
];
export const initAnagram = () => ({ phase: 'config', category: null, word: 'ROMANTIS', scrambled: 'S I T N A M O R', winner: null });
export function AnagramGame() {
  const { gs, activeRole, isHost, isLocal, getPlayerName, commit, awardPoint } = useGameBridge(initAnagram);
  const [val, setVal] = useState('');
  if (gs.phase === 'config') {
    return (
      <TopicConfigScreen
        title="Pilih Kategori Anagram"
        subtitle="Pilih tema kata yang hurufnya akan diacak."
        options={ANAGRAM_CATS}
        onSelect={(isHost || isLocal) ? (cat) => {
          const word = pickFromBank(ANAGRAM_BANK, cat);
          const scrambled = word.split('').sort(() => Math.random() - 0.5).join(' ');
          commit({ ...gs, phase: 'play', category: cat, word, scrambled });
        } : null}
      />
    );
  }
  return (
    <>
      <div className="g-header-bar"><span className={`g-status-pill ${gs.winner ? 'winner' : 'my-turn'}`}>{gs.winner ? `Tercepat: ${getPlayerName(gs.winner)} (${gs.word})` : 'Susun Huruf Acak Tercepat!'}</span></div>
      <div className="g-center">
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.8rem', fontWeight: 700, letterSpacing: '0.15em' }}>{gs.scrambled}</div>
        {!gs.winner && (
          <form style={{ display: 'flex', gap: 8, maxWidth: 360, width: '100%' }} onSubmit={(e) => {
            e.preventDefault();
            if (val.trim().toUpperCase() === gs.word) { awardPoint(activeRole, 1); commit({ ...gs, winner: activeRole }); }
          }}>
            <input type="text" className="form-input" placeholder="Ketik kata aslinya..." value={val} onChange={(e) => setVal(e.target.value)} required />
            <button type="submit" className="btn btn-primary">Jawab</button>
          </form>
        )}
      </div>
    </>
  );
}

// 37. TRIVIA PENGETAHUAN
const TRIVIA_CATS = [
  { id: 'umum', label: 'Pengetahuan Umum' },
  { id: 'tokoh', label: 'Tokoh Nasional' },
  { id: 'alam', label: 'Alam & Hewan' },
  { id: 'kuliner', label: 'Kuliner Nusantara' },
  { id: 'semua', label: 'Semua Topik' }
];
export const initTriviaGeneral = () => ({ phase: 'config', category: 'semua', questions: [], idx: 0, picks: { host: null, guest: null }, localScores: { host: 0, guest: 0 }, turn: 'host' });
export function TriviaGeneralGame() {
  const { gs, activeRole, isLocal, isHost, getPlayerName, commit, awardPoint } = useGameBridge(initTriviaGeneral);
  if (gs.phase === 'config') {
    return (
      <TopicConfigScreen
        title="Pilih Topik Kuis Trivia"
        subtitle="Tentukan tema pertanyaan sebelum kuis dimulai."
        options={TRIVIA_CATS}
        onSelect={(isHost || isLocal) ? (cat) => {
          const pool = cat === 'semua' ? Object.values(TRIVIA_BANK).flat() : (TRIVIA_BANK[cat] || TRIVIA_BANK.umum);
          commit({ ...gs, phase: 'play', category: cat, questions: pool, idx: 0 });
        } : null}
      />
    );
  }
  const questions = gs.questions?.length ? gs.questions : TRIVIA_BANK.umum;
  if (gs.idx >= questions.length) {
    const w = gs.localScores.host > gs.localScores.guest ? 'host' : gs.localScores.guest > gs.localScores.host ? 'guest' : 'draw';
    return <div className="g-center"><h2>Trivia Selesai!</h2><p>{getPlayerName('host')}: {gs.localScores.host} | {getPlayerName('guest')}: {gs.localScores.guest}</p><span className="g-status-pill winner anim-win">{w === 'draw' ? 'Seri!' : `Pemenang: ${getPlayerName(w)}`}</span></div>;
  }
  const q = questions[gs.idx];
  const both = gs.picks.host !== null && gs.picks.guest !== null;
  return (
    <>
      <div className="g-header-bar"><span className="g-status-pill my-turn">Soal {gs.idx + 1}/{questions.length}</span><span>Skor: {gs.localScores.host} - {gs.localScores.guest}</span></div>
      <div className="g-center">
        <h3 style={{ textAlign: 'center' }}>{q.q}</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, width: '100%', maxWidth: 480 }}>
          {q.opts.map((o, i) => (
            <button key={i} type="button" className={`btn ${gs.picks[activeRole] === i ? 'btn-primary' : 'btn-outline'}`} disabled={gs.picks[activeRole] !== null} onClick={() => {
              const next = JSON.parse(JSON.stringify(gs));
              next.picks[activeRole] = i;
              if (i === q.a) { next.localScores[activeRole]++; awardPoint(activeRole, 1); }
              if (isLocal && next.picks.guest === null) next.turn = 'guest';
              commit(next);
            }}>{o}</button>
          ))}
        </div>
        {both && <><p>Jawaban benar: <strong>{q.opts[q.a]}</strong></p><button type="button" className="btn btn-secondary" onClick={() => commit({ ...gs, idx: gs.idx + 1, picks: { host: null, guest: null }, turn: 'host' })}>Soal Berikutnya</button></>}
      </div>
    </>
  );
}

// 38. LENGKAPI PANTUN
const PANTUNS = [['Jalan-jalan ke Kota Baru,', 'Jangan lupa membeli duku.'], ['Ada kupu-kupu di atas batu,', 'Terbang tinggi menuju awan.']];
export const initRhymeBattle = () => ({ opening: PANTUNS[Math.floor(Math.random() * PANTUNS.length)], lines: { host: '', guest: '' }, turn: 'host' });
export function RhymeBattleGame() {
  const { gs, activeRole, isLocal, getPlayerName, commit } = useGameBridge(initRhymeBattle);
  const [line, setLine] = useState('');
  return (
    <>
      <div className="g-header-bar"><span className="g-status-pill my-turn">Lengkapi Isi Pantun</span></div>
      <div className="g-center">
        <div className="parlor-card" style={{ maxWidth: 460, width: '100%' }}><p style={{ margin: 0 }}>{gs.opening[0]}</p><p style={{ margin: '4px 0 0' }}>{gs.opening[1]}</p></div>
        <form style={{ width: '100%', maxWidth: 460, display: 'flex', gap: 8 }} onSubmit={(e) => {
          e.preventDefault();
          const next = JSON.parse(JSON.stringify(gs));
          next.lines[activeRole] = line.trim();
          if (isLocal && !next.lines.guest) next.turn = 'guest';
          setLine('');
          commit(next);
        }}>
          <input type="text" className="form-input" placeholder="Tulis isi pantun versimu..." value={line} onChange={(e) => setLine(e.target.value)} required />
          <button type="submit" className="btn btn-primary">Kirim</button>
        </form>
        {gs.lines.host && gs.lines.guest && (
          <div className="parlor-card" style={{ maxWidth: 460, width: '100%' }}>
            <p><strong>{getPlayerName('host')}:</strong> {gs.lines.host}</p>
            <p><strong>{getPlayerName('guest')}:</strong> {gs.lines.guest}</p>
          </div>
        )}
      </div>
    </>
  );
}

// 39. SCATTERGORIES
export const initScattergories = () => {
  const letters = 'ABCGHKLMNPRST';
  return { letter: letters[Math.floor(Math.random() * letters.length)], cats: ['Hewan', 'Makanan', 'Kota', 'Benda', 'Kata Sifat'], answers: { host: null, guest: null }, turn: 'host' };
};
export function ScattergoriesGame() {
  const { gs, activeRole, isLocal, getPlayerName, commit } = useGameBridge(initScattergories);
  const [vals, setVals] = useState(['', '', '', '', '']);
  const both = gs.answers.host && gs.answers.guest;
  return (
    <>
      <div className="g-header-bar"><span className="g-status-pill my-turn">Huruf Awal: {gs.letter}</span></div>
      <div className="g-center">
        {!gs.answers[activeRole] ? (
          <form className="parlor-card" style={{ maxWidth: 440, width: '100%' }} onSubmit={(e) => {
            e.preventDefault();
            const next = JSON.parse(JSON.stringify(gs));
            next.answers[activeRole] = vals.map((v) => v.trim());
            if (isLocal && !next.answers.guest) next.turn = 'guest';
            setVals(['', '', '', '', '']);
            commit(next);
          }}>
            {gs.cats.map((c, i) => (
              <div key={c} className="form-group">
                <label className="form-label" htmlFor={`sc-${i}`}>{c} (awalan {gs.letter})</label>
                <input id={`sc-${i}`} className="form-input" value={vals[i]} onChange={(e) => { const n = vals.slice(); n[i] = e.target.value; setVals(n); }} required />
              </div>
            ))}
            <button type="submit" className="btn btn-primary btn-full">Kunci Jawaban</button>
          </form>
        ) : <p className="muted-note">Jawaban {getPlayerName(activeRole)} sudah dikunci.</p>}
        {both && (
          <div className="parlor-card" style={{ maxWidth: 520, width: '100%' }}>
            {gs.cats.map((c, i) => <p key={c}><strong>{c}:</strong> {getPlayerName('host')}: {gs.answers.host[i]} | {getPlayerName('guest')}: {gs.answers.guest[i]}</p>)}
          </div>
        )}
      </div>
    </>
  );
}

// 40. TEBAK SIAPA AKU?
const WHOAMI_CATS = [
  { id: 'buah', label: 'Buah' },
  { id: 'hewan', label: 'Hewan' },
  { id: 'tumbuhan', label: 'Tumbuhan' },
  { id: 'makanan', label: 'Makanan' },
  { id: 'tokoh', label: 'Tokoh Nasional' },
  { id: 'semua', label: 'Semua Kategori' }
];
export const initWhoAmI = () => ({ phase: 'config', category: null, assigned: { host: '', guest: '' }, winner: null });
export function WhoAmIGame() {
  const { gs, activeRole, isHost, isLocal, getPlayerName, commit, awardPoint } = useGameBridge(initWhoAmI);
  const [val, setVal] = useState('');
  const oppR = activeRole === 'host' ? 'guest' : 'host';
  if (gs.phase === 'config') {
    return (
      <TopicConfigScreen
        title="Konfigurasi Tebak Siapa Aku"
        subtitle="Pilih kategori tema yang akan ditebak oleh Host dan Partner."
        options={WHOAMI_CATS}
        onSelect={(isHost || isLocal) ? (cat) => {
          const pool = cat === 'semua' ? Object.values(WHO_AM_I_BANK).flat() : (WHO_AM_I_BANK[cat] || WHO_AM_I_BANK.tokoh);
          const idxH = Math.floor(Math.random() * pool.length);
          let idxG = Math.floor(Math.random() * pool.length);
          if (pool.length > 1 && idxG === idxH) idxG = (idxH + 1) % pool.length;
          const catLabel = WHOAMI_CATS.find((c) => c.id === cat)?.label || cat;
          commit({ ...gs, phase: 'play', category: catLabel, assigned: { host: pool[idxH], guest: pool[idxG] } });
        } : null}
      />
    );
  }
  return (
    <>
      <div className="g-header-bar">
        <span className={`g-status-pill ${gs.winner ? 'winner anim-win' : 'my-turn'}`}>{gs.winner ? `Pemenang: ${getPlayerName(gs.winner)}` : 'Tanya Ya/Tidak di Obrolan untuk Tebak Karaktermu'}</span>
        {gs.category && <span className="room-pill">Kategori: {gs.category}</span>}
      </div>
      <div className="g-center">
        <div className="parlor-card" style={{ maxWidth: 420, width: '100%', textAlign: 'center' }}>
          <p className="muted-note">Karakter milik {getPlayerName(oppR)} adalah:</p>
          <h2 style={{ margin: '6px 0' }}>{gs.assigned[oppR]}</h2>
          <p className="muted-note">(Karaktermu sendiri tersembunyi!)</p>
        </div>
        {!gs.winner ? (
          <form style={{ display: 'flex', gap: 8, maxWidth: 400, width: '100%' }} onSubmit={(e) => {
            e.preventDefault();
            if (val.trim().toLowerCase() === gs.assigned[activeRole].toLowerCase()) { awardPoint(activeRole, 1); commit({ ...gs, winner: activeRole }); }
          }}>
            <input type="text" className="form-input" placeholder="Tebak karaktermu sendiri..." value={val} onChange={(e) => setVal(e.target.value)} required />
            <button type="submit" className="btn btn-primary">Tebak</button>
          </form>
        ) : <p>Karakter {getPlayerName('host')}: {gs.assigned.host} | {getPlayerName('guest')}: {gs.assigned.guest}</p>}
      </div>
    </>
  );
}
