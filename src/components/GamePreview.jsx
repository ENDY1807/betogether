import React from 'react';

// Unique bespoke SVG Mini-Preview for EVERY single one of the 60 Mini-Games
export default function GamePreview({ game }) {
  const { id } = game;

  const renderGraphic = () => {
    switch (id) {
      case 'uno':
        return (
          <svg viewBox="0 0 180 86" width="100%" height="86" aria-hidden="true">
            <rect width="180" height="86" rx="8" fill="#0D2235" />
            <g transform="translate(52,14) rotate(-10)">
              <rect width="36" height="54" rx="5" fill="#E11D48" stroke="#fff" strokeWidth="2" />
              <rect x="8" y="13" width="20" height="28" rx="4" fill="#fff" transform="rotate(-15 18 27)" />
              <text x="18" y="33" textAnchor="middle" fill="#18181B" fontSize="16" fontWeight="800">7</text>
            </g>
            <g transform="translate(86,16) rotate(8)">
              <rect width="36" height="54" rx="5" fill="#2563EB" stroke="#fff" strokeWidth="2" />
              <rect x="8" y="13" width="20" height="28" rx="4" fill="#fff" transform="rotate(-15 18 27)" />
              <text x="18" y="33" textAnchor="middle" fill="#18181B" fontSize="13" fontWeight="800">+2</text>
            </g>
          </svg>
        );
      case 'snakes-ladders':
        return (
          <svg viewBox="0 0 180 86" width="100%" height="86" aria-hidden="true">
            <rect width="180" height="86" rx="8" fill="#18141F" />
            {[0,1,2,3].map((r) => [0,1,2,3,4,5].map((c) => (
              <rect key={`${r}-${c}`} x={24 + c * 22} y={8 + r * 18} width="21" height="17" rx="2" fill={(r + c) % 2 === 0 ? '#272033' : '#322536'} />
            )))}
            <line x1="48" y1="68" x2="72" y2="20" stroke="#E5A95C" strokeWidth="2" />
            <line x1="56" y1="68" x2="80" y2="20" stroke="#E5A95C" strokeWidth="2" />
            <line x1="50" y1="54" x2="62" y2="54" stroke="#FDE68A" strokeWidth="1.5" />
            <line x1="58" y1="38" x2="70" y2="38" stroke="#FDE68A" strokeWidth="1.5" />
            <path d="M126 18 C142 32, 108 50, 128 68" fill="none" stroke="#E11D48" strokeWidth="4" strokeLinecap="round" />
            <circle cx="126" cy="18" r="4" fill="#E11D48" />
          </svg>
        );
      case 'chess':
        return (
          <svg viewBox="0 0 180 86" width="100%" height="86" aria-hidden="true">
            <rect width="180" height="86" rx="8" fill="#1B1622" />
            {[0,1,2,3].map((r) => [0,1,2,3].map((c) => (
              <rect key={`${r}-${c}`} x={52 + c * 19} y={5 + r * 19} width="19" height="19" fill={(r + c) % 2 === 0 ? '#E8D5B7' : '#8C6249'} />
            )))}
            <circle cx="80" cy="33" r="5.5" fill="#FAF5F7" stroke="#18181B" strokeWidth="1.2" />
            <path d="M74 41h12l-2-6h-8z" fill="#FAF5F7" stroke="#18181B" strokeWidth="1.2" />
            <circle cx="99" cy="52" r="5.5" fill="#231B24" stroke="#FAF5F7" strokeWidth="1.2" />
            <path d="M93 60h12l-2-6h-8z" fill="#231B24" stroke="#FAF5F7" strokeWidth="1.2" />
          </svg>
        );
      case 'checkers':
        return (
          <svg viewBox="0 0 180 86" width="100%" height="86" aria-hidden="true">
            <rect width="180" height="86" rx="8" fill="#1A1622" />
            {[0,1,2,3].map((r) => [0,1,2,3].map((c) => (
              <rect key={`${r}-${c}`} x={52 + c * 19} y={5 + r * 19} width="19" height="19" fill={(r + c) % 2 === 0 ? '#E8D5B7' : '#6B4C3B'} />
            )))}
            <circle cx="80" cy="33" r="6.5" fill="#C82D50" stroke="#fff" strokeWidth="1.5" />
            <circle cx="99" cy="52" r="6.5" fill="#E5A95C" stroke="#141013" strokeWidth="1.5" />
            <circle cx="118" cy="33" r="6.5" fill="#E5A95C" stroke="#141013" strokeWidth="1.5" />
          </svg>
        );
      case 'ludo':
        return (
          <svg viewBox="0 0 180 86" width="100%" height="86" aria-hidden="true">
            <rect width="180" height="86" rx="8" fill="#16121C" />
            <g transform="translate(52,5)">
              <rect width="76" height="76" rx="4" fill="#FAF8F5" />
              <rect x="0" y="0" width="30" height="30" fill="#DC2626" />
              <rect x="46" y="0" width="30" height="30" fill="#16A34A" />
              <rect x="0" y="46" width="30" height="30" fill="#2563EB" />
              <rect x="46" y="46" width="30" height="30" fill="#EAB308" />
              <rect x="6" y="6" width="18" height="18" fill="#fff" rx="2" />
              <rect x="52" y="52" width="18" height="18" fill="#fff" rx="2" />
              <polygon points="30,30 38,38 30,46" fill="#DC2626" />
              <polygon points="30,30 46,30 38,38" fill="#16A34A" />
              <polygon points="46,30 46,46 38,38" fill="#EAB308" />
              <polygon points="30,46 46,46 38,38" fill="#2563EB" />
            </g>
          </svg>
        );
      case 'mancala':
        return (
          <svg viewBox="0 0 180 86" width="100%" height="86" aria-hidden="true">
            <rect width="180" height="86" rx="8" fill="#181420" />
            <rect x="18" y="18" width="144" height="50" rx="14" fill="#3B2A23" stroke="#E5A95C" strokeWidth="1.5" />
            <rect x="24" y="24" width="16" height="38" rx="8" fill="#1D1512" />
            <rect x="140" y="24" width="16" height="38" rx="8" fill="#1D1512" />
            {[0,1,2,3,4].map((i) => (
              <g key={i}>
                <circle cx={52 + i * 19} cy="33" r="6" fill="#1D1512" />
                <circle cx={52 + i * 19} cy="33" r="2.5" fill="#E5A95C" />
                <circle cx={52 + i * 19} cy="53" r="6" fill="#1D1512" />
                <circle cx={52 + i * 19} cy="53" r="2.5" fill="#C82D50" />
              </g>
            ))}
          </svg>
        );
      case 'domino':
        return (
          <svg viewBox="0 0 180 86" width="100%" height="86" aria-hidden="true">
            <rect width="180" height="86" rx="8" fill="#181420" />
            <g transform="translate(38,26)">
              <rect width="48" height="26" rx="4" fill="#FAF8F5" stroke="#D4D4D8" strokeWidth="1.5" />
              <line x1="24" y1="3" x2="24" y2="23" stroke="#9CA3AF" strokeWidth="1.5" />
              <circle cx="9" cy="9" r="2" fill="#18181B" /><circle cx="15" cy="17" r="2" fill="#18181B" />
              <circle cx="32" cy="8" r="2" fill="#18181B" /><circle cx="40" cy="8" r="2" fill="#18181B" /><circle cx="36" cy="13" r="2" fill="#18181B" /><circle cx="32" cy="18" r="2" fill="#18181B" /><circle cx="40" cy="18" r="2" fill="#18181B" />
            </g>
            <g transform="translate(94,34)">
              <rect width="48" height="26" rx="4" fill="#FAF8F5" stroke="#D4D4D8" strokeWidth="1.5" />
              <line x1="24" y1="3" x2="24" y2="23" stroke="#9CA3AF" strokeWidth="1.5" />
              <circle cx="8" cy="8" r="2" fill="#18181B" /><circle cx="16" cy="8" r="2" fill="#18181B" /><circle cx="12" cy="13" r="2" fill="#18181B" /><circle cx="8" cy="18" r="2" fill="#18181B" /><circle cx="16" cy="18" r="2" fill="#18181B" />
              <circle cx="36" cy="13" r="2.5" fill="#C82D50" />
            </g>
          </svg>
        );
      case 'blackjack':
        return (
          <svg viewBox="0 0 180 86" width="100%" height="86" aria-hidden="true">
            <rect width="180" height="86" rx="8" fill="#12221D" />
            <g transform="translate(52,14) rotate(-8)">
              <rect width="36" height="52" rx="5" fill="#fff" />
              <text x="8" y="18" fill="#C82D50" fontSize="13" fontWeight="800">A</text>
              <path d="M18 35s-5-3-5-7a3 3 0 0 1 5-2 3 3 0 0 1 5 2c0 4-5 7-5 7z" fill="#C82D50" />
            </g>
            <g transform="translate(88,16) rotate(8)">
              <rect width="36" height="52" rx="5" fill="#fff" />
              <text x="8" y="18" fill="#18181B" fontSize="13" fontWeight="800">K</text>
              <circle cx="18" cy="31" r="4.5" fill="#18181B" />
            </g>
            <rect x="128" y="54" width="32" height="20" rx="4" fill="#E5A95C" />
            <text x="144" y="68" textAnchor="middle" fill="#141013" fontSize="11" fontWeight="800">21</text>
          </svg>
        );
      case 'thirty-one':
        return (
          <svg viewBox="0 0 180 86" width="100%" height="86" aria-hidden="true">
            <rect width="180" height="86" rx="8" fill="#1A1523" />
            {['A', 'K', '10'].map((v, i) => (
              <g key={v} transform={`translate(${40 + i * 32}, ${16})`}>
                <rect width="34" height="50" rx="5" fill="#fff" stroke="#E5A95C" strokeWidth="1.5" />
                <text x="7" y="16" fill="#C82D50" fontSize="11" fontWeight="800">{v}</text>
                <polygon points="17,22 23,29 17,36 11,29" fill="#C82D50" />
              </g>
            ))}
          </svg>
        );
      case 'gobblet':
        return (
          <svg viewBox="0 0 180 86" width="100%" height="86" aria-hidden="true">
            <rect width="180" height="86" rx="8" fill="#181420" />
            {[0,1,2].map((r) => [0,1,2].map((c) => (
              <rect key={`${r}-${c}`} x={58 + c * 22} y={11 + r * 22} width="20" height="20" rx="3" fill="#251F30" />
            )))}
            <circle cx="68" cy="21" r="7.5" fill="#C82D50" />
            <circle cx="90" cy="43" r="5.5" fill="#E5A95C" />
            <circle cx="112" cy="65" r="3.5" fill="#C82D50" />
          </svg>
        );
      case 'tictactoe':
        return (
          <svg viewBox="0 0 180 86" width="100%" height="86" aria-hidden="true">
            <rect width="180" height="86" rx="8" fill="#181420" />
            <line x1="76" y1="14" x2="76" y2="72" stroke="#473F57" strokeWidth="2" />
            <line x1="104" y1="14" x2="104" y2="72" stroke="#473F57" strokeWidth="2" />
            <line x1="50" y1="33" x2="130" y2="33" stroke="#473F57" strokeWidth="2" />
            <line x1="50" y1="53" x2="130" y2="53" stroke="#473F57" strokeWidth="2" />
            <path d="M57 18l12 11M69 18l-12 11" stroke="#C82D50" strokeWidth="3" strokeLinecap="round" />
            <circle cx="90" cy="43" r="7" fill="none" stroke="#E5A95C" strokeWidth="3" />
            <path d="M111 58l12 11M123 58l-12 11" stroke="#C82D50" strokeWidth="3" strokeLinecap="round" />
          </svg>
        );
      case 'connect4':
        return (
          <svg viewBox="0 0 180 86" width="100%" height="86" aria-hidden="true">
            <rect width="180" height="86" rx="8" fill="#161320" />
            <rect x="42" y="10" width="96" height="66" rx="6" fill="#232033" stroke="#3B3452" strokeWidth="1.5" />
            {[0,1,2,3].map((r) => [0,1,2,3,4].map((c) => {
              const fill = (r === 3 && c <= 3) ? '#C82D50' : (r >= 2 && c === 1) ? '#E5A95C' : '#0E0B14';
              return <circle key={`${r}-${c}`} cx={54 + c * 18} cy={20 + r * 15} r="5.5" fill={fill} />;
            }))}
          </svg>
        );
      case 'reversi':
        return (
          <svg viewBox="0 0 180 86" width="100%" height="86" aria-hidden="true">
            <rect width="180" height="86" rx="8" fill="#122620" />
            {[0,1,2,3].map((r) => [0,1,2,3].map((c) => (
              <rect key={`${r}-${c}`} x={52 + c * 19} y={5 + r * 19} width="18" height="18" fill="#1B3B31" />
            )))}
            <circle cx="80" cy="33" r="6" fill="#FAF5F7" />
            <circle cx="99" cy="33" r="6" fill="#C82D50" />
            <circle cx="80" cy="52" r="6" fill="#C82D50" />
            <circle cx="99" cy="52" r="6" fill="#FAF5F7" />
          </svg>
        );
      case 'battleship':
        return (
          <svg viewBox="0 0 180 86" width="100%" height="86" aria-hidden="true">
            <rect width="180" height="86" rx="8" fill="#0F1C2E" />
            {[0,1,2,3].map((r) => [0,1,2,3,4].map((c) => (
              <rect key={`${r}-${c}`} x={44 + c * 18} y={8 + r * 18} width="16" height="16" rx="2" fill="#172A45" />
            )))}
            <rect x="62" y="26" width="52" height="16" rx="8" fill="#64748B" />
            <circle cx="88" cy="34" r="5" fill="#E11D48" />
            <circle cx="52" cy="52" r="3" fill="#94A3B8" />
          </svg>
        );
      case 'dots-boxes':
        return (
          <svg viewBox="0 0 180 86" width="100%" height="86" aria-hidden="true">
            <rect width="180" height="86" rx="8" fill="#181420" />
            <rect x="64" y="20" width="26" height="24" fill="rgba(200,45,80,0.28)" />
            <line x1="64" y1="20" x2="90" y2="20" stroke="#C82D50" strokeWidth="3" />
            <line x1="90" y1="20" x2="90" y2="44" stroke="#C82D50" strokeWidth="3" />
            <line x1="64" y1="44" x2="90" y2="44" stroke="#C82D50" strokeWidth="3" />
            <line x1="64" y1="20" x2="64" y2="44" stroke="#C82D50" strokeWidth="3" />
            <line x1="90" y1="44" x2="116" y2="44" stroke="#E5A95C" strokeWidth="3" />
            {[64,90,116].map((x) => [20,44,68].map((y) => <circle key={`${x}-${y}`} cx={x} cy={y} r="3.5" fill="#FAF5F7" />))}
          </svg>
        );
      case 'gomoku':
        return (
          <svg viewBox="0 0 180 86" width="100%" height="86" aria-hidden="true">
            <rect width="180" height="86" rx="8" fill="#231B16" />
            {[20,35,50,65].map((y) => <line key={y} x1="40" y1={y} x2="140" y2={y} stroke="#574437" strokeWidth="1" />)}
            {[50,70,90,110,130].map((x) => <line key={x} x1={x} y1="12" x2={x} y2="74" stroke="#574437" strokeWidth="1" />)}
            {[50,70,90,110].map((x) => <circle key={x} cx={x} cy="35" r="5.5" fill="#FAF5F7" />)}
            <circle cx="90" cy="50" r="5.5" fill="#C82D50" />
            <circle cx="110" cy="50" r="5.5" fill="#C82D50" />
          </svg>
        );
      case 'nim':
        return (
          <svg viewBox="0 0 180 86" width="100%" height="86" aria-hidden="true">
            <rect width="180" height="86" rx="8" fill="#181420" />
            {[0,1,2].map((i) => <circle key={`a-${i}`} cx={72 + i * 18} cy="22" r="6" fill="#E5A95C" />)}
            {[0,1,2,3,4].map((i) => <circle key={`b-${i}`} cx={54 + i * 18} cy="43" r="6" fill="#E5A95C" />)}
            {[0,1,2,3,4,5,6].map((i) => <circle key={`c-${i}`} cx={36 + i * 18} cy="64" r="6" fill="#C82D50" />)}
          </svg>
        );
      case 'mastermind':
        return (
          <svg viewBox="0 0 180 86" width="100%" height="86" aria-hidden="true">
            <rect width="180" height="86" rx="8" fill="#171420" />
            <rect x="34" y="24" width="112" height="38" rx="8" fill="#231E2E" stroke="#3E3650" />
            {['#E11D48', '#2563EB', '#16A34A', '#EAB308'].map((c, i) => <circle key={c} cx={52 + i * 22} cy="43" r="7" fill={c} />)}
            <circle cx="134" cy="38" r="3" fill="#FAF5F7" />
            <circle cx="134" cy="48" r="3" fill="#111111" stroke="#fff" strokeWidth="0.8" />
          </svg>
        );
      case 'rps':
        return (
          <svg viewBox="0 0 180 86" width="100%" height="86" aria-hidden="true">
            <rect width="180" height="86" rx="8" fill="#181420" />
            <circle cx="52" cy="43" r="14" fill="#C82D50" />
            <path d="M84 32l12 22M96 32l-12 22" stroke="#E5A95C" strokeWidth="3.5" strokeLinecap="round" />
            <rect x="116" y="29" width="24" height="28" rx="3" fill="#FAF5F7" />
          </svg>
        );
      case 'finger-guess':
        return (
          <svg viewBox="0 0 180 86" width="100%" height="86" aria-hidden="true">
            <rect width="180" height="86" rx="8" fill="#181420" />
            <text x="54" y="50" textAnchor="middle" fill="#C82D50" fontSize="24" fontWeight="800">3</text>
            <text x="90" y="50" textAnchor="middle" fill="#FAF5F7" fontSize="18" fontWeight="700">+</text>
            <text x="126" y="50" textAnchor="middle" fill="#E5A95C" fontSize="24" fontWeight="800">2</text>
          </svg>
        );
      case 'pictionary':
        return (
          <svg viewBox="0 0 180 86" width="100%" height="86" aria-hidden="true">
            <rect width="180" height="86" rx="8" fill="#1A1622" />
            <rect x="28" y="10" width="90" height="66" rx="6" fill="#FFFFFF" />
            <polygon points="73,22 52,40 94,40" fill="none" stroke="#18181B" strokeWidth="2.5" />
            <rect x="58" y="40" width="30" height="24" fill="none" stroke="#18181B" strokeWidth="2.5" />
            <rect x="126" y="24" width="34" height="28" rx="6" fill="#C82D50" />
            <text x="143" y="44" textAnchor="middle" fill="#fff" fontSize="16" fontWeight="800">?</text>
          </svg>
        );
      case 'shared-canvas':
        return (
          <svg viewBox="0 0 180 86" width="100%" height="86" aria-hidden="true">
            <rect width="180" height="86" rx="8" fill="#1A1622" />
            <rect x="28" y="10" width="124" height="66" rx="6" fill="#FFFFFF" />
            <path d="M44 54 C62 24, 82 60, 102 30" fill="none" stroke="#C82D50" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M98 54 C112 36, 126 52, 138 28" fill="none" stroke="#2563EB" strokeWidth="3.5" strokeLinecap="round" />
          </svg>
        );
      case 'exquisite-corpse':
        return (
          <svg viewBox="0 0 180 86" width="100%" height="86" aria-hidden="true">
            <rect width="180" height="86" rx="8" fill="#1A1622" />
            <rect x="64" y="8" width="52" height="22" fill="#FFFFFF" stroke="#C82D50" strokeWidth="1.5" />
            <rect x="64" y="32" width="52" height="22" fill="#FFFFFF" stroke="#E5A95C" strokeWidth="1.5" />
            <rect x="64" y="56" width="52" height="22" fill="#FFFFFF" stroke="#2563EB" strokeWidth="1.5" />
            <circle cx="90" cy="19" r="6" fill="#18181B" />
            <rect x="82" y="37" width="16" height="12" fill="#18181B" />
            <path d="M84 58v16M96 58v16" stroke="#18181B" strokeWidth="3" />
          </svg>
        );
      case 'speed-sketch':
        return (
          <svg viewBox="0 0 180 86" width="100%" height="86" aria-hidden="true">
            <rect width="180" height="86" rx="8" fill="#1A1622" />
            <rect x="24" y="12" width="88" height="62" rx="6" fill="#FFFFFF" />
            <path d="M44 48 Q68 20 92 48" fill="none" stroke="#C82D50" strokeWidth="3.5" strokeLinecap="round" />
            <circle cx="138" cy="43" r="18" fill="none" stroke="#E5A95C" strokeWidth="3" />
            <text x="138" y="48" textAnchor="middle" fill="#FAF5F7" fontSize="11" fontWeight="800">10s</text>
          </svg>
        );
      case 'one-line-draw':
        return (
          <svg viewBox="0 0 180 86" width="100%" height="86" aria-hidden="true">
            <rect width="180" height="86" rx="8" fill="#1A1622" />
            <rect x="30" y="10" width="120" height="66" rx="6" fill="#FFFFFF" />
            <path d="M55 56 L75 24 L95 56 L50 36 L105 36 L128 52" fill="none" stroke="#E5A95C" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
          </svg>
        );
      case 'blind-draw':
        return (
          <svg viewBox="0 0 180 86" width="100%" height="86" aria-hidden="true">
            <rect width="180" height="86" rx="8" fill="#1A1622" />
            <rect x="22" y="22" width="54" height="26" rx="6" fill="#2A2236" stroke="#E5A95C" />
            <line x1="30" y1="32" x2="66" y2="32" stroke="#FAF5F7" strokeWidth="2" />
            <line x1="30" y1="39" x2="54" y2="39" stroke="#C4B7BE" strokeWidth="2" />
            <rect x="92" y="12" width="66" height="62" rx="6" fill="#FFFFFF" />
            <circle cx="125" cy="43" r="16" fill="none" stroke="#C82D50" strokeWidth="3" />
          </svg>
        );
      case 'pixel-art':
        return (
          <svg viewBox="0 0 180 86" width="100%" height="86" aria-hidden="true">
            <rect width="180" height="86" rx="8" fill="#1A1622" />
            {[
              [1,0],[2,0],[4,0],[5,0],
              [0,1],[1,1],[2,1],[3,1],[4,1],[5,1],[6,1],
              [1,2],[2,2],[3,2],[4,2],[5,2],
              [2,3],[3,3],[4,3],
              [3,4]
            ].map(([c, r], i) => (
              <rect key={i} x={55 + c * 10} y={18 + r * 10} width="9" height="9" fill={r === 1 && c === 1 ? '#FB7185' : '#C82D50'} />
            ))}
          </svg>
        );
      case 'finish-doodle':
        return (
          <svg viewBox="0 0 180 86" width="100%" height="86" aria-hidden="true">
            <rect width="180" height="86" rx="8" fill="#1A1622" />
            <rect x="30" y="10" width="120" height="66" rx="6" fill="#FFFFFF" />
            <path d="M50 48 C70 22, 90 60, 110 34" fill="none" stroke="#18181B" strokeWidth="3" strokeDasharray="4 3" />
            <path d="M110 34 C122 24, 134 40, 126 56" fill="none" stroke="#C82D50" strokeWidth="3.5" strokeLinecap="round" />
          </svg>
        );
      case 'color-match':
        return (
          <svg viewBox="0 0 180 86" width="100%" height="86" aria-hidden="true">
            <rect width="180" height="86" rx="8" fill="#181420" />
            <rect x="36" y="18" width="44" height="50" rx="8" fill="#C82D50" stroke="#fff" strokeWidth="1.5" />
            <rect x="100" y="18" width="44" height="50" rx="8" fill="#D94660" stroke="#E5A95C" strokeWidth="1.5" />
          </svg>
        );
      case 'sliding-puzzle':
        return (
          <svg viewBox="0 0 180 86" width="100%" height="86" aria-hidden="true">
            <rect width="180" height="86" rx="8" fill="#181420" />
            {[1,2,3,4,5,6,7,8].map((n, i) => {
              const r = Math.floor(i / 3), c = i % 3;
              return (
                <g key={n} transform={`translate(${58 + c * 22}, ${11 + r * 22})`}>
                  <rect width="20" height="20" rx="3" fill="#2A2336" stroke="#473D59" />
                  <text x="10" y="14" textAnchor="middle" fill="#FAF5F7" fontSize="10" fontWeight="700">{n}</text>
                </g>
              );
            })}
          </svg>
        );
      case 'hangman':
        return (
          <svg viewBox="0 0 180 86" width="100%" height="86" aria-hidden="true">
            <rect width="180" height="86" rx="8" fill="#181420" />
            <path d="M44 72h40M56 72V16h34v10" stroke="#FAF5F7" strokeWidth="2.5" fill="none" />
            <circle cx="90" cy="34" r="7" stroke="#C82D50" strokeWidth="2.5" fill="none" />
            <line x1="90" y1="41" x2="90" y2="58" stroke="#C82D50" strokeWidth="2.5" />
            <text x="128" y="54" textAnchor="middle" fill="#E5A95C" fontSize="14" fontWeight="800">A _ O</text>
          </svg>
        );
      case 'wordle-duel':
        return (
          <svg viewBox="0 0 180 86" width="100%" height="86" aria-hidden="true">
            <rect width="180" height="86" rx="8" fill="#181420" />
            {['C','I','N','T','A'].map((ch, i) => (
              <g key={ch} transform={`translate(${26 + i * 26}, 26)`}>
                <rect width="22" height="28" rx="4" fill={i === 0 || i === 4 ? '#16A34A' : i === 2 ? '#E5A95C' : '#2C2538'} />
                <text x="11" y="19" textAnchor="middle" fill={i === 2 ? '#141013' : '#FFFFFF'} fontSize="13" fontWeight="800">{ch}</text>
              </g>
            ))}
          </svg>
        );
      case 'word-chain':
        return (
          <svg viewBox="0 0 180 86" width="100%" height="86" aria-hidden="true">
            <rect width="180" height="86" rx="8" fill="#181420" />
            <rect x="20" y="29" width="44" height="26" rx="6" fill="#C82D50" />
            <text x="42" y="46" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="700">CINTA</text>
            <path d="M68 42h10" stroke="#E5A95C" strokeWidth="2" />
            <rect x="82" y="29" width="38" height="26" rx="6" fill="#2A2336" stroke="#E5A95C" />
            <text x="101" y="46" textAnchor="middle" fill="#FAF5F7" fontSize="10" fontWeight="700">API</text>
            <path d="M124 42h10" stroke="#E5A95C" strokeWidth="2" />
            <rect x="138" y="29" width="24" height="26" rx="6" fill="#E5A95C" />
            <text x="150" y="46" textAnchor="middle" fill="#141013" fontSize="10" fontWeight="700">I...</text>
          </svg>
        );
      case 'taboo':
        return (
          <svg viewBox="0 0 180 86" width="100%" height="86" aria-hidden="true">
            <rect width="180" height="86" rx="8" fill="#181420" />
            <rect x="52" y="12" width="76" height="62" rx="6" fill="#261E2E" stroke="#C82D50" strokeWidth="1.5" />
            <text x="90" y="30" textAnchor="middle" fill="#E5A95C" fontSize="12" fontWeight="800">KOPI</text>
            <line x1="62" y1="36" x2="118" y2="36" stroke="#473F57" />
            <text x="90" y="50" textAnchor="middle" fill="#C4B7BE" fontSize="9">HITAM</text>
            <text x="90" y="63" textAnchor="middle" fill="#C4B7BE" fontSize="9">KAFE</text>
            <line x1="66" y1="54" x2="114" y2="54" stroke="#C82D50" strokeWidth="1.5" />
          </svg>
        );
      case 'twenty-questions':
        return (
          <svg viewBox="0 0 180 86" width="100%" height="86" aria-hidden="true">
            <rect width="180" height="86" rx="8" fill="#181420" />
            <circle cx="66" cy="43" r="20" fill="#2A2236" stroke="#E5A95C" strokeWidth="2" />
            <text x="66" y="49" textAnchor="middle" fill="#E5A95C" fontSize="16" fontWeight="800">20</text>
            <rect x="98" y="24" width="48" height="16" rx="4" fill="#16A34A" />
            <text x="122" y="36" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="700">YA</text>
            <rect x="98" y="46" width="48" height="16" rx="4" fill="#C82D50" />
            <text x="122" y="58" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="700">TIDAK</text>
          </svg>
        );
      case 'anagram':
        return (
          <svg viewBox="0 0 180 86" width="100%" height="86" aria-hidden="true">
            <rect width="180" height="86" rx="8" fill="#181420" />
            {['R','O','M','A'].map((ch, i) => (
              <g key={ch} transform={`translate(${38 + i * 27}, ${i % 2 === 0 ? 22 : 34})`}>
                <rect width="22" height="26" rx="4" fill="#2A2336" stroke="#E5A95C" />
                <text x="11" y="18" textAnchor="middle" fill="#FAF5F7" fontSize="12" fontWeight="800">{ch}</text>
              </g>
            ))}
          </svg>
        );
      case 'trivia-general':
        return (
          <svg viewBox="0 0 180 86" width="100%" height="86" aria-hidden="true">
            <rect width="180" height="86" rx="8" fill="#181420" />
            <rect x="34" y="14" width="112" height="16" rx="4" fill="#2A2336" />
            <rect x="34" y="38" width="52" height="16" rx="4" fill="#16A34A" />
            <rect x="94" y="38" width="52" height="16" rx="4" fill="#2A2336" />
            <rect x="34" y="58" width="52" height="16" rx="4" fill="#2A2336" />
            <rect x="94" y="58" width="52" height="16" rx="4" fill="#2A2336" />
          </svg>
        );
      case 'rhyme-battle':
        return (
          <svg viewBox="0 0 180 86" width="100%" height="86" aria-hidden="true">
            <rect width="180" height="86" rx="8" fill="#181420" />
            <rect x="32" y="16" width="116" height="54" rx="6" fill="#241E2E" stroke="#3F3650" />
            <line x1="44" y1="28" x2="124" y2="28" stroke="#FAF5F7" strokeWidth="3" strokeLinecap="round" />
            <line x1="44" y1="40" x2="112" y2="40" stroke="#C4B7BE" strokeWidth="3" strokeLinecap="round" />
            <line x1="44" y1="52" x2="128" y2="52" stroke="#E5A95C" strokeWidth="3" strokeLinecap="round" />
          </svg>
        );
      case 'scattergories':
        return (
          <svg viewBox="0 0 180 86" width="100%" height="86" aria-hidden="true">
            <rect width="180" height="86" rx="8" fill="#181420" />
            <circle cx="50" cy="43" r="20" fill="#C82D50" />
            <text x="50" y="51" textAnchor="middle" fill="#fff" fontSize="22" fontWeight="800">B</text>
            {[22,38,54].map((y) => <rect key={y} x="82" y={y} width="70" height="10" rx="3" fill="#2A2336" />)}
          </svg>
        );
      case 'who-am-i':
        return (
          <svg viewBox="0 0 180 86" width="100%" height="86" aria-hidden="true">
            <rect width="180" height="86" rx="8" fill="#181420" />
            <circle cx="90" cy="46" r="22" fill="#2A2336" stroke="#E5A95C" strokeWidth="2" />
            <rect x="70" y="14" width="40" height="22" rx="4" fill="#C82D50" />
            <text x="90" y="30" textAnchor="middle" fill="#fff" fontSize="14" fontWeight="800">?</text>
          </svg>
        );
      case 'truth-or-dare':
        return (
          <svg viewBox="0 0 180 86" width="100%" height="86" aria-hidden="true">
            <rect width="180" height="86" rx="8" fill="#1B131E" />
            <rect x="34" y="16" width="52" height="54" rx="6" fill="#C82D50" />
            <text x="60" y="47" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="800">TRUTH</text>
            <rect x="94" y="16" width="52" height="54" rx="6" fill="#E5A95C" />
            <text x="120" y="47" textAnchor="middle" fill="#141013" fontSize="10" fontWeight="800">DARE</text>
          </svg>
        );
      case 'partner-quiz':
        return (
          <svg viewBox="0 0 180 86" width="100%" height="86" aria-hidden="true">
            <rect width="180" height="86" rx="8" fill="#1B131E" />
            <circle cx="64" cy="43" r="16" fill="#2C2030" stroke="#C82D50" strokeWidth="2" />
            <circle cx="116" cy="43" r="16" fill="#2C2030" stroke="#E5A95C" strokeWidth="2" />
            <path d="M84 43h12" stroke="#FAF5F7" strokeWidth="2" />
            <polyline points="58,43 62,47 70,39" fill="none" stroke="#FAF5F7" strokeWidth="2" />
            <polyline points="110,43 114,47 122,39" fill="none" stroke="#FAF5F7" strokeWidth="2" />
          </svg>
        );
      case 'would-you-rather':
        return (
          <svg viewBox="0 0 180 86" width="100%" height="86" aria-hidden="true">
            <rect width="180" height="86" rx="8" fill="#1B131E" />
            <rect x="28" y="20" width="54" height="46" rx="6" fill="#2A1C28" stroke="#C82D50" strokeWidth="2" />
            <text x="55" y="48" textAnchor="middle" fill="#FAF5F7" fontSize="16" fontWeight="800">A</text>
            <rect x="98" y="20" width="54" height="46" rx="6" fill="#26201D" stroke="#E5A95C" strokeWidth="2" />
            <text x="125" y="48" textAnchor="middle" fill="#FAF5F7" fontSize="16" fontWeight="800">B</text>
          </svg>
        );
      case 'never-have-i-ever':
        return (
          <svg viewBox="0 0 180 86" width="100%" height="86" aria-hidden="true">
            <rect width="180" height="86" rx="8" fill="#1B131E" />
            <rect x="30" y="28" width="56" height="30" rx="6" fill="#C82D50" />
            <text x="58" y="47" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="700">PERNAH</text>
            <rect x="94" y="28" width="56" height="30" rx="6" fill="#2A2336" stroke="#E5A95C" />
            <text x="122" y="47" textAnchor="middle" fill="#FAF5F7" fontSize="10" fontWeight="700">BELUM</text>
          </svg>
        );
      case 'whos-more-likely':
        return (
          <svg viewBox="0 0 180 86" width="100%" height="86" aria-hidden="true">
            <rect width="180" height="86" rx="8" fill="#1B131E" />
            <circle cx="56" cy="43" r="16" fill="#C82D50" />
            <circle cx="124" cy="43" r="16" fill="#E5A95C" />
            <path d="M78 43h24M96 37l6 6-6 6" stroke="#FAF5F7" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          </svg>
        );
      case 'story-builder':
        return (
          <svg viewBox="0 0 180 86" width="100%" height="86" aria-hidden="true">
            <rect width="180" height="86" rx="8" fill="#1B131E" />
            <rect x="34" y="14" width="112" height="58" rx="6" fill="#241E2E" />
            <line x1="46" y1="28" x2="130" y2="28" stroke="#C82D50" strokeWidth="3.5" strokeLinecap="round" />
            <line x1="46" y1="42" x2="120" y2="42" stroke="#E5A95C" strokeWidth="3.5" strokeLinecap="round" />
            <line x1="46" y1="56" x2="104" y2="56" stroke="#C82D50" strokeWidth="3.5" strokeLinecap="round" />
          </svg>
        );
      case 'love-notes':
        return (
          <svg viewBox="0 0 180 86" width="100%" height="86" aria-hidden="true">
            <rect width="180" height="86" rx="8" fill="#1B131E" />
            <rect x="44" y="18" width="92" height="50" rx="6" fill="#2A1C28" stroke="#E5A95C" strokeWidth="1.5" />
            <polyline points="44,18 90,48 136,18" fill="none" stroke="#E5A95C" strokeWidth="1.5" />
            <path d="M90 54s-7-4.5-7-9.5a3.8 3.8 0 0 1 7-2.4 3.8 3.8 0 0 1 7 2.4c0 5-7 9.5-7 9.5z" fill="#C82D50" />
          </svg>
        );
      case 'tier-list':
        return (
          <svg viewBox="0 0 180 86" width="100%" height="86" aria-hidden="true">
            <rect width="180" height="86" rx="8" fill="#1B131E" />
            {[['S','#C82D50',14],['A','#E5A95C',34],['B','#16A34A',54]].map(([l,c,y]) => (
              <g key={l}>
                <rect x="34" y={y} width="22" height="16" rx="3" fill={c} />
                <text x="45" y={y+12} textAnchor="middle" fill="#fff" fontSize="10" fontWeight="800">{l}</text>
                <rect x="60" y={y} width="86" height="16" rx="3" fill="#261F30" />
              </g>
            ))}
          </svg>
        );
      case 'vibe-check':
        return (
          <svg viewBox="0 0 180 86" width="100%" height="86" aria-hidden="true">
            <rect width="180" height="86" rx="8" fill="#1B131E" />
            <path d="M46 56 A44 44 0 0 1 134 56" fill="none" stroke="#2D2438" strokeWidth="8" strokeLinecap="round" />
            <path d="M46 56 A44 44 0 0 1 116 26" fill="none" stroke="#E5A95C" strokeWidth="8" strokeLinecap="round" />
            <circle cx="90" cy="56" r="6" fill="#C82D50" />
          </svg>
        );
      case 'date-roulette':
        return (
          <svg viewBox="0 0 180 86" width="100%" height="86" aria-hidden="true">
            <rect width="180" height="86" rx="8" fill="#1B131E" />
            {[0,1,2].map((i) => (
              <rect key={i} x={32 + i * 40} y="20" width="34" height="46" rx="5" fill="#261E2E" stroke="#E5A95C" strokeWidth="1.5" />
            ))}
            <circle cx="49" cy="43" r="6" fill="#C82D50" />
            <polygon points="89,36 95,48 83,48" fill="#E5A95C" />
            <rect x="123" y="37" width="12" height="12" rx="2" fill="#16A34A" />
          </svg>
        );
      case 'reaction-duel':
        return (
          <svg viewBox="0 0 180 86" width="100%" height="86" aria-hidden="true">
            <rect width="180" height="86" rx="8" fill="#14201B" />
            <circle cx="90" cy="43" r="24" fill="#16A34A" />
            <text x="90" y="48" textAnchor="middle" fill="#fff" fontSize="12" fontWeight="800">TAP!</text>
          </svg>
        );
      case 'memory-match':
        return (
          <svg viewBox="0 0 180 86" width="100%" height="86" aria-hidden="true">
            <rect width="180" height="86" rx="8" fill="#171420" />
            {[0,1,2,3].map((i) => (
              <rect key={i} x={34 + i * 30} y="22" width="24" height="38" rx="4" fill={i === 1 || i === 3 ? '#C82D50' : '#282136'} stroke="#473D59" />
            ))}
          </svg>
        );
      case 'minesweeper':
        return (
          <svg viewBox="0 0 180 86" width="100%" height="86" aria-hidden="true">
            <rect width="180" height="86" rx="8" fill="#171420" />
            {[0,1,2].map((r) => [0,1,2].map((c) => (
              <rect key={`${r}-${c}`} x={58 + c * 22} y={11 + r * 22} width="20" height="20" rx="3" fill={r === 1 && c === 1 ? '#C82D50' : '#282136'} />
            )))}
            <text x="68" y="25" textAnchor="middle" fill="#E5A95C" fontSize="11" fontWeight="800">1</text>
            <circle cx="90" cy="43" r="5" fill="#111" />
          </svg>
        );
      case 'number-guess':
        return (
          <svg viewBox="0 0 180 86" width="100%" height="86" aria-hidden="true">
            <rect width="180" height="86" rx="8" fill="#171420" />
            <text x="90" y="50" textAnchor="middle" fill="#E5A95C" fontSize="22" fontWeight="800">1..100</text>
          </svg>
        );
      case 'math-blitz':
        return (
          <svg viewBox="0 0 180 86" width="100%" height="86" aria-hidden="true">
            <rect width="180" height="86" rx="8" fill="#171420" />
            <text x="90" y="50" textAnchor="middle" fill="#FAF5F7" fontSize="20" fontWeight="800">12 x 4 = ?</text>
          </svg>
        );
      case 'typing-race':
        return (
          <svg viewBox="0 0 180 86" width="100%" height="86" aria-hidden="true">
            <rect width="180" height="86" rx="8" fill="#171420" />
            <rect x="28" y="26" width="124" height="12" rx="6" fill="#2A2336" />
            <rect x="28" y="26" width="96" height="12" rx="6" fill="#C82D50" />
            <rect x="28" y="48" width="124" height="12" rx="6" fill="#2A2336" />
            <rect x="28" y="48" width="74" height="12" rx="6" fill="#E5A95C" />
          </svg>
        );
      case 'blind-timer':
        return (
          <svg viewBox="0 0 180 86" width="100%" height="86" aria-hidden="true">
            <rect width="180" height="86" rx="8" fill="#171420" />
            <circle cx="90" cy="43" r="24" fill="none" stroke="#E5A95C" strokeWidth="3" />
            <text x="90" y="48" textAnchor="middle" fill="#FAF5F7" fontSize="13" fontWeight="800">10.00s</text>
          </svg>
        );
      case 'simon-says':
        return (
          <svg viewBox="0 0 180 86" width="100%" height="86" aria-hidden="true">
            <rect width="180" height="86" rx="8" fill="#17131E" />
            <path d="M90 43 L62 43 A28 28 0 0 1 90 15 Z" fill="#C82D50" />
            <path d="M90 43 L90 15 A28 28 0 0 1 118 43 Z" fill="#16A34A" />
            <path d="M90 43 L62 43 A28 28 0 0 0 90 71 Z" fill="#2563EB" />
            <path d="M90 43 L90 71 A28 28 0 0 0 118 43 Z" fill="#E5A95C" />
            <circle cx="90" cy="43" r="9" fill="#17131E" />
          </svg>
        );
      case 'whack-target':
        return (
          <svg viewBox="0 0 180 86" width="100%" height="86" aria-hidden="true">
            <rect width="180" height="86" rx="8" fill="#171420" />
            {[0,1,2].map((r) => [0,1,2].map((c) => (
              <rect key={`${r}-${c}`} x={58 + c * 22} y={11 + r * 22} width="20" height="20" rx="3" fill={r === 1 && c === 1 ? '#E5A95C' : '#282136'} />
            )))}
            <polygon points="92,35 85,44 90,44 88,51 95,42 90,42" fill="#141013" />
          </svg>
        );
      case 'high-low-dice':
      default:
        return (
          <svg viewBox="0 0 180 86" width="100%" height="86" aria-hidden="true">
            <rect width="180" height="86" rx="8" fill="#171420" />
            <rect x="48" y="25" width="34" height="34" rx="6" fill="#FFFFFF" />
            <circle cx="57" cy="34" r="3" fill="#111" /><circle cx="73" cy="34" r="3" fill="#111" />
            <circle cx="57" cy="50" r="3" fill="#111" /><circle cx="73" cy="50" r="3" fill="#111" />
            <path d="M104 36l10-10 10 10M104 50l10 10 10-10" stroke="#E5A95C" strokeWidth="3" fill="none" strokeLinecap="round" />
          </svg>
        );
    }
  };

  return (
    <div style={{ borderRadius: 10, overflow: 'hidden', border: '1px solid var(--border)', background: '#14101B' }}>
      {renderGraphic()}
    </div>
  );
}
