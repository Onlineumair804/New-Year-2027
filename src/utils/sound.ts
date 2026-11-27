class SoundEngine {
  ac: AudioContext | null = null;
  out: GainNode | null = null;
  on: boolean = false;
  last: number = 0;
  mg: GainNode | null = null;
  tm: any = null;
  nb: AudioBuffer | null = null;
  btns: HTMLButtonElement[] = [];

  ensure(): AudioContext | null {
    if (!this.ac) {
      const A = window.AudioContext || (window as any).webkitAudioContext;
      if (!A) return null;
      this.ac = new A();
      this.out = this.ac.createGain();
      this.out.gain.value = 0.85;
      this.out.connect(this.ac.destination);
    }
    if (this.ac.state === 'suspended') {
      this.ac.resume();
    }
    return this.ac;
  }

  set(v: boolean) {
    this.on = v;
    if (v && this.ensure()) {
      this.music(true);
    } else {
      this.music(false);
    }
    this.btns.forEach(b => {
      b.classList.toggle('on', v);
      b.setAttribute('aria-label', v ? 'Sound on' : 'Sound off');
    });
  }

  noise(): AudioBuffer {
    if (this.nb) return this.nb;
    const ac = this.ac!;
    const b = ac.createBuffer(1, ac.sampleRate * 1.5, ac.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) {
      d[i] = Math.random() * 2 - 1;
    }
    this.nb = b;
    return b;
  }

  env(node: AudioNode, t: number, a: number, peak: number, dec: number): GainNode {
    const ac = this.ac!;
    const g = ac.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(0.0008, t + a + dec);
    node.connect(g);
    g.connect(this.out!);
    return g;
  }

  boom = () => {
    if (!this.on || !this.ac) return;
    const ac = this.ac;
    const t = ac.currentTime;
    if (t - this.last < 0.14) return;
    this.last = t;

    const n = ac.createBufferSource();
    n.buffer = this.noise();
    const f = ac.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.setValueAtTime(1400, t);
    f.frequency.exponentialRampToValueAtTime(160, t + 0.9);
    n.connect(f);
    this.env(f, t, 0.006, 0.32, 1.1);
    n.start(t);
    n.stop(t + 1.3);

    const o = ac.createOscillator();
    o.frequency.setValueAtTime(95, t);
    o.frequency.exponentialRampToValueAtTime(38, t + 0.4);
    this.env(o, t, 0.004, 0.34, 0.45);
    o.start(t);
    o.stop(t + 0.5);
  };

  pop = () => {
    if (!this.on || !this.ac) return;
    const ac = this.ac;
    const t = ac.currentTime;
    const n = ac.createBufferSource();
    n.buffer = this.noise();
    const f = ac.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = 2400;
    n.connect(f);
    this.env(f, t, 0.002, 0.5, 0.18);
    n.start(t);
    n.stop(t + 0.25);

    [880, 1320, 1760].forEach((fr, i) => {
      const o = ac.createOscillator();
      o.type = 'sine';
      o.frequency.value = fr;
      this.env(o, t + 0.05 + i * 0.07, 0.005, 0.12, 0.6);
      o.start(t + 0.05 + i * 0.07);
      o.stop(t + 1);
    });
  };

  tick = () => {
    if (!this.on || !this.ac) return;
    const ac = this.ac;
    const t = ac.currentTime;
    const o = ac.createOscillator();
    o.frequency.value = 1250;
    this.env(o, t, 0.002, 0.2, 0.08);
    o.start(t);
    o.stop(t + 0.12);
  };

  note(m: number): number {
    return 440 * Math.pow(2, (m - 69) / 12);
  }

  music(on: boolean) {
    clearTimeout(this.tm);
    const ac = this.ac;
    if (!ac) return;

    if (this.mg) {
      const old = this.mg;
      old.gain.setTargetAtTime(0, ac.currentTime, 0.15);
      setTimeout(() => {
        try {
          old.disconnect();
        } catch (e) {}
      }, 900);
      this.mg = null;
    }

    if (!on) return;

    const mg = ac.createGain();
    mg.gain.value = 0.55;
    mg.connect(this.out!);
    this.mg = mg;

    const N: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
    const mid = (s: string) => N[s[0]] + (+s[1] + 1) * 12;
    const MEL: [string | null, number][] = [
      ['D4', 1], ['G4', 1.5], ['G4', 0.5], ['G4', 1], ['B4', 1], ['A4', 1.5], ['G4', 0.5], ['A4', 1], ['B4', 0.5], ['A4', 0.5], ['G4', 1.5], ['G4', 0.5], ['B4', 1], ['D5', 1], ['E5', 3], ['E5', 1],
      ['D5', 1.5], ['B4', 0.5], ['B4', 1], ['G4', 1], ['A4', 1.5], ['G4', 0.5], ['A4', 1], ['B4', 0.5], ['A4', 0.5], ['G4', 1.5], ['E4', 0.5], ['E4', 1], ['D4', 1], ['G4', 3], [null, 2]
    ];
    const BASS = ['G2', 'D3', 'G2', 'C3', 'G2', 'D3', 'C3', 'G2'];
    const beat = 0.55;
    const me = this;

    function bell(f: number, t: number, dur: number, vol: number) {
      [[1, 1], [2, 0.28], [3.01, 0.08]].forEach(h => {
        const o = ac!.createOscillator();
        o.type = 'sine';
        o.frequency.value = f * h[0];
        const g = ac!.createGain();
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(vol * h[1], t + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0006, t + dur + 0.9);
        o.connect(g);
        g.connect(mg);
        o.start(t);
        o.stop(t + dur + 1);
      });
    }

    function loop(t0: number) {
      if (me.mg !== mg) return;
      let t = t0;
      MEL.forEach(n => {
        if (n[0]) bell(me.note(mid(n[0])), t, n[1] * beat, 0.16);
        t += n[1] * beat;
      });
      BASS.forEach((b, i) => {
        bell(me.note(mid(b)), t0 + beat + i * 4 * beat, 4 * beat, 0.07);
      });
      me.tm = setTimeout(() => {
        loop(t);
      }, Math.max(100, (t - ac!.currentTime - 1.2) * 1000));
    }

    loop(ac!.currentTime + 0.15);
  }
}

export const SND = new SoundEngine();
