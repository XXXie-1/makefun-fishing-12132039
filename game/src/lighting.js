
import { clamp, mixColor } from './math.js';

const KEYS = [
  {
    t: 300,
    skyTop: '#18243c',
    skyMid: '#4c5369',
    skyBottom: '#c07e70',
    horizon: '#e2a27e',
    waterTop: '#5d6670',
    waterDeep: '#142c33',
    waterGlow: '#e1a07a',
    mountainFar: '#5e6670',
    mountainNear: '#263b3e',
    foreground: '#172d2c',
    sun: '#ffd2a0',
    haze: '#d8a381',
    stars: 0.75,
    ambient: 0.45,
  },
  {
    t: 390,
    skyTop: '#314b6a',
    skyMid: '#8c8292',
    skyBottom: '#efb482',
    horizon: '#ffd7a6',
    waterTop: '#87918e',
    waterDeep: '#264850',
    waterGlow: '#f4c58f',
    mountainFar: '#76848a',
    mountainNear: '#374e4c',
    foreground: '#213a34',
    sun: '#ffe0a6',
    haze: '#efc8a0',
    stars: 0.18,
    ambient: 0.18,
  },
  {
    t: 540,
    skyTop: '#6ba0be',
    skyMid: '#a9c8cc',
    skyBottom: '#e8dfc3',
    horizon: '#f6e9c9',
    waterTop: '#7ba0a0',
    waterDeep: '#2a5960',
    waterGlow: '#d9e0c9',
    mountainFar: '#8da4a5',
    mountainNear: '#4d6862',
    foreground: '#29473c',
    sun: '#fff2c6',
    haze: '#dbe5d9',
    stars: 0,
    ambient: 0,
  },
  {
    t: 780,
    skyTop: '#4c91b8',
    skyMid: '#8bc5d2',
    skyBottom: '#cfe2dc',
    horizon: '#e9ecd8',
    waterTop: '#5c929b',
    waterDeep: '#1f4d58',
    waterGlow: '#d8e5d6',
    mountainFar: '#7e9fa2',
    mountainNear: '#3f5f5a',
    foreground: '#24453b',
    sun: '#fff4cf',
    haze: '#d9e8e0',
    stars: 0,
    ambient: 0,
  },
  {
    t: 930,
    skyTop: '#55819e',
    skyMid: '#a9c0c0',
    skyBottom: '#e6d5b2',
    horizon: '#f1dcb1',
    waterTop: '#758d8c',
    waterDeep: '#2b5258',
    waterGlow: '#e6d3aa',
    mountainFar: '#879b97',
    mountainNear: '#48635c',
    foreground: '#294a3d',
    sun: '#ffe9b6',
    haze: '#e3d9c1',
    stars: 0,
    ambient: 0.03,
  },
  {
    t: 1080,
    skyTop: '#405c7b',
    skyMid: '#9a8a89',
    skyBottom: '#f0b16f',
    horizon: '#ffd58f',
    waterTop: '#9a8874',
    waterDeep: '#3a5359',
    waterGlow: '#f2c374',
    mountainFar: '#7b8581',
    mountainNear: '#3b5650',
    foreground: '#213f37',
    sun: '#ffd27a',
    haze: '#efc58b',
    stars: 0.04,
    ambient: 0.08,
  },
  {
    t: 1170,
    skyTop: '#2a3552',
    skyMid: '#6e6478',
    skyBottom: '#d08062',
    horizon: '#eda77a',
    waterTop: '#746a72',
    waterDeep: '#263d48',
    waterGlow: '#e8a16e',
    mountainFar: '#5d6870',
    mountainNear: '#293f40',
    foreground: '#192f31',
    sun: '#ffb06b',
    haze: '#d79678',
    stars: 0.34,
    ambient: 0.22,
  },
  {
    t: 1260,
    skyTop: '#151e34',
    skyMid: '#3b3d56',
    skyBottom: '#8a5d60',
    horizon: '#bc7b6a',
    waterTop: '#48545d',
    waterDeep: '#122a33',
    waterGlow: '#b67d68',
    mountainFar: '#3d4c57',
    mountainNear: '#1b3036',
    foreground: '#122628',
    sun: '#f6a275',
    haze: '#9d6f6b',
    stars: 0.9,
    ambient: 0.46,
  },
];

const COLOR_KEYS = [
  'skyTop',
  'skyMid',
  'skyBottom',
  'horizon',
  'waterTop',
  'waterDeep',
  'waterGlow',
  'mountainFar',
  'mountainNear',
  'foreground',
  'sun',
  'haze',
];
const NUMBER_KEYS = ['stars', 'ambient'];

function frameAt(timeMin) {
  const minute = clamp(timeMin, KEYS[0].t, KEYS[KEYS.length - 1].t);
  let low = KEYS[0];
  let high = KEYS[KEYS.length - 1];
  for (let index = 0; index < KEYS.length - 1; index += 1) {
    if (minute >= KEYS[index].t && minute <= KEYS[index + 1].t) {
      low = KEYS[index];
      high = KEYS[index + 1];
      break;
    }
  }
  const t = high.t === low.t ? 0 : (minute - low.t) / (high.t - low.t);
  const out = {};
  for (const key of COLOR_KEYS) out[key] = mixColor(low[key], high[key], t);
  for (const key of NUMBER_KEYS) out[key] = low[key] + (high[key] - low[key]) * t;
  out.timeMin = minute;
  return out;
}

export function lightingAt(timeMin) {
  const light = frameAt(timeMin);
  const progress = clamp((timeMin - 360) / (1260 - 360), 0, 1);
  const arc = Math.sin(progress * Math.PI);
  light.sunX = 190 + progress * 900;
  light.sunY = 372 - arc * 246;
  light.sunVisible = timeMin < 1200;
  light.sunGlow = clamp(0.34 + arc * 0.5, 0.22, 0.82);
  light.reflectionX = light.sunX;
  light.dusk = timeMin > 1020;
  return light;
}