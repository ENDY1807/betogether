let audioCtx = null;
let muted = false;

try {
  muted = localStorage.getItem('betogether_muted') === '1';
} catch {
  muted = false;
}

function getCtx() {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function isSoundMuted() {
  return muted;
}

export function setSoundMuted(next) {
  muted = !!next;
  try {
    localStorage.setItem('betogether_muted', muted ? '1' : '0');
  } catch {
    // ignore storage errors
  }
  return muted;
}

function tone(ctx, { freq, endFreq, type = 'sine', start = 0, duration = 0.1, gain = 0.14 }) {
  const now = ctx.currentTime + start;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq && endFreq !== freq) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
  }
  amp.gain.setValueAtTime(0.0001, now);
  amp.gain.linearRampToValueAtTime(gain, now + Math.min(0.015, duration * 0.25));
  amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(amp);
  amp.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

function noiseBurst(ctx, { start = 0, duration = 0.06, gain = 0.08, highpass = 1200 }) {
  const now = ctx.currentTime + start;
  const bufferSize = Math.max(1, Math.floor(ctx.sampleRate * duration));
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.setValueAtTime(highpass, now);
  const amp = ctx.createGain();
  amp.gain.setValueAtTime(gain, now);
  amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  src.connect(filter);
  filter.connect(amp);
  amp.connect(ctx.destination);
  src.start(now);
}

export function playSound(kind) {
  if (muted) return;
  const ctx = getCtx();
  if (!ctx) return;

  try {
    switch (kind) {
      case 'click':
        tone(ctx, { freq: 520, endFreq: 340, type: 'triangle', duration: 0.055, gain: 0.09 });
        break;
      case 'piece':
        tone(ctx, { freq: 210, endFreq: 115, type: 'triangle', duration: 0.09, gain: 0.18 });
        tone(ctx, { freq: 420, endFreq: 280, type: 'sine', start: 0.01, duration: 0.05, gain: 0.07 });
        break;
      case 'capture':
        tone(ctx, { freq: 260, endFreq: 95, type: 'sawtooth', duration: 0.12, gain: 0.13 });
        noiseBurst(ctx, { duration: 0.07, gain: 0.1, highpass: 900 });
        break;
      case 'card':
        noiseBurst(ctx, { duration: 0.065, gain: 0.11, highpass: 1800 });
        tone(ctx, { freq: 380, endFreq: 560, type: 'triangle', start: 0.01, duration: 0.06, gain: 0.08 });
        break;
      case 'dice':
        for (let i = 0; i < 4; i++) {
          tone(ctx, { freq: 320 + i * 75, endFreq: 210, type: 'square', start: i * 0.055, duration: 0.04, gain: 0.05 });
          noiseBurst(ctx, { start: i * 0.055, duration: 0.035, gain: 0.06, highpass: 1500 });
        }
        break;
      case 'flip':
        tone(ctx, { freq: 340, endFreq: 620, type: 'sine', duration: 0.08, gain: 0.09 });
        break;
      case 'ping':
        tone(ctx, { freq: 660, type: 'sine', duration: 0.12, gain: 0.1 });
        tone(ctx, { freq: 880, type: 'sine', start: 0.08, duration: 0.16, gain: 0.1 });
        break;
      case 'tick':
        tone(ctx, { freq: 780, endFreq: 640, type: 'sine', duration: 0.04, gain: 0.06 });
        break;
      case 'error':
        tone(ctx, { freq: 190, endFreq: 135, type: 'sawtooth', duration: 0.15, gain: 0.1 });
        break;
      case 'win': {
        const notes = [523.25, 659.25, 783.99, 1046.5];
        notes.forEach((n, idx) => {
          tone(ctx, {
            freq: n,
            type: 'triangle',
            start: idx * 0.09,
            duration: idx === notes.length - 1 ? 0.42 : 0.16,
            gain: 0.15
          });
        });
        break;
      }
      case 'lose': {
        const notes = [392.0, 349.23, 311.13, 261.63];
        notes.forEach((n, idx) => {
          tone(ctx, {
            freq: n,
            type: 'triangle',
            start: idx * 0.12,
            duration: idx === notes.length - 1 ? 0.4 : 0.18,
            gain: 0.13
          });
        });
        break;
      }
      case 'draw':
        tone(ctx, { freq: 440, type: 'triangle', duration: 0.15, gain: 0.11 });
        tone(ctx, { freq: 440, type: 'triangle', start: 0.16, duration: 0.22, gain: 0.1 });
        break;
      default:
        break;
    }
  } catch {
    // ignore Web Audio failures
  }
}
