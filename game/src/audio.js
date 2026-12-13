
export function createAudio() {
  let context = null;
  let master = null;
  let muted = false;

  function unlock() {
    if (!context) {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (!Ctor) return;
      context = new Ctor();
      master = context.createGain();
      master.gain.value = 0.22;
      master.connect(context.destination);
    }
    if (context.state === 'suspended') context.resume();
  }

  function tone(frequency, duration, type = 'sine', volume = 0.2, slide = 0, delay = 0) {
    if (!context || muted) return;
    const start = context.currentTime + delay;
    const osc = context.createOscillator();
    const gain = context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, start);
    if (slide !== 0) osc.frequency.exponentialRampToValueAtTime(Math.max(30, frequency + slide), start + duration);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain);
    gain.connect(master);
    osc.start(start);
    osc.stop(start + duration + 0.03);
  }

  function noise(duration = 0.2, volume = 0.15, frequency = 900, delay = 0) {
    if (!context || muted) return;
    const start = context.currentTime + delay;
    const length = Math.max(1, Math.floor(context.sampleRate * duration));
    const buffer = context.createBuffer(1, length, context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let index = 0; index < length; index += 1) {
      data[index] = (Math.random() * 2 - 1) * (1 - index / length) ** 2;
    }
    const source = context.createBufferSource();
    source.buffer = buffer;
    const filter = context.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = frequency;
    filter.Q.value = 0.9;
    const gain = context.createGain();
    gain.gain.value = volume;
    source.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    source.start(start);
  }

  function play(name) {
    if (!context || muted) return;
    switch (name) {
      case 'pickup':
        tone(220, 0.06, 'sine', 0.12, 30);
        break;
      case 'cast':
        noise(0.18, 0.16, 1700);
        tone(380, 0.14, 'triangle', 0.08, 120);
        break;
      case 'plop':
        tone(190, 0.12, 'sine', 0.18, -65);
        noise(0.1, 0.09, 700);
        break;
      case 'nibble':
        tone(540, 0.035, 'sine', 0.1, -30);
        break;
      case 'tick':
        tone(760, 0.028, 'triangle', 0.07, -40);
        break;
      case 'take':
        noise(0.2, 0.22, 500);
        tone(150, 0.22, 'sine', 0.2, -50);
        break;
      case 'hook':
        noise(0.14, 0.2, 1100);
        tone(290, 0.2, 'sawtooth', 0.09, 210);
        break;
      case 'run':
        tone(120, 0.18, 'sawtooth', 0.08, 90);
        break;
      case 'catch':
        tone(392, 0.22, 'sine', 0.16, 60);
        tone(523, 0.26, 'sine', 0.14, 0, 0.1);
        tone(659, 0.44, 'sine', 0.12, 0, 0.2);
        break;
      case 'coins':
        tone(880, 0.08, 'triangle', 0.12);
        tone(1100, 0.1, 'triangle', 0.1, 0, 0.07);
        tone(1320, 0.16, 'triangle', 0.1, 0, 0.14);
        break;
      case 'snap':
        noise(0.13, 0.26, 2500);
        tone(110, 0.22, 'sawtooth', 0.1, -50);
        break;
      case 'slip':
        tone(190, 0.16, 'sine', 0.12, 90);
        break;
      case 'spook':
        tone(300, 0.12, 'sine', 0.1, -80);
        break;
      case 'miss':
        tone(210, 0.25, 'sine', 0.12, -40);
        break;
      case 'row':
        noise(0.5, 0.08, 350);
        tone(140, 0.4, 'sine', 0.07, -20);
        break;
      case 'dawn':
        tone(196, 0.7, 'sine', 0.07);
        tone(293.7, 0.9, 'sine', 0.05, 0, 0.12);
        tone(392, 1.1, 'sine', 0.035, 0, 0.24);
        break;
      case 'plink':
        tone(1046, 0.12, 'sine', 0.08, -40);
        break;
      default:
        break;
    }
  }

  return {
    unlock,
    play,
    toggleMute() {
      muted = !muted;
      return muted;
    },
    get muted() {
      return muted;
    },
  };
}