import React, { useState } from 'react';
import BeIcon from '../components/BeIcon';
import { TOD_BANK, TOD_TOTAL_COUNT } from '../data/truthOrDareBank';
import { useGameBridge } from './gameHelpers';
import { playSound } from '../utils/soundEffects';

// 41. TRUTH OR DARE (1,000+ Prompts Bank)
export const initTruthOrDare = () => ({ level: 'santai', mode: null, prompt: '', used: [], turn: 'host', round: 1 });
export function TruthOrDareGame() {
  const { gs, isMyTurn, getPlayerName, commit, awardPoint } = useGameBridge(initTruthOrDare);
  const pickPrompt = (mode) => {
    playSound('card');
    const pool = TOD_BANK[gs.level][mode];
    const usedSet = new Set(gs.used || []);
    const avail = pool.filter((p) => !usedSet.has(p));
    const source = avail.length > 0 ? avail : pool;
    const chosen = source[Math.floor(Math.random() * source.length)];
    commit({ ...gs, mode, prompt: chosen, used: [...(gs.used || []).slice(-120), chosen] });
  };
  return (
    <>
      <div className="g-header-bar">
        <span className={`g-status-pill ${isMyTurn ? 'my-turn' : ''}`}>Giliran {getPlayerName(gs.turn)} (Ronde {gs.round} | {TOD_TOTAL_COUNT} Soal)</span>
        <div style={{ display: 'flex', gap: 6 }}>
          {['santai', 'romantis', 'pedas'].map((lv) => (
            <button key={lv} type="button" className={`btn ${gs.level === lv ? 'btn-primary' : 'btn-outline'}`} disabled={!isMyTurn} onClick={() => commit({ ...gs, level: lv })}>{lv.toUpperCase()}</button>
          ))}
        </div>
      </div>
      <div className="g-center">
        {!gs.prompt ? (
          <div style={{ display: 'flex', gap: 12 }}>
            <button type="button" className="btn btn-primary" disabled={!isMyTurn} onClick={() => pickPrompt('truth')}>Pilih TRUTH (Jujur)</button>
            <button type="button" className="btn btn-secondary" disabled={!isMyTurn} onClick={() => pickPrompt('dare')}>Pilih DARE (Tantangan)</button>
          </div>
        ) : (
          <div key={gs.prompt} className="parlor-card anim-card-play" style={{ maxWidth: 500, width: '100%', textAlign: 'center' }}>
            <span className={`role-tag ${gs.mode === 'truth' ? 'guest-tag' : 'host-tag'}`}>{gs.mode.toUpperCase()} ({gs.level})</span>
            <h3 style={{ margin: '14px 0' }}>{gs.prompt}</h3>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
              <button type="button" className="btn btn-secondary" disabled={!isMyTurn} onClick={() => {
                awardPoint(gs.turn, 1);
                commit({ ...gs, prompt: '', mode: null, round: gs.round + 1, turn: gs.turn === 'host' ? 'guest' : 'host' });
              }}>Selesai (+1 Poin)</button>
              <button type="button" className="btn btn-outline" disabled={!isMyTurn} onClick={() => commit({ ...gs, prompt: '', mode: null, round: gs.round + 1, turn: gs.turn === 'host' ? 'guest' : 'host' })}>Lewati</button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

// 42. SEBERAPA KENAL KAMU?
const PQ_LIST = [
  { q: 'Minuman apa yang paling sering aku pesan?', opts: ['Kopi Susu', 'Teh Manis', 'Matcha / Cokelat', 'Air Mineral'] },
  { q: 'Kalau lagi capek banget, aku lebih suka...', opts: ['Tidur langsung', 'Curhat panjang', 'Nonton sambil ngemil', 'Main game'] },
  { q: 'Liburan impianku itu ke...', opts: ['Pantai santai', 'Gunung sejuk', 'Kota kuliner', 'Staycation nyaman'] }
];
export const initPartnerQuiz = () => ({ idx: 0, subject: 'host', truthAns: null, guessAns: null, turn: 'host' });
export function PartnerQuizGame() {
  const { gs, activeRole, isLocal, getPlayerName, commit, awardPoint } = useGameBridge(initPartnerQuiz);
  const q = PQ_LIST[gs.idx % PQ_LIST.length];
  const guesser = gs.subject === 'host' ? 'guest' : 'host';
  const revealed = gs.truthAns !== null && gs.guessAns !== null;
  return (
    <>
      <div className="g-header-bar"><span className="g-status-pill my-turn">Pertanyaan tentang {getPlayerName(gs.subject)}</span></div>
      <div className="g-center">
        <h3 style={{ textAlign: 'center' }}>{q.q}</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, width: '100%', maxWidth: 480 }}>
          {q.opts.map((o, i) => (
            <button key={i} type="button" className="btn btn-outline" disabled={revealed} onClick={() => {
              const next = { ...gs };
              if (next.truthAns === null && (isLocal || activeRole === next.subject)) {
                next.truthAns = i;
                if (isLocal) next.turn = guesser;
              } else if (next.truthAns !== null && next.guessAns === null && (isLocal || activeRole === guesser)) {
                next.guessAns = i;
                if (next.guessAns === next.truthAns) awardPoint(guesser, 1);
              }
              commit(next);
            }}>{o}</button>
          ))}
        </div>
        {revealed ? (
          <div className="parlor-card">
            <p>Jawaban asli {getPlayerName(gs.subject)}: <strong>{q.opts[gs.truthAns]}</strong></p>
            <p>Tebakan {getPlayerName(guesser)}: <strong>{q.opts[gs.guessAns]}</strong></p>
            <p><strong>{gs.truthAns === gs.guessAns ? 'Cocok! (+1 Poin)' : 'Belum tepat!'}</strong></p>
            <button type="button" className="btn btn-primary" onClick={() => commit({ idx: gs.idx + 1, subject: guesser, truthAns: null, guessAns: null, turn: guesser })}>Lanjut</button>
          </div>
        ) : <p className="muted-note">{gs.truthAns === null ? `Menunggu ${getPlayerName(gs.subject)} memilih jawaban asli...` : `Menunggu ${getPlayerName(guesser)} menebak...`}</p>}
      </div>
    </>
  );
}

// 43. WOULD YOU RATHER
const WYR_LIST = [
  ['Selalu tahu kapan pasangan berbohong', 'Selalu tahu apa yang pasangan rasakan'],
  ['Kencan makan malam mewah di restoran', 'Piknik sederhana di taman sambil ngobrol'],
  ['Punya rumah kecil di pinggir pantai', 'Apartemen modern di tengah kota']
];
export const initWouldYouRather = () => ({ idx: 0, picks: { host: null, guest: null }, turn: 'host' });
export function WouldYouRatherGame() {
  const { gs, activeRole, isLocal, getPlayerName, commit, awardPoint } = useGameBridge(initWouldYouRather);
  const pair = WYR_LIST[gs.idx % WYR_LIST.length];
  const both = gs.picks.host !== null && gs.picks.guest !== null;
  return (
    <>
      <div className="g-header-bar"><span className="g-status-pill my-turn">Pilih Mana?</span></div>
      <div className="g-center">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, width: '100%', maxWidth: 560 }}>
          {pair.map((txt, i) => (
            <button key={i} type="button" className={`btn ${gs.picks[activeRole] === i ? 'btn-primary' : 'btn-outline'}`} style={{ height: 'auto', padding: 18, whiteSpace: 'normal' }} disabled={gs.picks[activeRole] !== null} onClick={() => {
              const next = JSON.parse(JSON.stringify(gs));
              next.picks[activeRole] = i;
              if (isLocal && next.picks.guest === null) next.turn = 'guest';
              else if (next.picks.host !== null && next.picks.guest !== null && next.picks.host === next.picks.guest) {
                awardPoint('host', 1); awardPoint('guest', 1);
              }
              commit(next);
            }}>{txt}</button>
          ))}
        </div>
        {both && (
          <div className="parlor-card">
            <p>{getPlayerName('host')}: <strong>{pair[gs.picks.host]}</strong></p>
            <p>{getPlayerName('guest')}: <strong>{pair[gs.picks.guest]}</strong></p>
            <p><strong>{gs.picks.host === gs.picks.guest ? 'Sehati! Pilihan kalian sama!' : 'Berbeda tapi saling melengkapi.'}</strong></p>
            <button type="button" className="btn btn-secondary" onClick={() => commit({ idx: gs.idx + 1, picks: { host: null, guest: null }, turn: 'host' })}>Pertanyaan Lain</button>
          </div>
        )}
      </div>
    </>
  );
}

