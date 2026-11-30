import React, { useState } from 'react';
import BeIcon from './BeIcon';
import { useRoom } from '../context/RoomContext';

export default function EntryView() {
  const { createRoom, joinRoom, startLocalMode } = useRoom();
  const [name, setName] = useState('');
  const [code, setCode] = useState('');

  const handleJoin = (e) => {
    e.preventDefault();
    joinRoom(name, code);
  };

  return (
    <section className="view-section">
      <div className="entry-layout">
        <div className="entry-editorial">
          <p className="kicker">60 Mini-Game Pasangan</p>
          <h1 className="hero-title">Dekat di satu layar, meski terpisah jarak.</h1>
          <p className="hero-desc">
            Buat ruang main pribadi untuk kalian berdua. Cukup bagikan kode 6 huruf ke pasanganmu, dan dia otomatis masuk ke setiap permainan yang kamu pilih.
          </p>
          <ul className="entry-facts" aria-label="Keunggulan BeTogether">
            <li>
              <span className="fact-icon"><BeIcon name="heartPair" /></span>
              <span>60 mini-game lengkap: UNO, Ular Tangga, Catur, Tebak Gambar, Truth or Dare, hingga kuis pasangan.</span>
            </li>
            <li>
              <span className="fact-icon"><BeIcon name="crown" /></span>
              <span>Kendali penuh di Host. Saat Host memilih atau mengganti game, layar pasangan langsung mengikuti.</span>
            </li>
            <li>
              <span className="fact-icon"><BeIcon name="users" /></span>
              <span>Mendukung mode jarak jauh dengan kode room maupun mode 1 perangkat saat sedang bersama.</span>
            </li>
          </ul>
        </div>

        <div className="entry-cards">
          <div className="parlor-card">
            <h2 className="card-title">Mulai Malam Kalian</h2>
            <div className="form-group">
              <label htmlFor="player-name-input" className="form-label">Nama panggilanmu</label>
              <input
                type="text"
                id="player-name-input"
                className="form-input"
                maxLength={24}
                placeholder="Misal: Raka atau Dinda"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="entry-split-actions">
              <div className="action-box">
                <h3 className="sub-heading">Buat Ruang Berdua (Host)</h3>
                <p className="muted-note">Dapatkan kode unik dan pilih game untuk pasanganmu.</p>
                <button type="button" className="btn btn-primary btn-full" onClick={() => createRoom(name)}>
                  <BeIcon name="plus" />
                  <span>Buat Room Baru</span>
                </button>
              </div>

              <div className="divider-or" aria-hidden="true"><span>atau</span></div>

              <form className="action-box" onSubmit={handleJoin}>
                <h3 className="sub-heading">Gabung ke Pasangan</h3>
                <div className="form-group">
                  <label htmlFor="join-code-input" className="form-label">Kode Room (6 karakter)</label>
                  <input
                    type="text"
                    id="join-code-input"
                    className="form-input mono-input"
                    maxLength={6}
                    placeholder="ABCDEF"
                    value={code}
                    onChange={(e) => setCode(e.target.value.toUpperCase())}
                    autoComplete="off"
                  />
                </div>
                <button type="submit" className="btn btn-secondary btn-full">
                  <BeIcon name="door" />
                  <span>Masuk dengan Kode</span>
                </button>
              </form>
            </div>

            <div className="local-mode-row">
              <button type="button" className="btn btn-outline btn-full" onClick={startLocalMode}>
                <BeIcon name="users" />
                <span>Main Lokal (1 Perangkat Bergantian)</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
