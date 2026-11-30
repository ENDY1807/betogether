import React, { useState, useMemo } from 'react';
import BeIcon from './BeIcon';
import GamePreview from './GamePreview';
import { BE_GAMES } from '../data/gamesCatalog';
import { useRoom } from '../context/RoomContext';

const CATEGORIES = [
  { id: 'all', label: 'Semua (60)' },
  { id: 'classic', label: 'Kartu & Papan (10)' },
  { id: 'strategy', label: 'Strategi (10)' },
  { id: 'drawing', label: 'Gambar (10)' },
  { id: 'word', label: 'Kata & Trivia (10)' },
  { id: 'couple', label: 'Pasangan (10)' },
  { id: 'reflex', label: 'Refleks & Aksi (10)' }
];

const CAT_LABELS = {
  classic: 'Kartu & Papan',
  strategy: 'Strategi',
  drawing: 'Gambar',
  word: 'Kata & Trivia',
  couple: 'Pasangan',
  reflex: 'Refleks & Aksi'
};

export default function LobbyView() {
  const { room, isHost, isLocal, getPlayerName, selectGame, setAlert } = useRoom();
  const [activeCat, setActiveCat] = useState('all');
  const [query, setQuery] = useState('');

  const partnerReady = isLocal || Boolean(room?.guest?.connected);

  const copyRoomCode = async () => {
    if (!room?.code) return;
    try {
      await navigator.clipboard.writeText(room.code);
      setAlert(`Kode room ${room.code} disalin. Kirim ke pasanganmu!`);
    } catch {
      setAlert(`Kode room kamu: ${room.code}`);
    }
  };

  const filteredGames = useMemo(() => {
    const q = query.trim().toLowerCase();
    return BE_GAMES.filter((g) => {
      const catOk = activeCat === 'all' || g.cat === activeCat;
      const qOk = !q || g.title.toLowerCase().includes(q) || g.desc.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [activeCat, query]);

  let roleInstruction = '';
  if (isLocal) {
    roleInstruction = 'Mode 1 Perangkat aktif. Pilih salah satu dari 60 mini-game di bawah untuk mulai bermain bergantian.';
  } else if (partnerReady) {
    roleInstruction = isHost
      ? 'Pasanganmu sudah terhubung! Pilih mini-game di bawah, dan layarnya otomatis masuk ke permainan pilihanmu.'
      : 'Kamu terhubung sebagai Partner. Host yang menentukan mini-game untuk kalian mainkan bersama.';
  } else {
    roleInstruction = `Bagikan kode room ${room?.code} ke pasanganmu. Permainan akan terbuka otomatis begitu pasanganmu bergabung.`;
  }

  return (
    <section className="view-section">
      <div className="lobby-header">
        <div className="lobby-status-card">
          <div className="players-row">
            <div className="player-slot">
              <span className="role-tag host-tag">HOST</span>
              <strong>{getPlayerName('host')}</strong>
              <span className="conn-label">{room?.host?.connected !== false ? 'Terhubung' : 'Terputus'}</span>
            </div>

            <div className="couple-bridge" aria-hidden="true">
              <span className="couple-bridge-line" />
              <BeIcon name="heartPair" size={18} />
              <span className="couple-bridge-line" />
            </div>

            <div className="player-slot">
              <span className="role-tag guest-tag">PARTNER</span>
              <strong>{isLocal ? 'Pemain 2 (Lokal)' : (room?.guest?.name || 'Menunggu pasangan...')}</strong>
              <span className="conn-label">
                {isLocal ? '1 Perangkat' : room?.guest ? (room.guest.connected ? 'Terhubung' : 'Terputus') : `Kode: ${room?.code}`}
              </span>
            </div>
          </div>
          <p className="role-instruction">{roleInstruction}</p>
        </div>
      </div>

      {isHost && !partnerReady && (
        <div className="parlor-card waiting-panel">
          <div className="waiting-icon"><BeIcon name="clock" size={28} /></div>
          <h2 className="card-title">Menunggu Pasangan Bergabung</h2>
          <p className="muted-note">
            Kirim kode room ini ke pasanganmu agar kalian bisa mulai bermain bersama:
          </p>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 12, padding: '10px 18px', borderRadius: 10, background: 'var(--surface-subtle)', border: '1px solid var(--border)', marginBottom: 14 }}>
            <strong style={{ fontFamily: 'var(--font-mono)', fontSize: '1.6rem', letterSpacing: '0.2em', color: 'var(--secondary)' }}>{room?.code}</strong>
            <button type="button" className="btn btn-outline" style={{ minHeight: 40, padding: '6px 12px' }} onClick={copyRoomCode}>
              <BeIcon name="copy" size={16} />
              <span>Salin Kode</span>
            </button>
          </div>
          <p className="muted-note" style={{ margin: 0 }}>
            Kamu bisa melihat daftar 60 mini-game di bawah sambil menunggu. Tombol main akan terbuka otomatis setelah pasanganmu masuk.
          </p>
        </div>
      )}

      {!isHost && (
        <div className="parlor-card waiting-panel">
          <div className="waiting-icon"><BeIcon name="clock" size={28} /></div>
          <h2 className="card-title">Menunggu Host Memilih Game</h2>
          <p className="muted-note">
            Begitu <strong>{getPlayerName('host')}</strong> memilih salah satu dari 60 mini-game, layarmu akan otomatis masuk ke permainan tersebut.
          </p>
        </div>
      )}

      {partnerReady && (
        <>
          <div className="catalog-controls">
            <div className="search-wrap">
              <label htmlFor="game-search-input" className="sr-only">Cari mini-game</label>
              <span className="search-icon"><BeIcon name="search" /></span>
              <input
                type="search"
                id="game-search-input"
                className="form-input search-input"
                placeholder="Cari dari 60 mini-game (UNO, Ular Tangga, Catur, Gambar)..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <div className="category-tabs" role="tablist" aria-label="Kategori Mini-Game">
              {CATEGORIES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={`cat-tab ${activeCat === c.id ? 'active' : ''}`}
                  role="tab"
                  aria-selected={activeCat === c.id}
                  onClick={() => setActiveCat(c.id)}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          {filteredGames.length === 0 ? (
            <div className="parlor-card">
              <p>Tidak ada mini-game yang cocok dengan pencarianmu.</p>
            </div>
          ) : (
            <div className="games-grid" aria-label="Daftar 60 Mini-Game">
              {filteredGames.map((g) => (
                <article key={g.id} className="game-card">
                  <GamePreview game={g} />
                  <div>
                    <div className="game-card-top">
                      <span className="game-card-icon"><BeIcon name={g.icon} size={20} /></span>
                      <span className="game-card-cat">{CAT_LABELS[g.cat]}</span>
                    </div>
                    <h3 className="game-card-title">{g.title}</h3>
                    <p className="game-card-desc">{g.desc}</p>
                  </div>
                  {isHost ? (
                    <button
                      type="button"
                      className="btn btn-primary btn-full"
                      onClick={() => selectGame(g.id)}
                    >
                      Pilih & Mainkan
                    </button>
                  ) : (
                    <span className="muted-note" style={{ margin: 0, fontSize: '0.82rem' }}>Dipilih oleh Host</span>
                  )}
                </article>
              ))}
            </div>
          )}
        </>
      )}
    </section>
  );
}
