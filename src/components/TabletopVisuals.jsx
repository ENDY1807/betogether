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


// Congklak / Mancala Seashell SVG Icon
export function ShellIcon({ size = 14, color = '#FAF5F7' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" style={{ display: 'block', flexShrink: 0 }}>
      <path
        d="M12 3C7 3 3 7.5 3 13c0 3.5 3.5 7 9 7s9-3.5 9-7c0-5.5-4-10-9-10z"
        fill={color}
        stroke="#2A2026"
        strokeWidth="1.5"
      />
      <path d="M12 4v15M8 5.5L11 19M16 5.5L13 19" stroke="#2A2026" strokeWidth="1" opacity="0.65" />
    </svg>
  );
}

// Nim Stone SVG Icon
export function StoneIcon({ size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className="anim-pop">
      <ellipse cx="12" cy="13" rx="9" ry="7" fill="#C69254" stroke="#2A2026" strokeWidth="1.5" />
      <ellipse cx="9.5" cy="10.5" rx="3.5" ry="2" fill="#FDE68A" opacity="0.6" />
    </svg>
  );
}

// Rock-Paper-Scissors SVG Icons
export function RpsIcon({ type, size = 22 }) {
  if (type === 'Batu') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 3a8.5 8.5 0 0 0-8.5 8.5c0 4.5 3.5 8.5 8.5 8.5s8.5-3.5 8.5-8C20.5 7 16.5 3 12 3z" opacity="0.9" />
      </svg>
    );
  }
  if (type === 'Gunting') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="6" cy="6" r="3" />
        <circle cx="6" cy="18" r="3" />
        <line x1="20" y1="4" x2="8.12" y2="15.88" />
        <line x1="14.47" y1="14.48" x2="20" y2="20" />
        <line x1="8.12" y1="8.12" x2="12" y2="12" />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
    </svg>
  );
}


// Battleship SVG Icon
export function ShipIcon({ size = 20, color = 'currentColor' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 17l2.5 3h15L22 17H2z" fill={color} fillOpacity="0.3" />
      <path d="M5 17V11h10l3 6" />
      <path d="M9 11V7h4v4" />
    </svg>
  );
}
