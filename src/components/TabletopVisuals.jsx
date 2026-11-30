import React from 'react';

// Authentic UNO Card (matching reference screenshot)
export function UnoCard({ color, val, onClick, disabled, className = '' }) {
  const isWild = color === 'wild';
  return (
    <button
      type="button"
      className={`uno-card-real ${color} ${className}`}
      disabled={disabled}
      onClick={onClick}
      aria-label={`Kartu UNO ${color} ${val}`}
    >
      <span className="uno-card-corner tl">{val}</span>
      <span className="uno-card-diamond">
        {isWild ? (
          <svg width="28" height="28" viewBox="0 0 24 24" style={{ transform: 'rotate(18deg)' }} aria-hidden="true">
            <rect x="2" y="2" width="9" height="9" rx="1.5" fill="#E11D48" />
            <rect x="13" y="2" width="9" height="9" rx="1.5" fill="#2563EB" />
            <rect x="2" y="13" width="9" height="9" rx="1.5" fill="#F59E0B" />
            <rect x="13" y="13" width="9" height="9" rx="1.5" fill="#16A34A" />
            <text x="12" y="15" textAnchor="middle" fill="#FFFFFF" fontSize="8" fontWeight="800" stroke="#000" strokeWidth="0.6">{val === '+4' ? '+4' : 'W'}</text>
          </svg>
        ) : (
          <span className="uno-card-center-val">{val}</span>
        )}
      </span>
      <span className="uno-card-corner br">{val}</span>
    </button>
  );
}

// UNO Face-Down Deck / Opponent Card Back
export function UnoCardBack({ onClick, disabled, label }) {
  const inner = (
    <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '72%', height: '56%', transform: 'rotate(-18deg)', borderRadius: 6, background: '#18181D', border: '1.5px solid #F59E0B' }}>
      <svg width="24" height="24" viewBox="0 0 24 24" style={{ transform: 'rotate(18deg)' }} aria-hidden="true">
        <rect x="2" y="2" width="9" height="9" rx="1" fill="#E11D48" />
        <rect x="13" y="2" width="9" height="9" rx="1" fill="#2563EB" />
        <rect x="2" y="13" width="9" height="9" rx="1" fill="#F59E0B" />
        <rect x="13" y="13" width="9" height="9" rx="1" fill="#16A34A" />
      </svg>
    </span>
  );
  if (onClick) {
    return (
      <button type="button" className="uno-card-real wild" disabled={disabled} onClick={onClick} aria-label={label || 'Ambil kartu UNO'} style={{ background: 'repeating-linear-gradient(135deg, #18181D 0px, #18181D 4px, #24242C 4px, #24242C 8px)' }}>
        {inner}
      </button>
    );
  }
  return <div className="uno-back-card" aria-hidden="true">{inner}</div>;
}

// Real 3D CSS Pip Dice Face (1-6, no number text, supports rolling state)
const PIP_POSITIONS = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8]
};

export function DiceFace({ value = 1, rolling = false }) {
  const active = PIP_POSITIONS[value] || [4];
  return (
    <div
      className={`dice-cube ${rolling ? 'rolling' : 'anim-pop'}`}
      role="img"
      aria-label={`Dadu menunjukkan angka ${value}`}
    >
      {Array.from({ length: 9 }, (_, idx) => (
        <span
          key={idx}
          className={active.includes(idx) ? `dice-pip ${value === 1 ? 'one' : ''}` : ''}
        />
      ))}
    </div>
  );
}

// Playing Card with Real SVG Suit
export function SuitCard({ suit = 'Hati', val = 'A', hidden = false, onClick, disabled }) {
  const isRed = suit === 'Hati' || suit === 'Wajik';
  const suitSvg = {
    Hati: <path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z" fill="currentColor" />,
    Wajik: <polygon points="12 3 20 12 12 21 4 12" fill="currentColor" />,
    Sekop: <path d="M12 3C7 9 4 12 4 15a4 4 0 0 0 7 2.5L9.5 21h5L13 17.5A4 4 0 0 0 20 15c0-3-3-6-8-12z" fill="currentColor" />,
    Keriting: <path d="M12 3a3.5 3.5 0 0 0-3 5.3A3.5 3.5 0 1 0 10.5 15l-1 5h5l-1-5a3.5 3.5 0 1 0 1.5-6.7A3.5 3.5 0 0 0 12 3z" fill="currentColor" />
  }[suit];

  if (hidden) {
    return (
      <div className="real-suit-card" style={{ background: 'repeating-linear-gradient(135deg, #272230 0px, #272230 4px, #352E42 4px, #352E42 8px)', borderColor: '#FAF5F7', alignItems: 'center', justifyContent: 'center', color: '#E5A95C' }}>
        <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="6" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
      </div>
    );
  }

  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag type={onClick ? 'button' : undefined} className={`real-suit-card ${isRed ? 'red' : ''} anim-pop`} onClick={onClick} disabled={disabled}>
      <span style={{ fontSize: '0.82rem', lineHeight: 1, alignSelf: 'flex-start' }}>{val}</span>
      <svg width="22" height="22" viewBox="0 0 24 24" style={{ alignSelf: 'center' }} aria-hidden="true">{suitSvg}</svg>
      <span style={{ fontSize: '0.82rem', lineHeight: 1, alignSelf: 'flex-end', transform: 'rotate(180deg)' }}>{val}</span>
    </Tag>
  );
}

// Domino Tile with Real Pip Dots (0-6) and Horizontal/Vertical orientation
export function DominoTile({ a, b, orientation = 'horizontal', onClick, onPointerDown, onKeyDown, disabled, style, title }) {
  const half = (n) => {
    const coords = {
      0: [], 1: [[10, 10]], 2: [[5, 5], [15, 15]], 3: [[5, 5], [10, 10], [15, 15]],
      4: [[5, 5], [15, 5], [5, 15], [15, 15]], 5: [[5, 5], [15, 5], [10, 10], [5, 15], [15, 15]],
      6: [[5, 4.5], [15, 4.5], [5, 10], [15, 10], [5, 15.5], [15, 15.5]]
    }[n] || [];
    return (
      <svg width="22" height="22" viewBox="0 0 20 20" aria-hidden="true">
        {coords.map(([cx, cy], i) => <circle key={i} cx={cx} cy={cy} r="1.8" fill="#18181B" />)}
      </svg>
    );
  };
  const interactive = Boolean(onClick || onPointerDown);
  const Tag = interactive ? 'button' : 'div';
  const isVert = orientation === 'vertical';
  return (
    <Tag
      type={interactive ? 'button' : undefined}
      className="domino-tile-btn anim-pop"
      onClick={onClick}
      onPointerDown={onPointerDown}
      onKeyDown={onKeyDown}
      disabled={interactive ? disabled : undefined}
      style={{ flexDirection: isVert ? 'column' : 'row', ...style }}
      title={title}
      aria-label={`Domino ${a} dan ${b} (${orientation})`}
    >
      {half(a)}
      <span style={isVert ? { width: 22, height: 1.5, background: '#9CA3AF' } : { width: 1.5, height: 22, background: '#9CA3AF' }} />
      {half(b)}
    </Tag>
  );
}