// 44. NEVER HAVE I EVER
const NHIE_LIST = [
  'Aku pernah pura-pura tidur biar tidak disuruh melakukan sesuatu.',
  'Aku pernah stalking media sosial pasangan sampai foto bertahun-tahun lalu.',
  'Aku pernah menangis karena film romantis atau animasi.',
  'Aku pernah lupa hari penting lalu panik mencari alasan.'
];
export const initNeverHaveIEver = () => ({ idx: 0, picks: { host: null, guest: null }, turn: 'host' });
export function NeverHaveIEverGame() {
  const { gs, activeRole, isLocal, getPlayerName, commit } = useGameBridge(initNeverHaveIEver);
  const stmt = NHIE_LIST[gs.idx % NHIE_LIST.length];
  const both = gs.picks.host && gs.picks.guest;
  const pick = (v) => {
    const next = JSON.parse(JSON.stringify(gs));
    next.picks[activeRole] = v;
    if (isLocal && !next.picks.guest) next.turn = 'guest';
    commit(next);
  };
  return (
    <>
      <div className="g-header-bar"><span className="g-status-pill my-turn">Pernah atau Belum Pernah</span></div>
      <div className="g-center">
        <h3 style={{ textAlign: 'center', maxWidth: 500 }}>"{stmt}"</h3>
        <div style={{ display: 'flex', gap: 12 }}>
          <button type="button" className="btn btn-primary" disabled={!!gs.picks[activeRole]} onClick={() => pick('Pernah')}>Pernah</button>
          <button type="button" className="btn btn-secondary" disabled={!!gs.picks[activeRole]} onClick={() => pick('Belum Pernah')}>Belum Pernah</button>
        </div>
        {both && <div className="parlor-card"><p>{getPlayerName('host')}: <strong>{gs.picks.host}</strong> | {getPlayerName('guest')}: <strong>{gs.picks.guest}</strong></p><button type="button" className="btn btn-outline" onClick={() => commit({ idx: gs.idx + 1, picks: { host: null, guest: null }, turn: 'host' })}>Berikutnya</button></div>}
      </div>
    </>
  );
}

