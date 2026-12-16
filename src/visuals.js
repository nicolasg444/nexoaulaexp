// Crisp SVG icons for subjects, subareas, and custom visual banners per lab topic

export function getSubjectIcon(iconName, size = 22) {
  const icons = {
    all: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="7" height="7" x="3" y="3" rx="1.5"/><rect width="7" height="7" x="14" y="3" rx="1.5"/><rect width="7" height="7" x="14" y="14" rx="1.5"/><rect width="7" height="7" x="3" y="14" rx="1.5"/></svg>`,
    atom: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="1.5" fill="currentColor"/><ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(30 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(-30 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(90 12 12)"/></svg>`,
    sigma: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6V4H6l6.5 8L6 20h12v-2"/></svg>`,
    globe: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>`,
    book: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"/><path d="M8 7h8"/><path d="M8 11h6"/></svg>`,
    cube: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21 16-9 5-9-5V8l9-5 9 5Z"/><path d="M3.3 7 12 12l8.7-5"/><path d="M12 22V12"/></svg>`,
    hash: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="4" x2="20" y1="9" y2="9"/><line x1="4" x2="20" y1="15" y2="15"/><line x1="10" x2="8" y1="3" y2="21"/><line x1="16" x2="14" y1="3" y2="21"/></svg>`,
    function: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 17c2 0 2.8-1 2.8-2.8V10c0-2 1-3.3 3.2-3"/><path d="M9 11.2h5.7"/><path d="M5 17h.01"/><path d="M19 7h.01"/></svg>`,
    shapes: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8.3 10a.7.7 0 0 1-.626-1.079L11.4 3a.7.7 0 0 1 1.198-.043L16.3 8.9a.7.7 0 0 1-.572 1.1Z"/><rect x="3" y="14" width="7" height="7" rx="1"/><circle cx="17.5" cy="17.5" r="3.5"/></svg>`,
    triangle: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 20h18L12 4Z"/><path d="M7 20a5 5 0 0 1 2.5-4.3"/></svg>`,
    curve: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 20c4 0 5-16 9-16s5 16 9 16"/><line x1="3" x2="21" y1="20" y2="20" opacity="0.4"/></svg>`,
    chart: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><rect x="7" y="10" width="3" height="7" rx="0.5"/><rect x="12" y="6" width="3" height="11" rx="0.5"/><rect x="17" y="13" width="3" height="4" rx="0.5"/></svg>`,
  };
  return icons[iconName] || icons.atom;
}

// Bespoke vector lab artwork rendered inside each card header
export function getLabVisualSvg(topic, dimension) {
  const is3d = dimension === '3d';
  const gridPattern = is3d
    ? `<g opacity="0.22" stroke="currentColor" stroke-width="0.9">
         <path d="M20 76 L130 46 L240 76 L130 106 Z"/>
         <path d="M56 66 L166 96"/><path d="M94 56 L204 86"/>
         <path d="M56 86 L166 56"/><path d="M94 96 L204 66"/>
       </g>`
    : `<g opacity="0.16" stroke="currentColor" stroke-width="0.8">
         <line x1="0" y1="28" x2="260" y2="28"/><line x1="0" y1="56" x2="260" y2="56"/><line x1="0" y1="84" x2="260" y2="84"/>
         <line x1="52" y1="0" x2="52" y2="112"/><line x1="104" y1="0" x2="104" y2="112"/><line x1="156" y1="0" x2="156" y2="112"/><line x1="208" y1="0" x2="208" y2="112"/>
       </g>`;

  const artworks = {
    projectile: `
      <path d="M32 90 Q125 8 226 90" fill="none" stroke="currentColor" stroke-width="2.5" stroke-dasharray="5 5"/>
      <line x1="32" y1="90" x2="72" y2="52" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>
      <circle cx="128" cy="49" r="7" fill="currentColor" opacity="0.9"/>
      <circle cx="32" cy="90" r="4" fill="currentColor"/>
      <circle cx="226" cy="90" r="4" fill="currentColor" opacity="0.6"/>`,
    projectile3d: `
      <path d="M44 82 Q132 4 214 78" fill="none" stroke="currentColor" stroke-width="2.8" stroke-dasharray="6 4"/>
      <circle cx="195" cy="30" r="14" fill="currentColor" opacity="0.22" stroke="currentColor" stroke-width="1.8"/>
      <ellipse cx="195" cy="30" rx="22" ry="6" fill="none" stroke="currentColor" stroke-width="1.4" transform="rotate(-18 195 30)"/>
      <circle cx="126" cy="43" r="6.5" fill="currentColor"/>`,
    gravity: `
      <line x1="130" y1="18" x2="130" y2="94" stroke="currentColor" stroke-width="2" stroke-dasharray="4 4"/>
      <circle cx="130" cy="30" r="7" fill="currentColor" opacity="0.35"/>
      <circle cx="130" cy="52" r="8" fill="currentColor" opacity="0.6"/>
      <circle cx="130" cy="80" r="9.5" fill="currentColor"/>
      <path d="M160 66 L160 38 M154 44 L160 38 L166 44" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>`,
    pendulum: `
      <line x1="92" y1="18" x2="168" y2="18" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
      <path d="M84 74 A58 58 0 0 0 176 74" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="4 4" opacity="0.6"/>
      <line x1="130" y1="18" x2="168" y2="76" stroke="currentColor" stroke-width="2.2"/>
      <circle cx="168" cy="76" r="10" fill="currentColor"/>
      <circle cx="94" cy="76" r="8" fill="currentColor" opacity="0.28"/>`,
    pendulum3d: `
      <ellipse cx="130" cy="78" rx="48" ry="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-dasharray="5 4"/>
      <line x1="130" y1="14" x2="168" y2="72" stroke="currentColor" stroke-width="2.3"/>
      <line x1="130" y1="14" x2="130" y2="78" stroke="currentColor" stroke-width="1.4" stroke-dasharray="3 3" opacity="0.5"/>
      <circle cx="168" cy="72" r="9.5" fill="currentColor"/>`,
    inclined: `
      <polygon points="48,92 212,92 212,34" fill="currentColor" opacity="0.16" stroke="currentColor" stroke-width="2"/>
      <rect x="122" y="42" width="28" height="20" rx="3" fill="currentColor" transform="rotate(-19.5 136 52)"/>
      <path d="M136 52 L136 82 M131 76 L136 82 L141 76" stroke="currentColor" stroke-width="2" fill="none"/>`,
    inclined3d: `
      <polygon points="48,86 198,86 198,32" fill="currentColor" opacity="0.18" stroke="currentColor" stroke-width="2"/>
      <circle cx="202" cy="30" r="8" fill="none" stroke="currentColor" stroke-width="2.2"/>
      <line x1="144" y1="48" x2="196" y2="29" stroke="currentColor" stroke-width="1.8"/>
      <line x1="210" y1="30" x2="210" y2="66" stroke="currentColor" stroke-width="1.8"/>
      <rect x="200" y="66" width="20" height="18" rx="3" fill="currentColor" opacity="0.8"/>
      <rect x="118" y="42" width="28" height="19" rx="3" fill="currentColor" transform="rotate(-20 132 51)"/>`,
    energy: `
      <path d="M36 28 C78 28 84 86 130 86 C176 86 184 36 224 36" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/>
      <circle cx="102" cy="76" r="8" fill="currentColor"/>
      <rect x="196" y="60" width="12" height="32" rx="3" fill="currentColor" opacity="0.45"/>
      <rect x="212" y="42" width="12" height="50" rx="3" fill="currentColor" opacity="0.85"/>`,
    collision: `
      <line x1="28" y1="62" x2="232" y2="62" stroke="currentColor" stroke-width="1.5" opacity="0.35"/>
      <circle cx="96" cy="62" r="14" fill="currentColor"/>
      <circle cx="152" cy="62" r="18" fill="currentColor" opacity="0.45" stroke="currentColor" stroke-width="2"/>
      <path d="M52 62 L76 62 M70 56 L76 62 L70 68" stroke="currentColor" stroke-width="2.2" fill="none"/>
      <path d="M178 62 L206 62 M200 56 L206 62 L200 68" stroke="currentColor" stroke-width="2.2" fill="none"/>`,
    collision3d: `
      <circle cx="96" cy="58" r="15" fill="currentColor" opacity="0.9"/>
      <circle cx="164" cy="48" r="18" fill="currentColor" opacity="0.35" stroke="currentColor" stroke-width="2"/>
      <path d="M114 55 L142 50" stroke="currentColor" stroke-width="2.2" stroke-dasharray="4 3"/>
      <path d="M130 34 L130 22 M122 39 L114 31 M138 39 L146 31" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`,
    fluids: `
      <rect x="74" y="24" width="112" height="68" rx="8" fill="none" stroke="currentColor" stroke-width="2.2"/>
      <path d="M76 52 Q104 44 130 52 T184 52 L184 90 L76 90 Z" fill="currentColor" opacity="0.22"/>
      <rect x="114" y="42" width="32" height="24" rx="4" fill="currentColor"/>
      <path d="M130 82 L130 68 M125 73 L130 68 L135 73" stroke="currentColor" stroke-width="2" fill="none"/>`,
    hydrodynamics: `
      <path d="M26 30 L102 30 C118 30 120 44 142 44 L234 44" fill="none" stroke="currentColor" stroke-width="2.4"/>
      <path d="M26 84 L102 84 C118 84 120 70 142 70 L234 70" fill="none" stroke="currentColor" stroke-width="2.4"/>
      <path d="M44 57 L88 57 M82 51 L88 57 L82 63" stroke="currentColor" stroke-width="2" fill="none"/>
      <path d="M148 57 L212 57 M206 51 L212 57 L206 63" stroke="currentColor" stroke-width="2.4" fill="none"/>`,
    harmonic: `
      <path d="M36 56 L54 56 L62 40 L74 72 L86 40 L98 72 L110 40 L122 72 L130 56 L146 56" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/>
      <rect x="146" y="38" width="32" height="36" rx="6" fill="currentColor"/>
      <path d="M190 56 Q204 32 218 56 T244 56" fill="none" stroke="currentColor" stroke-width="2" opacity="0.6"/>`,
    wave: `
      <path d="M22 56 Q44 20 66 56 T110 56 T154 56 T198 56 T242 56" fill="none" stroke="currentColor" stroke-width="2.8"/>
      <path d="M22 56 Q44 36 66 56 T110 56 T154 56 T198 56 T242 56" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="4 4" opacity="0.55"/>
      <circle cx="110" cy="56" r="4.5" fill="currentColor"/>`,
    wave3d: `
      <ellipse cx="130" cy="58" rx="20" ry="9" fill="none" stroke="currentColor" stroke-width="2.4"/>
      <ellipse cx="130" cy="58" rx="42" ry="18" fill="none" stroke="currentColor" stroke-width="2" opacity="0.75"/>
      <ellipse cx="130" cy="58" rx="66" ry="28" fill="none" stroke="currentColor" stroke-width="1.5" opacity="0.45"/>
      <circle cx="130" cy="58" r="5" fill="currentColor"/>`,
    sound: `
      <path d="M74 44 L96 44 L118 26 L118 86 L96 68 L74 68 Z" fill="currentColor" opacity="0.85"/>
      <path d="M134 40 A22 22 0 0 1 134 72" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M148 30 A36 36 0 0 1 148 82" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" opacity="0.7"/>
      <path d="M164 20 A50 50 0 0 1 164 92" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" opacity="0.4"/>`,
    heat: `
      <rect x="116" y="20" width="16" height="52" rx="8" fill="none" stroke="currentColor" stroke-width="2.4"/>
      <circle cx="124" cy="78" r="14" fill="currentColor"/>
      <rect x="121" y="42" width="6" height="32" rx="3" fill="currentColor"/>
      <path d="M76 42 Q84 32 76 22 M168 42 Q176 32 168 22 M182 50 Q190 40 182 30" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity="0.65"/>`,
    light: `
      <line x1="28" y1="62" x2="112" y2="62" stroke="currentColor" stroke-width="3"/>
      <polygon points="108,86 150,86 129,26" fill="currentColor" opacity="0.2" stroke="currentColor" stroke-width="2.2"/>
      <line x1="142" y1="54" x2="232" y2="34" stroke="currentColor" stroke-width="2.2"/>
      <line x1="144" y1="60" x2="232" y2="58" stroke="currentColor" stroke-width="2.2" opacity="0.75"/>
      <line x1="146" y1="66" x2="232" y2="82" stroke="currentColor" stroke-width="2.2" opacity="0.5"/>`,
    optics: `
      <path d="M130 18 Q146 56 130 94 Q114 56 130 18 Z" fill="currentColor" opacity="0.24" stroke="currentColor" stroke-width="2.2"/>
      <line x1="34" y1="36" x2="128" y2="36" stroke="currentColor" stroke-width="2"/>
      <line x1="34" y1="76" x2="128" y2="76" stroke="currentColor" stroke-width="2"/>
      <line x1="132" y1="36" x2="220" y2="68" stroke="currentColor" stroke-width="2"/>
      <line x1="132" y1="76" x2="220" y2="44" stroke="currentColor" stroke-width="2"/>
      <circle cx="192" cy="56" r="4.5" fill="currentColor"/>`,
    optics3d: `
      <polygon points="102,84 156,84 129,24" fill="currentColor" opacity="0.24" stroke="currentColor" stroke-width="2.4"/>
      <line x1="28" y1="58" x2="114" y2="58" stroke="currentColor" stroke-width="3"/>
      <line x1="142" y1="52" x2="234" y2="30" stroke="#38bdf8" stroke-width="2.5"/>
      <line x1="144" y1="58" x2="234" y2="58" stroke="#34d399" stroke-width="2.5"/>
      <line x1="146" y1="64" x2="234" y2="84" stroke="#f59e0b" stroke-width="2.5"/>`,
    interference: `
      <line x1="94" y1="18" x2="94" y2="44" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/>
      <line x1="94" y1="52" x2="94" y2="62" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/>
      <line x1="94" y1="70" x2="94" y2="96" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M104 48 A24 24 0 0 1 104 90 M104 34 A38 38 0 0 1 104 102" fill="none" stroke="currentColor" stroke-width="1.8" opacity="0.65"/>
      <rect x="200" y="22" width="8" height="68" rx="3" fill="currentColor" opacity="0.35"/>
      <rect x="200" y="48" width="8" height="16" rx="2" fill="currentColor"/>`,
    electrostatics: `
      <circle cx="88" cy="56" r="14" fill="currentColor"/>
      <path d="M83 56 H93 M88 51 V61" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>
      <circle cx="172" cy="56" r="14" fill="currentColor" opacity="0.45" stroke="currentColor" stroke-width="2"/>
      <path d="M167 56 H177" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M102 56 H158 M100 44 Q130 22 160 44 M100 68 Q130 90 160 68" fill="none" stroke="currentColor" stroke-width="1.8" stroke-dasharray="4 3"/>`,
    circuits: `
      <rect x="64" y="26" width="132" height="60" rx="8" fill="none" stroke="currentColor" stroke-width="2.4"/>
      <path d="M104 26 L112 18 L122 34 L132 18 L142 34 L152 18 L158 26" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/>
      <circle cx="130" cy="86" r="10" fill="currentColor"/>
      <path d="M126 86 H134" stroke="#fff" stroke-width="2"/>`,
    magnet: `
      <path d="M90 30 V62 A40 40 0 0 0 170 62 V30" fill="none" stroke="currentColor" stroke-width="14" stroke-linecap="butt"/>
      <path d="M72 54 Q62 24 90 22 M188 54 Q198 24 170 22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-dasharray="4 3"/>`,
    induction: `
      <ellipse cx="130" cy="56" rx="18" ry="34" fill="none" stroke="currentColor" stroke-width="2.4"/>
      <ellipse cx="144" cy="56" rx="18" ry="34" fill="none" stroke="currentColor" stroke-width="2.4" opacity="0.7"/>
      <ellipse cx="116" cy="56" rx="18" ry="34" fill="none" stroke="currentColor" stroke-width="2.4" opacity="0.7"/>
      <path d="M38 56 H92 M84 49 L92 56 L84 63" stroke="currentColor" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      <path d="M174 56 Q188 30 202 56 T230 56" fill="none" stroke="currentColor" stroke-width="2.4"/>`,
    induction3d: `
      <rect x="92" y="28" width="76" height="56" rx="6" fill="none" stroke="currentColor" stroke-width="2.8" transform="skewX(-12)"/>
      <path d="M40 56 H76 M184 56 H220" stroke="currentColor" stroke-width="2.4"/>
      <path d="M174 88 Q192 64 210 88 T242 88" fill="none" stroke="currentColor" stroke-width="2.2"/>`,
    lorentz3d: `
      <path d="M42 78 C64 20 88 20 96 58 C104 94 128 94 138 56 C148 18 172 18 182 56 C192 94 214 94 226 42" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/>
      <circle cx="138" cy="56" r="7" fill="currentColor"/>`,
    numbers: `
      <line x1="30" y1="62" x2="230" y2="62" stroke="currentColor" stroke-width="2.4"/>
      <circle cx="62" cy="62" r="5" fill="currentColor" opacity="0.45"/>
      <circle cx="110" cy="62" r="6" fill="currentColor" opacity="0.7"/>
      <circle cx="158" cy="62" r="7" fill="currentColor"/>
      <circle cx="204" cy="62" r="5" fill="currentColor" opacity="0.45"/>
      <path d="M110 54 Q134 24 158 54" fill="none" stroke="currentColor" stroke-width="2.2" stroke-dasharray="4 3"/>`,
    algebra: `
      <line x1="30" y1="86" x2="230" y2="86" stroke="currentColor" stroke-width="1.5" opacity="0.4"/>
      <line x1="130" y1="16" x2="130" y2="96" stroke="currentColor" stroke-width="1.5" opacity="0.4"/>
      <path d="M62 22 Q130 132 198 22" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/>
      <circle cx="130" cy="77" r="5.5" fill="currentColor"/>
      <circle cx="96" cy="56" r="4" fill="currentColor" opacity="0.65"/>
      <circle cx="164" cy="56" r="4" fill="currentColor" opacity="0.65"/>`,
    geometry: `
      <polygon points="56,88 128,24 166,88" fill="currentColor" opacity="0.18" stroke="currentColor" stroke-width="2.4"/>
      <circle cx="182" cy="56" r="26" fill="none" stroke="currentColor" stroke-width="2.2" stroke-dasharray="5 3"/>
      <rect x="108" y="68" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8"/>`,
    trig: `
      <circle cx="82" cy="56" r="30" fill="none" stroke="currentColor" stroke-width="2.2"/>
      <line x1="82" y1="56" x2="105" y2="37" stroke="currentColor" stroke-width="2.4"/>
      <line x1="105" y1="37" x2="105" y2="56" stroke="currentColor" stroke-width="2" stroke-dasharray="3 2"/>
      <path d="M126 56 Q146 22 166 56 T206 56 T238 56" fill="none" stroke="currentColor" stroke-width="2.6"/>`,
    calculus: `
      <path d="M36 86 C76 86 92 22 142 28 C184 32 194 74 228 42" fill="none" stroke="currentColor" stroke-width="2.8"/>
      <line x1="78" y1="74" x2="154" y2="16" stroke="currentColor" stroke-width="2" stroke-dasharray="5 4"/>
      <circle cx="116" cy="45" r="6" fill="currentColor"/>`,
    stats: `
      <rect x="50" y="64" width="22" height="28" rx="4" fill="currentColor" opacity="0.38"/>
      <rect x="82" y="44" width="22" height="48" rx="4" fill="currentColor" opacity="0.62"/>
      <rect x="114" y="24" width="22" height="68" rx="4" fill="currentColor" opacity="0.92"/>
      <rect x="146" y="38" width="22" height="54" rx="4" fill="currentColor" opacity="0.68"/>
      <rect x="178" y="58" width="22" height="34" rx="4" fill="currentColor" opacity="0.42"/>
      <path d="M40 82 Q125 6 218 82" fill="none" stroke="currentColor" stroke-width="2.2" stroke-dasharray="4 3"/>`,
    english: `
      <rect x="44" y="24" width="96" height="44" rx="12" fill="currentColor" opacity="0.2" stroke="currentColor" stroke-width="2.2"/>
      <text x="92" y="52" text-anchor="middle" fill="currentColor" font-size="16" font-weight="800" font-family="Plus Jakarta Sans, sans-serif">HELLO!</text>
      <rect x="122" y="50" width="96" height="40" rx="12" fill="currentColor" opacity="0.88"/>
      <text x="170" y="75" text-anchor="middle" fill="#ffffff" font-size="14" font-weight="700" font-family="Plus Jakarta Sans, sans-serif">5 ENGINES</text>`,
    language: `
      <rect x="42" y="24" width="102" height="44" rx="12" fill="currentColor" opacity="0.2" stroke="currentColor" stroke-width="2.2"/>
      <text x="93" y="52" text-anchor="middle" fill="currentColor" font-size="15" font-weight="800" font-family="Plus Jakarta Sans, sans-serif">LENGUAJE</text>
      <rect x="118" y="50" width="102" height="40" rx="12" fill="currentColor" opacity="0.88"/>
      <text x="169" y="75" text-anchor="middle" fill="#ffffff" font-size="14" font-weight="700" font-family="Plus Jakarta Sans, sans-serif">7 MOTORES</text>`,
  };

  const inner = artworks[topic] || artworks.algebra;
  return `<svg class="lab-art-svg" viewBox="0 0 260 112" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${gridPattern}${inner}</svg>`;
}
