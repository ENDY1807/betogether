import React, { useState, useEffect } from 'react';
import { RoomProvider, useRoom } from './context/RoomContext';
import { isSoundMuted, setSoundMuted, playSound } from './utils/soundEffects';
import BeIcon from './components/BeIcon';
import EntryView from './components/EntryView';
import LobbyView from './components/LobbyView';
import GameArena from './components/GameArena';
import ChatDrawer from './components/ChatDrawer';

function AppShell() {
  const {
    room, mode, connected, alert, setAlert,
    leaveRoom, getPlayerName,
    chatOpen, setChatOpen, unreadChat,
    micOn, partnerMic, toggleMic, remoteAudioRef
  } = useRoom();

  const [theme, setTheme] = useState(() => localStorage.getItem('betogether_theme') || 'dark');
  const [muted, setMuted] = useState(() => isSoundMuted());

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('betogether_theme', theme);
  }, [theme]);

  const copyCode = async () => {
    if (!room?.code) return;
    try {
      await navigator.clipboard.writeText(room.code);
      setAlert(`Kode room ${room.code} disalin. Kirim ke pasanganmu!`);
    } catch {
      setAlert(`Kode room kamu: ${room.code}`);
    }
  };

  return (
    <>
      <a href="#main-content" className="skip-link">Langsung ke konten utama</a>

      <header className="topbar" role="banner">
        <div className="topbar-inner">
          <div className="brand-group">
            <button
              type="button"
              className="brand-btn"
              aria-label="BeTogether Kembali ke Beranda"
              onClick={() => { if (room) leaveRoom(); }}
            >
              <span className="brand-mark"><BeIcon name="heartPair" size={22} /></span>
              <span className="brand-wordmark">BeTogether</span>
            </button>

            {room && mode === 'remote' && (
              <span className="room-pill">
                <span className={`status-dot ${connected ? '' : 'offline'}`} aria-hidden="true" />
                <span className="room-code-label">KODE:</span>
                <strong className="room-code-val">{room.code}</strong>
                <button type="button" className="icon-btn-sm" aria-label="Salin kode room" title="Salin kode room" onClick={copyCode}>
                  <BeIcon name="copy" size={16} />
                </button>
              </span>
            )}
          </div>

          <div className="topbar-actions">
            {room && (
              <div className="scoreboard-mini" aria-live="polite">
                <span className="score-chip host-chip">
                  <BeIcon name="crown" size={16} />
                  <span>{getPlayerName('host')}</span>: <strong>{room.scores?.host || 0}</strong>
                </span>
                <span aria-hidden="true">/</span>
                <span className="score-chip guest-chip">
                  <span>{getPlayerName('guest')}</span>: <strong>{room.scores?.guest || 0}</strong>
                </span>
              </div>
            )}

            {room && mode === 'remote' && (
              <>
                <button
                  type="button"
                  className={`btn ${micOn ? 'btn-primary' : 'btn-ghost'}`}
                  aria-label={micOn ? 'Matikan mikrofon' : 'Nyalakan mikrofon untuk ngobrol'}
                  aria-pressed={micOn}
                  onClick={toggleMic}
                  title={partnerMic ? 'Mikrofon pasangan aktif' : 'Obrolan suara'}
                >
                  <BeIcon name={micOn ? 'mic' : 'micOff'} />
                  <span className="btn-label-hide-sm">{micOn ? 'Mic Aktif' : 'Mic'}</span>
                </button>
                <button
                  type="button"
                  className="btn btn-ghost"
                  aria-label="Buka obrolan room"
                  aria-expanded={chatOpen}
                  onClick={() => setChatOpen(!chatOpen)}
                >
                  <BeIcon name="chat" />
                  <span className="btn-label-hide-sm">Obrolan</span>
                  {unreadChat > 0 && <span className="unread-badge">{unreadChat}</span>}
                </button>
              </>
            )}

            <button
              type="button"
              className="btn btn-ghost"
              aria-label={muted ? 'Nyalakan efek suara' : 'Bisukan efek suara'}
              aria-pressed={!muted}
              onClick={() => {
                const next = setSoundMuted(!muted);
                setMuted(next);
                if (!next) playSound('ping');
              }}
            >
              <BeIcon name={muted ? 'volumeOff' : 'volumeOn'} />
              <span className="btn-label-hide-sm">{muted ? 'Bisu' : 'Suara'}</span>
            </button>

            <button
              type="button"
              className="btn btn-ghost"
              aria-label="Ganti tema malam atau terang"
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
            >
              <BeIcon name={theme === 'dark' ? 'sun' : 'moon'} />
              <span className="btn-label-hide-sm">{theme === 'dark' ? 'Siang' : 'Malam'}</span>
            </button>
          </div>
        </div>
      </header>

      <main id="main-content" className="app-main" role="main">
        {alert && (
          <div className="alert-banner" role="alert" aria-live="assertive">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
              <BeIcon name="alert" />
              <span>{alert}</span>
            </span>
            <button type="button" className="icon-btn-sm" aria-label="Tutup pemberitahuan" onClick={() => setAlert('')}>
              <BeIcon name="close" size={16} />
            </button>
          </div>
        )}

        {!room && <EntryView />}
        {room && !room.currentGameId && <LobbyView />}
        {room && room.currentGameId && <GameArena />}
      </main>

      <ChatDrawer />
      <audio ref={remoteAudioRef} autoPlay playsInline style={{ display: 'none' }} />
    </>
  );
}

export default function App() {
  return (
    <RoomProvider>
      <AppShell />
    </RoomProvider>
  );
}