// 45. SIAPA YANG LEBIH...?
const WML_LIST = [
  'Siapa yang lebih sering telat saat janjian?',
  'Siapa yang lebih gampang ketiduran saat nonton film?',
  'Siapa yang lebih boros soal jajan makanan?',
  'Siapa yang lebih duluan minta maaf setelah berdebat?'
];
export const initWhosMoreLikely = () => ({ idx: 0, picks: { host: null, guest: null }, turn: 'host' });
export function WhosMoreLikelyGame() {
  const { gs, activeRole, isLocal, getPlayerName, commit } = useGameBridge(initWhosMoreLikely);
  const q = WML_LIST[gs.idx % WML_LIST.length];
  const both = gs.picks.host && gs.picks.guest;
  const pick = (v) => {
    const next = JSON.parse(JSON.stringify(gs));
    next.picks[activeRole] = v;
    if (isLocal && !next.picks.guest) next.turn = 'guest';
    commit(next);
  };
  return (
    <>
      <div className="g-header-bar"><span className="g-status-pill my-turn">Siapa yang Lebih...?</span></div>
      <div className="g-center">
        <h3 style={{ textAlign: 'center' }}>{q}</h3>
        <div style={{ display: 'flex', gap: 12 }}>
          <button type="button" className="btn btn-primary" disabled={!!gs.picks[activeRole]} onClick={() => pick('host')}>{getPlayerName('host')}</button>
          <button type="button" className="btn btn-secondary" disabled={!!gs.picks[activeRole]} onClick={() => pick('guest')}>{getPlayerName('guest')}</button>
        </div>
        {both && <div className="parlor-card"><p>{getPlayerName('host')} memilih <strong>{getPlayerName(gs.picks.host)}</strong>, {getPlayerName('guest')} memilih <strong>{getPlayerName(gs.picks.guest)}</strong>.</p><button type="button" className="btn btn-outline" onClick={() => commit({ idx: gs.idx + 1, picks: { host: null, guest: null }, turn: 'host' })}>Lanjut</button></div>}
      </div>
    </>
  );
}

