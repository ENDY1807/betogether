import React, { useState, useRef, useEffect } from 'react';
import BeIcon from './BeIcon';
import { useRoom } from '../context/RoomContext';

export default function ChatDrawer() {
  const { chatOpen, setChatOpen, chatMessages, sendChat, role } = useRoom();
  const [text, setText] = useState('');
  const listRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (chatOpen && inputRef.current) inputRef.current.focus();
  }, [chatOpen]);

  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [chatMessages, chatOpen]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && chatOpen) setChatOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [chatOpen, setChatOpen]);

  if (!chatOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    sendChat(text.trim());
    setText('');
  };

  return (
    <aside className="chat-drawer" aria-label="Obrolan Pasangan" role="dialog" aria-modal="false">
      <div className="chat-header">
        <h2 className="chat-title">Obrolan Room</h2>
        <button type="button" className="icon-btn-sm" aria-label="Tutup obrolan" onClick={() => setChatOpen(false)}>
          <BeIcon name="close" size={16} />
        </button>
      </div>
      <div ref={listRef} className="chat-messages" aria-live="polite">
        {chatMessages.length === 0 ? (
          <p className="muted-note">Belum ada pesan. Sapa pasanganmu di sini.</p>
        ) : (
          chatMessages.map((m, idx) => (
            <div key={idx} className={`chat-msg ${m.fromRole === role ? 'mine' : ''}`}>
              <span className="chat-msg-author">{m.senderName}</span>
              <span>{m.text}</span>
            </div>
          ))
        )}
      </div>
      <form className="chat-form" onSubmit={handleSubmit}>
        <label htmlFor="chat-input" className="sr-only">Tulis pesan</label>
        <input
          ref={inputRef}
          type="text"
          id="chat-input"
          className="form-input"
          maxLength={240}
          placeholder="Tulis pesan..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          autoComplete="off"
        />
        <button type="submit" className="btn btn-primary">Kirim</button>
      </form>
    </aside>
  );
}
