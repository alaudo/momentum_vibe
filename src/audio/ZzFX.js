'use strict';
export let zzfxVolume = 0.5;

// ZzFX - Zuper Zmall Audio Library
// MIT License - Copyright 2019 Frank Force
let zzfxX = null;

function getAudioContext() {
  if (!zzfxX) {
    try {
      zzfxX = new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) {
      return null;
    }
  }
  return zzfxX;
}

export function zzfx(
  volume = 1, randomness = 0.05, frequency = 220, attack = 0, sustain = 0,
  release = 0.1, shape = 0, shapeCurve = 1, slide = 0, deltaSlide = 0,
  pitchJump = 0, pitchJumpTime = 0, repeatTime = 0, noise = 0, modulation = 0,
  bitCrush = 0, delay = 0, sustainVolume = 1, decay = 0, tremolo = 0
) {
  const ctx = getAudioContext();
  if (!ctx) return null;

  const sampleRate = 44100;
  let startSlide = slide /= 500 * Math.PI ** 2;
  let startFrequency = frequency *= (1 + randomness * 2 * Math.random() - randomness) * Math.PI ** 2 / sampleRate;
  const b = [];
  let t = 0, tm = 0, i = 0, j = 1, r = 0, c = 0, s = 0;
  let length = attack = (attack * sampleRate + 9) | 0;
  const sustainEnd = (sustain * sampleRate) | 0;
  const releaseEnd = (release * sampleRate) | 0;
  const decayEnd = (decay * sampleRate) | 0;

  for (
    length += sustainEnd + releaseEnd + decayEnd,
    t = 0;
    t < length;
    b[t++] = s
  ) {
    if (!(++c % ((bitCrush * 100) | 0))) {
      s = shape
        ? shape > 1
          ? shape > 2
            ? shape > 3
              ? Math.sign(Math.sin(r ** 3))
              : Math.min(Math.max(r, -0.5), 0.5)
            : 1 - (r > 0 && r < 1 ? r * 2 : 2 - r * 2 + 2 * (r - 1))
          : Math.abs(r) - 0.5
        : Math.sin(r);
    }

    s *= zzfxVolume * volume;
    if (t < attack) s *= t / attack;
    else if (t < attack + decayEnd) s *= 1 - ((1 - sustainVolume) * (t - attack) / decayEnd);
    else if (t < length - releaseEnd) s *= sustainVolume;
    else s *= sustainVolume * (length - t) / releaseEnd;

    if (delay) s = s / 2 + (delay > t ? 0 : b[(t - delay) | 0] / 2);

    r += frequency;
    frequency += slide;
    slide += deltaSlide;
    if (pitchJump && !(++tm % pitchJumpTime | 0)) { frequency += pitchJump; startFrequency += pitchJump; }
    if (repeatTime && !(i++ % repeatTime)) { frequency = startFrequency; slide = startSlide; if (!pitchJump) tm = 0; }
    if (noise && !(j++ % noise)) { r += Math.random() * 9 - 4.5; slide += (Math.random() * 2 - 1) * 0.01; }
    if (tremolo) s *= 1 - 0.5 * tremolo * (Math.sin(t * Math.PI * 2 * tremolo / sampleRate) + 1);
  }

  const audioBuffer = ctx.createBuffer(1, b.length, sampleRate);
  audioBuffer.getChannelData(0).set(b);
  const source = ctx.createBufferSource();
  source.buffer = audioBuffer;
  source.connect(ctx.destination);
  source.start();
  return source;
}

export function playCollision() {
  try { zzfx(0.3, 0, 300, 0, 0.05, 0.1, 0, 2, -5, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0.1, 0); } catch (e) { }
}

export function playDeath() {
  try { zzfx(0.5, 0, 150, 0, 0.1, 0.4, 1, 2, -3, 0, 0, 0, 0, 3, 0, 0, 0, 1, 0.2, 0); } catch (e) { }
}

export function playClick() {
  try { zzfx(0.2, 0, 500, 0, 0.01, 0.05, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0.01, 0); } catch (e) { }
}

export function playShoot() {
  try { zzfx(0.4, 0, 200, 0, 0.02, 0.15, 0, 1, 5, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0.05, 0); } catch (e) { }
}

export function playVictory() {
  try { zzfx(0.5, 0, 440, 0, 0.1, 0.3, 0, 0, 0, 0, 200, 0.1, 0, 0, 0, 0, 0, 1, 0.1, 0); } catch (e) { }
}

export function playHazard() {
  try { zzfx(0.5, 0, 100, 0, 0.05, 0.3, 2, 2, -2, 0, 0, 0, 0, 2, 0, 0, 0, 1, 0.1, 0); } catch (e) { }
}