// 46. CERITA BERSAMBUNG
export const initStoryBuilder = () => ({ lines: ['Di sebuah malam yang tenang, kami berdua menemukan sebuah pintu rahasia...'], turn: 'host' });
export function StoryBuilderGame() {
  const { gs, isMyTurn, getPlayerName, commit } = useGameBridge(initStoryBuilder);
  const [line, setLine] = useState('');
  const done = gs.lines.length >= 9;
  return (
    <>
      <div className="g-header-bar"><span className={`g-status-pill ${done ? 'winner' : isMyTurn ? 'my-turn' : ''}`}>{done ? 'Cerita Selesai!' : `Giliran ${getPlayerName(gs.turn)} (${gs.lines.length - 1}/8)`}</span></div>
      <div className="g-center">
        <div className="parlor-card" style={{ maxWidth: 560, width: '100%' }}>{gs.lines.map((l, i) => <p key={i} style={{ margin: '6px 0' }}>{l}</p>)}</div>
        {!done && isMyTurn && (
          <form style={{ display: 'flex', gap: 8, width: '100%', maxWidth: 560 }} onSubmit={(e) => {
            e.preventDefault();
            if (!line.trim()) return;
            commit({ lines: [...gs.lines, line.trim()], turn: gs.turn === 'host' ? 'guest' : 'host' });
            setLine('');
          }}>
            <input type="text" className="form-input" placeholder="Tambahkan 1 kalimat lanjutan..." value={line} onChange={(e) => setLine(e.target.value)} required />
            <button type="submit" className="btn btn-primary">Tambah</button>
          </form>
        )}
      </div>
    </>
  );
}

// 47. CATATAN APRESIASI
export const initLoveNotes = () => ({ notes: { host: null, guest: null }, turn: 'host' });
export function LoveNotesGame() {
  const { gs, activeRole, isLocal, getPlayerName, commit } = useGameBridge(initLoveNotes);
  const [n1, setN1] = useState(''); const [n2, setN2] = useState(''); const [n3, setN3] = useState('');
  const both = gs.notes.host && gs.notes.guest;
  return (
    <>
      <div className="g-header-bar"><span className="g-status-pill my-turn">Catatan Apresiasi Rahasia</span></div>
      <div className="g-center">
        {!gs.notes[activeRole] ? (
          <form className="parlor-card" style={{ maxWidth: 460, width: '100%' }} onSubmit={(e) => {
            e.preventDefault();
            const next = JSON.parse(JSON.stringify(gs));
            next.notes[activeRole] = [n1.trim(), n2.trim(), n3.trim()];
            if (isLocal && !next.notes.guest) next.turn = 'guest';
            setN1(''); setN2(''); setN3('');
            commit(next);
          }}>
            <div className="form-group"><label className="form-label" htmlFor="ln-1">1. Hal kecil yang aku syukuri darimu</label><input id="ln-1" className="form-input" value={n1} onChange={(e) => setN1(e.target.value)} required /></div>
            <div className="form-group"><label className="form-label" htmlFor="ln-2">2. Momen terakhir yang bikin aku senyum</label><input id="ln-2" className="form-input" value={n2} onChange={(e) => setN2(e.target.value)} required /></div>
            <div className="form-group"><label className="form-label" htmlFor="ln-3">3. Satu harapan untuk kita</label><input id="ln-3" className="form-input" value={n3} onChange={(e) => setN3(e.target.value)} required /></div>
            <button type="submit" className="btn btn-primary btn-full">Kunci Catatan</button>
          </form>
        ) : <p className="muted-note">Catatanmu sudah terkunci.</p>}
        {both && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, width: '100%', maxWidth: 640 }}>
            {['host', 'guest'].map((r) => <div key={r} className="parlor-card"><h4>Dari {getPlayerName(r)}</h4>{gs.notes[r].map((n, i) => <p key={i}>{i + 1}. {n}</p>)}</div>)}
          </div>
        )}
      </div>
    </>
  );
}

