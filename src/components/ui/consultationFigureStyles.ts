/* Scoped stylesheet for the ConsultationFigure isometric hero diagram. */

export const CONSULTATION_FIGURE_CSS = `
.msf{
  --msf-bg:var(--surface,#184546);--msf-line:var(--line,#386666);--msf-deep:var(--bg-deep,#092526);
  --msf-text:var(--text,#faf7ef);--msf-muted:var(--muted,#a7b6d6);--msf-lime:var(--primary,#e8b18c);
  --msf-cyan:var(--accent2,#9ed7cd);--msf-gold:var(--gold,#d9a520);--msf-red:var(--destructive,#ff6568);
  --msf-night:var(--background,#103536);
  position:relative;display:flex;flex-direction:column;margin:0;width:100%;
  background:var(--msf-bg);color:var(--msf-text);border-radius:0;
  box-shadow:0 0 0 2px var(--msf-line),4px 4px 0 0 var(--msf-deep);outline:none;
}
.msf:focus-visible{box-shadow:0 0 0 2px var(--msf-lime),4px 4px 0 0 var(--msf-deep)}
.msf-head,.msf-foot{display:flex;align-items:center;justify-content:space-between;gap:8px 16px;padding:10px 14px;flex-wrap:wrap}
.msf-head{border-bottom:2px solid var(--msf-line)}
.msf-foot{border-top:2px solid var(--msf-line)}
.msf-title{font-family:'Manrope',var(--font-display,ui-monospace),monospace;font-size:24px;line-height:1;letter-spacing:.02em;color:var(--msf-text)}
.msf-step,.msf-hint,.msf-read{font-family:'DM Sans',var(--font-sans,system-ui),system-ui,sans-serif;font-size:12px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;line-height:1.3}
.msf-step{display:inline-flex;align-items:center;gap:10px;color:var(--msf-lime)}
.msf-pips{display:inline-flex;gap:4px}
.msf-pips i{width:7px;height:7px;background:var(--msf-line);display:block}
.msf-pips i.done{background:var(--msf-muted)}
.msf-pips i.on{background:var(--msf-lime)}
.msf-hint{color:var(--msf-muted)}
.msf-read{color:var(--msf-text);font-variant-numeric:tabular-nums}
.msf-svg{display:block;width:100%;height:auto;padding:6px 6px 2px;box-sizing:border-box;overflow:hidden;-webkit-user-select:none;user-select:none}
.msf-svg path,.msf-svg circle,.msf-svg rect{vector-effect:non-scaling-stroke}
.msf-svg .limb path{vector-effect:none}

/* materials: fill, top, four side tones, edge, crease */
.msf .m-navy{--p:#163470;--tp:#24498f;--s0:#0a1a40;--s1:#0d2252;--s2:#184546;--s3:#163470;--e:#5f82c4;--c:#386666}
.msf .m-wall{--p:#183776;--tp:#386666;--s0:#0f2659;--s1:#132e67;--s2:#163371;--s3:#1a3a7b;--e:#3f62a6;--c:#2a4a88}
.msf .m-wallhi{--p:#24478a;--tp:#6b9992;--s0:#205152;--s1:#1b3b7b;--s2:#204285;--s3:#26498f;--e:#4b6fb3;--c:#6b9992}
.msf .m-steel{--p:#8fa3cb;--tp:#c7d3ec;--s0:#4d6292;--s1:#6078a8;--s2:#748dbd;--s3:#8fa3cb;--e:#103536;--c:#5a72a3}
.msf .m-case{--p:#1d3f82;--tp:#6b9992;--s0:#0e2457;--s1:#122d66;--s2:#205152;--s3:#1d3f82;--e:#7d9bd4;--c:#386666}
.msf .m-cream{--p:#e6e2cc;--tp:#f7f5e8;--s0:#a3a08a;--s1:#bdb9a2;--s2:#d3cfb8;--s3:#e6e2cc;--e:#103536;--c:#b3af98}
.msf .m-coat{--p:#ecebe2;--tp:#fbfaf3;--s0:#a9adb8;--s1:#c3c6cd;--s2:#d9dade;--s3:#ecebe2;--e:#103536;--c:#bfc2c9}
.msf .m-teal{--p:#4fb4c8;--tp:#8fdcea;--s0:#1d6a80;--s1:#2a8197;--s2:#3a9aae;--s3:#4fb4c8;--e:#103536;--c:#2a8197}
.msf .m-scrub{--p:#3f9fb5;--tp:#6fc6d8;--s0:#185a6e;--s1:#226d83;--s2:#2d8399;--s3:#3f9fb5;--e:#103536;--c:#226d83}
.msf .m-cyan{--p:#9ed7cd;--tp:#9be6f2;--s0:#2a8197;--s1:#3a9aae;--s2:#4fb4c8;--s3:#9ed7cd;--e:#103536;--c:#3a9aae}
.msf .m-blue{--p:#3c62a8;--tp:#5c82c6;--s0:#1c3d80;--s1:#25488f;--s2:#30559d;--s3:#3c62a8;--e:#103536;--c:#25488f}
.msf .m-kurta{--p:#d4a43a;--tp:#ebc565;--s0:#7f5a14;--s1:#9b711e;--s2:#b88a2a;--s3:#d4a43a;--e:#103536;--c:#9b711e}
.msf .m-kurtadk{--p:#a8721c;--tp:#c48d2c;--s0:#5e3c0c;--s1:#744b10;--s2:#8c5c15;--s3:#a8721c;--e:#103536;--c:#744b10}
.msf .m-pyjama{--p:#e9e5d6;--tp:#f8f6ec;--s0:#a8a594;--s1:#c0bdab;--s2:#d6d2c1;--s3:#e9e5d6;--e:#103536;--c:#c0bdab}
.msf .m-sandal{--p:#6b4128;--tp:#8a5636;--s0:#341d10;--s1:#442717;--s2:#56321e;--s3:#6b4128;--e:#103536;--c:#442717}
.msf .m-skinA{--p:#8d5a3b;--tp:#a87050;--s0:#4a2b19;--s1:#5c3621;--s2:#73452b;--s3:#8d5a3b;--e:#103536;--c:#5c3621}
.msf .m-skinB{--p:#b47c55;--tp:#cc9670;--s0:#6a4128;--s1:#7f5033;--s2:#986243;--s3:#b47c55;--e:#103536;--c:#7f5033}
.msf .m-hair{--p:#141826;--tp:#242a3e;--s0:#07090f;--s1:#0b0e17;--s2:#10131f;--s3:#141826;--e:#5f82c4;--c:#242a3e}
.msf .m-glass{--p:#2f6f9a;--tp:#9ed7cd;--s0:#173f66;--s1:#1e4d78;--s2:#265d88;--s3:#2f6f9a;--e:#103536;--c:#6b9992}
.msf .m-gold{--p:#d9a520;--tp:#f0c24a;--s0:#7d5c0c;--s1:#9c7412;--s2:#bb8c18;--s3:#d9a520;--e:#103536;--c:#9c7412}
.msf .m-lime{--p:#e8b18c;--tp:#c9f0a8;--s0:#5a8a38;--s1:#6ea347;--s2:#88c05e;--s3:#e8b18c;--e:#103536;--c:#6ea347}
.msf .m-red{--p:#ff6568;--tp:#ff9c9e;--s0:#9c2f33;--s1:#bb3b3f;--s2:#dd4d51;--s3:#ff6568;--e:#103536;--c:#bb3b3f}
.msf .m-red.ok{--p:#e8b18c;--tp:#c9f0a8;--s0:#5a8a38;--s1:#6ea347;--s2:#88c05e;--s3:#e8b18c}

.msf .s .f{fill:var(--p);stroke:none}
.msf .s .sh0{fill:var(--s0)}.msf .s .sh1{fill:var(--s1)}.msf .s .sh2{fill:var(--s2)}.msf .s .sh3{fill:var(--s3)}
.msf .s .tp{fill:var(--tp)}
.msf .s .c{fill:none;stroke:var(--c);stroke-width:.7;stroke-linejoin:round;stroke-linecap:round}
.msf .s .e{fill:none;stroke:var(--e);stroke-width:1;stroke-linejoin:round;stroke-linecap:round}
.msf .s .sh0,.msf .s .sh1,.msf .s .sh2,.msf .s .sh3,.msf .s .tp{stroke:none}
.msf .limb path{fill:none;stroke-linecap:round}
.msf .limb .lo{stroke:var(--e)}
.msf .limb .lf{stroke:var(--s3)}
.msf .limb .lh{stroke:var(--tp);opacity:.85}
.msf .knob{fill:var(--s3);stroke:var(--e);stroke-width:1}

.msf .halo{fill:#030a1c;opacity:.75;filter:blur(10px);transform:translateY(6px)}
.msf .shd{fill:#092526;opacity:.55;filter:blur(2.5px)}
.msf .vinyl{fill:#1a3b7c}
.msf .sky{fill:#0d2a63}.msf .moon{fill:#faf7ef;opacity:.9}.msf .star{fill:#a7b6d6}.msf .city{fill:#0a1d4a}
.msf .glint{fill:#9ed7cd;opacity:.08}.msf .mullion{fill:none;stroke:#e6e2cc;stroke-width:1.4}.msf .wframe{fill:none;stroke:#103536;stroke-width:1}
.msf .paper{fill:#faf7ef;opacity:.92}
.msf .ln{fill:none;stroke-width:.8;stroke-linecap:round;stroke-linejoin:round}
.msf .t-faint{stroke:#24447f}.msf .t-lo{stroke:#6b9992}.msf .t-mid{stroke:#a7b6d6}.msf .t-dark{stroke:#103536}
.msf .t-red{stroke:var(--msf-red);stroke-width:.9}
.msf .t-faint-c{stroke:#c9c5ae}.msf .t-paper-e{stroke:#b9b59e;stroke-width:.6}
.msf .t-brow{stroke:#141826;stroke-width:1.2}.msf .t-stache{stroke:#141826;stroke-width:2.2}
.msf .t-specs{stroke:#103536;stroke-width:.9}.msf .t-coat-l{stroke:#bfc2c9}
.msf .dt{fill:#a7b6d6}.msf .dt-dark{fill:#103536}.msf .eye{fill:#0b0e17}
.msf .plug{fill:#8fa3cb;stroke:#103536;stroke-width:.8}
.msf .cable{fill:none;stroke:#103536;stroke-width:2.4;stroke-linecap:round}
.msf .tube{fill:none;stroke:#103536;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
.msf .mouth{fill:#2a120a}
.msf .spo2led{fill:var(--msf-red);filter:drop-shadow(0 0 2px var(--msf-red))}
.msf .plate{fill:#0e2457;stroke:#6b9992;stroke-width:.8}
.msf .pscrew{fill:#a7b6d6}
.msf .ptext{fill:#a7b6d6;font-family:'Manrope',ui-monospace,monospace;letter-spacing:.06em}
.msf .pcross{fill:var(--msf-red);stroke:#103536;stroke-width:.6}
.msf .prule{fill:none;stroke:#a7a58f;stroke-width:.9;stroke-linecap:round}
.msf .kplacket{fill:none;stroke:#7f5a14;stroke-width:.8}
.msf .kbtn{fill:#faf7ef;stroke:#7f5a14;stroke-width:.4}
.msf .kprint{fill:none;stroke:#9b711e;stroke-width:1.6;stroke-linecap:round}
.msf .pocket,.msf .coat-seam{fill:none;stroke:#b3b6bf;stroke-width:.8}
.msf .disc.lit .e{stroke:var(--msf-lime);stroke-width:1.4}

.msf .scr{fill:#04102a;stroke:#386666;stroke-width:.8}
.msf .grid{fill:none;stroke:#16336b;stroke-width:.6}
.msf .ecg{fill:none;stroke-width:1.3;stroke-linejoin:round;stroke-linecap:round}
.msf .pleth{fill:none;stroke:var(--msf-cyan);stroke-width:1.1;stroke-linejoin:round;stroke-linecap:round;opacity:.9}
.msf .mt{font-family:'Manrope',ui-monospace,monospace;fill:var(--msf-text)}
.msf .mt-mute{fill:#7f93bd}.msf .mt-cyan{fill:var(--msf-cyan)}.msf .mt-lime{fill:var(--msf-lime)}
.msf .mt-chip{fill:var(--msf-text);letter-spacing:.03em}.msf .mt-tag{fill:#103536}
.msf .mono{font-family:'IBM Plex Mono',ui-monospace,Consolas,monospace;fill:#7f93bd}
.msf .btn{fill:none;stroke:#6b9992;stroke-width:.6}
.msf .pwr{fill:var(--msf-lime)}.msf .cam{fill:#386666}
.msf .heart{stroke:none}
.msf .cled{fill:var(--msf-lime)}
.msf .chip{fill:#0e2457;stroke:#386666;stroke-width:.7}
.msf .chip-held{stroke:var(--msf-gold)}
.msf .tick-lime{fill:var(--msf-lime)}.msf .tick-gold{fill:var(--msf-gold)}
.msf .tickmark{fill:none;stroke:#103536;stroke-width:1.1;stroke-linecap:round;stroke-linejoin:round}
.msf .tag{fill:var(--msf-gold)}
.msf .drawer{fill:none;stroke:#4d6292;stroke-width:.7}
.msf .dtab-lime{fill:var(--msf-lime)}.msf .dtab-cyan{fill:var(--msf-cyan)}.msf .dtab-gold{fill:var(--msf-gold)}
.msf .wave{fill:none;stroke-width:2.2;stroke-linecap:round}
.msf .wave-d{stroke:var(--msf-cyan)}.msf .wave-p{stroke:var(--msf-gold)}

.msf [data-hit]{cursor:pointer}
.msf [data-hit] .e{transition:stroke .25s ease}
.msf [data-hit].hot .mon-case .e,.msf [data-hit].hot .cart-case .e{stroke:var(--msf-lime);stroke-width:1.6}
.msf [data-hit].hot .scr{stroke:var(--msf-lime)}

@media (max-width:520px){
  .msf-head,.msf-foot{padding:8px 10px}
  .msf-title{font-size:20px}
  .msf-step,.msf-hint,.msf-read{font-size:11px;letter-spacing:.1em}
}
`;
