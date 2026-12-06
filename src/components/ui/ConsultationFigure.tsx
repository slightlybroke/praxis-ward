import { useEffect, useRef, useState } from 'react';
import { add3, iso, lerp3, limbPaths, mul3, poly3, seg3, sub3, vec, W, type P3 } from './isoPrimitives';
import { CONSULTATION_FIGURE_CSS } from './consultationFigureStyles';
import {
  CHIPS,
  CHIP_AT,
  CLOCK,
  DISC_ON_CHEST,
  D_NECK,
  D_REST,
  D_SHOULDER,
  ECG,
  HAND_FROM_DISC,
  LEAN,
  LOOP,
  PL,
  STEPS,
  STILL_T,
  WAVE_X,
  WAVE_Y,
  armIK,
  clamp01,
  ecgAt,
  getConsultationScene,
  mixHex,
  plethAt,
  ramp,
  readoutOf,
  smooth,
  stepOf,
  vitalsAt,
  windowed,
} from './consultationScene';

const HINTS: Record<string, string> = {
  idle: 'Hover the monitor or cart · click to step',
  monitor: 'Click the monitor: skip to stable vitals',
  cart: 'Click the cart: replay the orders',
};

/** Interactive isometric consultation-room hero diagram synchronized with ECG and tool calls. */
export default function ConsultationFigure({ className }: { className?: string }) {
  const sc = getConsultationScene();
  const rootRef = useRef<HTMLElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const readRef = useRef<HTMLSpanElement>(null);
  const [step, setStep] = useState(3);
  const [hot, setHot] = useState<'idle' | 'monitor' | 'cart'>('idle');

  useEffect(() => {
    const svg = svgRef.current;
    const root = rootRef.current;
    if (!svg || !root) return;
    const q = <T extends Element>(name: string) => svg.querySelector(`[data-ref="${name}"]`) as T | null;
    const R = {
      ecg: q<SVGPathElement>('ecg'),
      ecgHead: q<SVGCircleElement>('ecgHead'),
      pleth: q<SVGPathElement>('pleth'),
      hr: q<SVGTextElement>('hr'),
      hrLbl: q<SVGTextElement>('hrLbl'),
      spo2: q<SVGTextElement>('spo2'),
      heart: q<SVGGElement>('heart'),
      alarm: q<SVGGElement>('alarm'),
      calls: q<SVGTextElement>('calls'),
      cartLed: q<SVGCircleElement>('cartLed'),
      waveD: q<SVGPathElement>('waveD'),
      waveP: q<SVGPathElement>('waveP'),
      mouth: q<SVGPathElement>('pMouth'),
      docUpper: q<SVGGElement>('docUpper'),
      armU: q<SVGGElement>('armU'),
      armF: q<SVGGElement>('armF'),
      hand: q<SVGCircleElement>('hand'),
      disc: q<SVGGElement>('disc'),
      tube: q<SVGPathElement>('tube'),
      clockS: q<SVGPathElement>('clockS'),
      spo2Led: q<SVGCircleElement>('spo2Led'),
      chips: CHIPS.map((_, i) => q<SVGGElement>(`chip${i}`)),
      chipIn: CHIPS.map((_, i) => q<SVGGElement>(`chipIn${i}`)),
    };
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const st = {
      t: reduce ? STILL_T : 0,
      clock: 0,
      beat: 0,
      head: 0,
      idx: 0,
      buf: new Float32Array(ECG.n),
      pl: new Float32Array(ECG.n),
      pulse: 0,
      led: 0,
      calls: 0,
      read: '',
      step: -1,
      running: false,
      visible: true,
      raf: 0,
      last: 0,
    };

    const sample = (dt: number, hr: number) => {
      st.head += (dt / ECG.sweep) * ECG.n;
      const ds = ECG.sweep / ECG.n;
      while (st.head >= 1) {
        st.head -= 1;
        const before = Math.floor(st.beat - 0.295);
        st.beat += (ds * hr) / 60;
        if (Math.floor(st.beat - 0.295) > before) st.pulse = 1;
        st.idx = (st.idx + 1) % ECG.n;
        st.buf[st.idx] = ecgAt(st.beat % 1);
        st.pl[st.idx] = plethAt(st.beat % 1);
      }
    };

    const setLimb = (g: SVGGElement | null, a: P3, b: P3, r: number) => {
      if (!g) return;
      const { d, h } = limbPaths(a, b, r);
      const [lo, lf, lh] = Array.from(g.children);
      lo.setAttribute('d', d);
      lf.setAttribute('d', d);
      lh.setAttribute('d', h);
    };

    const draw = (dt: number) => {
      const t = st.t;
      const v = vitalsAt(t);
      sample(dt, 108 - 16 * v.settle);
      st.pulse *= Math.exp(-dt * 7);
      st.led *= Math.exp(-dt * 4);

      const du = (ECG.u1 - ECG.u0) / (ECG.n - 1);
      const idx = st.idx;
      let e = '';
      let p = '';
      let pen = false;
      for (let i = 0; i < ECG.n; i++) {
        const ahead = (i - idx + ECG.n) % ECG.n;
        if (ahead > 0 && ahead <= 5) {
          pen = false;
          continue;
        }
        const u = (ECG.u0 + i * du).toFixed(2);
        e += `${pen ? 'L' : 'M'}${u} ${(ECG.base - ECG.amp * st.buf[i]).toFixed(2)}`;
        p += `${pen ? 'L' : 'M'}${u} ${(PL.base - PL.amp * st.pl[i]).toFixed(2)}`;
        pen = true;
      }
      const ecgCol = v.settle < 0.5 ? mixHex('#ff6568', '#d9a520', v.settle * 2) : mixHex('#d9a520', '#e8b18c', v.settle * 2 - 1);
      R.ecg?.setAttribute('d', e);
      R.ecg?.setAttribute('stroke', ecgCol);
      R.pleth?.setAttribute('d', p);
      R.ecgHead?.setAttribute('cx', (ECG.u0 + idx * du).toFixed(2));
      R.ecgHead?.setAttribute('cy', (ECG.base - ECG.amp * st.buf[idx]).toFixed(2));
      R.ecgHead?.setAttribute('fill', ecgCol);
      if (R.hr && R.hr.textContent !== String(v.hr)) R.hr.textContent = String(v.hr);
      R.hr?.setAttribute('fill', ecgCol);
      R.hrLbl?.setAttribute('fill', ecgCol);
      if (R.spo2 && R.spo2.textContent !== String(v.spo2)) R.spo2.textContent = String(v.spo2);
      R.heart?.setAttribute('transform', `translate(27.6 3.9) scale(${(1 + 0.35 * st.pulse).toFixed(3)})`);
      R.heart?.setAttribute('fill', ecgCol);
      R.alarm?.classList.toggle('ok', v.settle > 0.5);
      R.alarm?.setAttribute('opacity', v.settle > 0.5 ? '1' : (0.45 + 0.55 * (Math.sin(st.clock * 5) > 0 ? 1 : 0)).toFixed(2));
      R.spo2Led?.setAttribute('opacity', (0.35 + 0.65 * st.pulse).toFixed(2));

      if (v.calls > st.calls) st.led = 1;
      st.calls = v.calls;
      if (R.calls && R.calls.textContent !== `${v.calls}/4`) R.calls.textContent = `${v.calls}/4`;
      R.cartLed?.setAttribute('opacity', (0.3 + 0.7 * Math.max(st.led, v.calls === 4 ? 0.6 : 0)).toFixed(2));
      CHIP_AT.forEach((at, i) => {
        const show = ramp(t, at, at + 0.4) * (1 - ramp(t, 11.25, 11.75));
        const k = clamp01((t - at) / 0.45);
        const pop = t < at ? 0.7 : 1 + 0.12 * Math.sin(Math.PI * k) * (1 - k);
        R.chips[i]?.setAttribute('opacity', show.toFixed(3));
        const c = R.chipIn[i]?.getAttribute('data-c')?.split(' ').map(Number) ?? [0, 0];
        const s = 0.82 + 0.18 * smooth(k);
        R.chipIn[i]?.setAttribute('transform', `translate(${c[0]} ${c[1]}) scale(${(s * pop).toFixed(3)}) translate(${-c[0]} ${-c[1]})`);
      });

      const reach = ramp(t, 0.7, 2.1) * (1 - ramp(t, 5.7, 6.8));
      const lean = (0.35 * ramp(t, 0.7, 2.1) + 0.65 * ramp(t, 2.4, 3.2)) * (1 - ramp(t, 5.4, 6.4));
      const lv = mul3(LEAN, lean);
      const [lx, ly] = vec(lv);
      R.docUpper?.setAttribute('transform', `translate(${lx.toFixed(2)} ${ly.toFixed(2)})`);
      const breathe: P3 = [0, 0.25 * Math.sin(st.clock * 1.6), 0.2 * Math.sin(st.clock * 1.6)];
      const discAt = add3(lerp3(sub3(D_REST, HAND_FROM_DISC), DISC_ON_CHEST, reach), add3([0, 0, 4 * Math.sin(Math.PI * reach)], mul3(breathe, reach)));
      const hand = add3(discAt, HAND_FROM_DISC);
      const shoulder = add3(D_SHOULDER, lv);
      const elbow = armIK(shoulder, hand);
      setLimb(R.armU, shoulder, elbow, 2.7);
      setLimb(R.armF, elbow, hand, 2.4);
      const [hx, hy] = iso(hand);
      R.hand?.setAttribute('cx', hx.toFixed(1));
      R.hand?.setAttribute('cy', hy.toFixed(1));
      const [dx, dy] = vec(sub3(discAt, DISC_ON_CHEST));
      R.disc?.setAttribute('transform', `translate(${dx.toFixed(2)} ${dy.toFixed(2)})`);
      R.disc?.classList.toggle('lit', reach > 0.92 && t < 5.6);
      const neck = add3(D_NECK, lv);
      const end = add3(discAt, [1.4, 1.2, 0.6]);
      const c1 = add3(neck, [-3, 7, -12]);
      const c2 = add3(end, [9, 6, -9]);
      const tp: P3[] = [];
      for (let i = 0; i <= 20; i++) {
        const s = i / 20;
        const m = 1 - s;
        tp.push(add3(add3(mul3(neck, m * m * m), mul3(c1, 3 * m * m * s)), add3(mul3(c2, 3 * m * s * s), mul3(end, s * s * s))));
      }
      R.tube?.setAttribute('d', poly3(tp));

      const dS = windowed(t, 0.2, 2.5) + windowed(t, 5.5, 8.9);
      const pS = windowed(t, 2.8, 5.3);
      const waveOf = (env: number, dir: number) => {
        if (env < 0.01) return '';
        let d = '';
        const n = 9;
        for (let i = 0; i < n; i++) {
          const f = i / (n - 1);
          const x = WAVE_X[0] + (WAVE_X[1] - WAVE_X[0]) * f;
          const zc = 66.5 + 7 * f - lean * 1.2 * f;
          const taper = Math.sin((Math.PI * (i + 0.5)) / n);
          const ph = st.clock * 9 - i * 0.85 * dir;
          const h = 0.35 + env * taper * (0.9 + 2.6 * (0.5 + 0.5 * Math.sin(ph)) * (0.65 + 0.35 * Math.sin(st.clock * 3.3 + i * 1.7)));
          d += seg3([x, WAVE_Y, zc - h], [x, WAVE_Y, zc + h]);
        }
        return d;
      };
      R.waveD?.setAttribute('d', waveOf(dS, -1));
      R.waveD?.setAttribute('opacity', dS.toFixed(2));
      R.waveP?.setAttribute('d', waveOf(pS, 1));
      R.waveP?.setAttribute('opacity', pS.toFixed(2));
      const open = pS * (0.25 + 0.75 * Math.abs(Math.sin(st.clock * 10.5) * Math.sin(st.clock * 3.7 + 1)));
      R.mouth?.setAttribute('d', `M0 0h2.6v${(0.4 + 1.3 * open).toFixed(2)}H0z`);

      const sa = ((st.clock % 60) / 60) * Math.PI * 2;
      R.clockS?.setAttribute('d', seg3([CLOCK[0] - Math.sin(sa) * 1.2, 6.75, CLOCK[2] - Math.cos(sa) * 1.2], [CLOCK[0] + Math.sin(sa) * 5.2, 6.75, CLOCK[2] + Math.cos(sa) * 5.2]));

      const text = readoutOf(t);
      if (text !== st.read && readRef.current) {
        st.read = text;
        readRef.current.textContent = text;
      }
      const s = stepOf(t);
      if (s !== st.step) {
        st.step = s;
        setStep(s);
      }
    };

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - st.last) / 1000 || 0);
      st.last = now;
      st.clock += dt;
      st.t = (st.t + dt) % LOOP;
      draw(dt);
      st.raf = st.running ? requestAnimationFrame(frame) : 0;
    };
    const start = () => {
      if (reduce || st.running || !st.visible || document.hidden) return;
      st.running = true;
      st.last = performance.now();
      st.raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      st.running = false;
      cancelAnimationFrame(st.raf);
    };
    const prime = () => {
      for (let i = 0; i < ECG.n; i++) sample(ECG.sweep / ECG.n, 108 - 16 * vitalsAt(st.t).settle);
      st.clock += 0.4;
      draw(0);
    };
    prime();

    const seek = (to: number) => {
      st.t = ((to % LOOP) + LOOP) % LOOP;
      if (reduce) prime();
    };
    const next = (dir = 1) => {
      const s = stepOf(st.t);
      const n = (s + dir + STEPS.length) % STEPS.length;
      seek(reduce ? STEPS[n].at + (n === 3 ? 1.6 : 1.2) : STEPS[n].at);
    };
    const hitOf = (el: EventTarget | null) => (el instanceof Element ? el.closest('[data-hit]')?.getAttribute('data-hit') ?? null : null);
    let hover: string | null = null;
    const onMove = (e: PointerEvent) => {
      const h = hitOf(e.target);
      if (h === hover) return;
      if (hover) svg.querySelector(`[data-hit="${hover}"]`)?.classList.remove('hot');
      hover = h;
      if (h) svg.querySelector(`[data-hit="${h}"]`)?.classList.add('hot');
      setHot(h === 'monitor' || h === 'cart' ? h : 'idle');
    };
    const onLeave = () => {
      if (hover) svg.querySelector(`[data-hit="${hover}"]`)?.classList.remove('hot');
      hover = null;
      setHot('idle');
    };
    const onClick = (e: MouseEvent) => {
      const h = hitOf(e.target);
      if (h === 'monitor') seek(reduce ? STILL_T : 9.0);
      else if (h === 'cart') seek(reduce ? 8.8 : 5.4);
      else next(1);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        next(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        next(-1);
      }
    };
    svg.addEventListener('pointermove', onMove);
    svg.addEventListener('pointerleave', onLeave);
    svg.addEventListener('click', onClick);
    root.addEventListener('keydown', onKey);
    const io = new IntersectionObserver(([entry]) => {
      st.visible = entry.isIntersecting;
      if (st.visible) start();
      else stop();
    });
    io.observe(root);
    const onVis = () => (document.hidden ? stop() : start());
    document.addEventListener('visibilitychange', onVis);
    start();
    return () => {
      stop();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      svg.removeEventListener('pointermove', onMove);
      svg.removeEventListener('pointerleave', onLeave);
      svg.removeEventListener('click', onClick);
      root.removeEventListener('keydown', onKey);
    };
  }, []);

  return (
    <figure
      ref={rootRef}
      className={`msf${className ? ` ${className}` : ''}`}
      tabIndex={0}
      aria-label="Animated consultation room: the doctor examines a patient while the vitals monitor and the nurse cart respond. Press the right arrow to step."
    >
      <style>{CONSULTATION_FIGURE_CSS}</style>
      <header className="msf-head">
        <span className="msf-title">Consultation room</span>
        <span className="msf-step" aria-live="polite">
          <span className="msf-pips" aria-hidden="true">
            {STEPS.map((s, i) => (
              <i key={s.label} className={i === step ? 'on' : i < step ? 'done' : ''} />
            ))}
          </span>
          <span>{STEPS[step].label}</span>
        </span>
      </header>
      <svg
        ref={svgRef}
        className="msf-svg"
        viewBox={`0 0 ${W} ${sc.H}`}
        role="img"
        aria-label="An older patient in a kurta on an exam couch, a doctor listening with a stethoscope, a wall monitor tracing his heart rhythm and a nurse cart listing orders."
        dangerouslySetInnerHTML={{ __html: sc.svg }}
      />
      <footer className="msf-foot">
        <span className="msf-hint">{HINTS[hot]}</span>
        <span className="msf-read" ref={readRef} aria-hidden="true">
          {readoutOf(STILL_T)}
        </span>
      </footer>
    </figure>
  );
}