// 48. TIER LIST BERDUA
export const initTierList = () => ({ items: ['Nonton Bioskop', 'Masak Bareng', 'Road Trip', 'Main Board Game', 'Piknik Sore', 'Kafe Hopping'], tiers: { host: {}, guest: {} } });
export function TierListGame() {
  const { gs, activeRole, getPlayerName, commit } = useGameBridge(initTierList);
  const oppR = activeRole === 'host' ? 'guest' : 'host';
  return (
    <>
      <div className="g-header-bar"><span className="g-status-pill my-turn">Peringkat S / A / B / C</span></div>
      <div className="g-center">
        <div style={{ width: '100%', maxWidth: 560, display: 'flex', flexDirection: 'column', gap: 8 }}>
          {gs.items.map((item) => (
            <div key={item} className="parlor-card" style={{ padding: '10px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <strong>{item}</strong>
              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                {['S', 'A', 'B', 'C'].map((t) => (
                  <button key={t} type="button" className={`btn ${gs.tiers[activeRole][item] === t ? 'btn-primary' : 'btn-outline'}`} style={{ minWidth: 44, padding: 6 }} onClick={() => {
                    const next = JSON.parse(JSON.stringify(gs));
                    next.tiers[activeRole][item] = t;
                    commit(next);
                  }}>{t}</button>
                ))}
                <span className="muted-note" style={{ margin: 0, fontSize: '0.8rem' }}>{getPlayerName(oppR)}: {gs.tiers[oppR][item] || '-'}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

// 49. CEK ENERGI & MOOD
export const initVibeCheck = () => ({ vibes: { host: null, guest: null }, turn: 'host' });
export function VibeCheckGame() {
  const { gs, activeRole, isLocal, getPlayerName, commit } = useGameBridge(initVibeCheck);
  const [energy, setEnergy] = useState(7);
  const [mood, setMood] = useState('Tenang & Nyaman');
  const [wish, setWish] = useState('');
  return (
    <>
      <div className="g-header-bar"><span className="g-status-pill my-turn">Cek Energi & Suasana Hati</span></div>
      <div className="g-center">
        <form className="parlor-card" style={{ maxWidth: 440, width: '100%' }} onSubmit={(e) => {
          e.preventDefault();
          const next = JSON.parse(JSON.stringify(gs));
          next.vibes[activeRole] = { energy, mood, wish: wish.trim() };
          if (isLocal && !next.vibes.guest) next.turn = 'guest';
          setWish('');
          commit(next);
        }}>
          <div className="form-group"><label className="form-label" htmlFor="vc-en">Level Energi ({energy}/10)</label><input type="range" id="vc-en" min={1} max={10} value={energy} onChange={(e) => setEnergy(e.target.value)} style={{ width: '100%' }} /></div>
          <div className="form-group"><label className="form-label" htmlFor="vc-mood">Suasana Hati</label><select id="vc-mood" className="form-input" value={mood} onChange={(e) => setMood(e.target.value)}><option>Tenang & Nyaman</option><option>Bersemangat</option><option>Kangen Berat</option><option>Butuh Pelukan Virtual</option><option>Lelah tapi Senang</option></select></div>
          <div className="form-group"><label className="form-label" htmlFor="vc-wish">Keinginan Malam Ini</label><input type="text" id="vc-wish" className="form-input" placeholder="Misal: Ngobrol sebelum tidur" value={wish} onChange={(e) => setWish(e.target.value)} required /></div>
          <button type="submit" className="btn btn-primary btn-full">Bagikan Statusku</button>
        </form>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, width: '100%', maxWidth: 560 }}>
          {['host', 'guest'].map((r) => <div key={r} className="parlor-card"><h4>{getPlayerName(r)}</h4>{gs.vibes[r] ? <><p>Energi: {gs.vibes[r].energy}/10</p><p>Mood: {gs.vibes[r].mood}</p><p>Harapan: {gs.vibes[r].wish}</p></> : <p className="muted-note">Belum mengisi</p>}</div>)}
        </div>
      </div>
    </>
  );
}

// 50. RODA RENCANA KENCAN
export const initDateRoulette = () => ({
  acts: ['Nonton Film Pilihan Bersama', 'Masak Resep Baru', 'Jalan Sore & Foto', 'Main Game Kafe'],
  foods: ['Ramen Hangat', 'Sate & Es Teh', 'Pizza Homemade', 'Kopi & Pastry'],
  vibes: ['Santai di Rumah', 'Outdoor Segar', 'Romantis Malam', 'Eksplor Tempat Baru'],
  picked: { act: '-', food: '-', vibe: '-' }
});
export function DateRouletteGame() {
  const { gs, commit } = useGameBridge(initDateRoulette);
  return (
    <>
      <div className="g-header-bar"><span className="g-status-pill my-turn">Roda Rencana Kencan Berikutnya</span></div>
      <div className="g-center">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))', gap: 12, width: '100%', maxWidth: 560 }}>
          <div className="parlor-card" style={{ textAlign: 'center' }}><span className="muted-note">Aktivitas</span><h4 style={{ margin: '8px 0 0' }}>{gs.picked.act}</h4></div>
          <div className="parlor-card" style={{ textAlign: 'center' }}><span className="muted-note">Kuliner</span><h4 style={{ margin: '8px 0 0' }}>{gs.picked.food}</h4></div>
          <div className="parlor-card" style={{ textAlign: 'center' }}><span className="muted-note">Suasana</span><h4 style={{ margin: '8px 0 0' }}>{gs.picked.vibe}</h4></div>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => commit({
          ...gs,
          picked: {
            act: gs.acts[Math.floor(Math.random() * gs.acts.length)],
            food: gs.foods[Math.floor(Math.random() * gs.foods.length)],
            vibe: gs.vibes[Math.floor(Math.random() * gs.vibes.length)]
          }
        })}><BeIcon name="dice" /> Putar Roda Kencan</button>
      </div>
    </>
  );
}
