let ctx: AudioContext | null = null;

/** Synthesised hammer-on-anvil: inharmonic partials plus a short noise burst. No audio files. */
export function clang() {
  try {
    ctx ??= new AudioContext();
    const t = ctx.currentTime;
    const out = ctx.createGain();
    out.gain.value = 0.22;
    out.connect(ctx.destination);
    [[523, 1.5, 0.5], [1187, 1.1, 0.42], [1968, 0.8, 0.3], [2931, 0.5, 0.22], [4310, 0.28, 0.16]].forEach(([f, d, g]) => {
      const o = ctx!.createOscillator(), a = ctx!.createGain();
      o.frequency.value = f * (0.99 + Math.random() * 0.02);
      a.gain.setValueAtTime(g, t);
      a.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(a).connect(out); o.start(t); o.stop(t + d);
    });
    const len = ctx.sampleRate * 0.05, buf = ctx.createBuffer(1, len, ctx.sampleRate), ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3;
    const n = ctx.createBufferSource(); n.buffer = buf; n.connect(out); n.start(t);
  } catch { /* audio is optional */ }
}
