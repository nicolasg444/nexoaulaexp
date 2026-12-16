import { getSubjectIcon, getLabVisualSvg } from './visuals.js';

// ============================================================================
// Application State (Synchronized with URL Hash & localStorage)
// ============================================================================
const STORAGE_KEY = 'nexoexp_user_state_v1';

const SUBJECT_THEMES = {
  all: {
    rgb: '2, 132, 199',
    rgb2: '79, 70, 229',
    gradient: 'linear-gradient(135deg, #00d4aa 0%, #0284c7 52%, #4f46e5 100%)',
    eyebrow: 'Ecosistema Interactivo 2D & 3D · Sincronizado por Asignaturas',
    titleHtml: 'Experimenta la ciencia y el conocimiento en <span class="gradient-text">tiempo real</span>',
    subtitle: 'Explora simuladores interactivos de Física 2D y 3D, laboratorios dinámicos de Matemáticas y constructores inteligentes de Inglés y Lengua Castellana en un solo lugar.',
  },
  fisica: {
    rgb: '2, 132, 199',
    rgb2: '6, 182, 212',
    gradient: 'linear-gradient(135deg, #0284c7 0%, #06b6d4 100%)',
    eyebrow: 'Asignatura Sincronizada · Física Experimental 2D y 3D WebGL',
    titleHtml: 'Laboratorios de <span class="gradient-text">Física 2D y 3D</span>',
    subtitle: 'Domina cinemática, leyes de Newton, fluidos, ondas, óptica, electromagnetismo y simulaciones planetarias tridimensionales con motor WebGL.',
  },
  matematicas: {
    rgb: '79, 70, 229',
    rgb2: '124, 58, 237',
    gradient: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
    eyebrow: 'Asignatura Sincronizada · 6 Ramas Dinámicas de Matemáticas',
    titleHtml: 'Laboratorios de <span class="gradient-text">Matemáticas</span>',
    subtitle: 'Visualiza conceptos de Aritmética, Álgebra, Geometría, Trigonometría, Cálculo Diferencial y Estadística con gráficas interactivas en vivo.',
  },
  ingles: {
    rgb: '5, 150, 105',
    rgb2: '16, 185, 129',
    gradient: 'linear-gradient(135deg, #059669 0%, #10b981 100%)',
    eyebrow: 'Asignatura Sincronizada · English Interactive Activity Studio',
    titleHtml: 'Laboratorio de <span class="gradient-text">Inglés Interactivo</span>',
    subtitle: 'Diseña, personaliza y juega actividades dinámicas con 5 motores completos de vocabulario, gramática, comprensión y exportación a Excel.',
  },
  'lengua-castellana': {
    rgb: '234, 88, 12',
    rgb2: '245, 158, 11',
    gradient: 'linear-gradient(135deg, #ea580c 0%, #f59e0b 100%)',
    eyebrow: 'Asignatura Sincronizada · Taller Creativo de Lengua Castellana',
    titleHtml: 'Laboratorio de <span class="gradient-text">Lengua Castellana</span>',
    subtitle: 'Construye experiencias gamificadas de comprensión lectora, ortografía, semántica y producción textual con 7 motores interactivos.',
  },
};

const SUITE_DETAILS = {
  ingles: {
    badge: 'Suite Completa v2.0 · Lista para usar',
    title: 'Constructor de Actividades de Inglés — 5 Motores Completos',
    description: 'Crea actividades interactivas en segundos, impórtalas desde Excel, compártelas mediante enlace comprimido o practícalas directamente en clase.',
    engines: ['Vocabulario & Matching', 'Gramática Interactiva', 'Retos de Lectura', 'Importación Excel (XLSX)', 'Enlace Compartible'],
  },
  'lengua-castellana': {
    badge: 'Suite Completa v2.0 · Lista para usar',
    title: 'Constructor de Actividades de Lenguaje — 7 Motores Completos',
    description: 'Entorno integral para docentes y estudiantes con 7 mecánicas interactivas para potenciar comprensión lectora, ortografía, vocabulario y análisis textual.',
    engines: ['7 Motores Pedagógicos', 'Comprensión Lectora', 'Ortografía & Semántica', 'Importación Excel (XLSX)', 'Exportación & Enlace Directo'],
  },
};

const state = {
  catalog: null,
  subject: 'all',
  subarea: 'all',
  dimension: 'all',
  query: '',
  favoritesOnly: false,
  activeLabId: null,
  drawerOpen: false,
  favorites: new Set(),
  completed: new Set(),
  theme: 'light',
};

// ============================================================================
// Persistence (Theme, Favorites, Completed Progress)
// ============================================================================
function loadUserState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.favorites)) state.favorites = new Set(parsed.favorites);
      if (Array.isArray(parsed.completed)) state.completed = new Set(parsed.completed);
      if (parsed.theme === 'dark' || parsed.theme === 'light') state.theme = parsed.theme;
    }
  } catch {
    // Ignore storage errors in restricted contexts
  }
  document.documentElement.setAttribute('data-theme', state.theme);
}

function saveUserState() {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        favorites: Array.from(state.favorites),
        completed: Array.from(state.completed),
        theme: state.theme,
      })
    );
  } catch {
    // Ignore storage errors
  }
}

// ============================================================================
// URL Hash Deep-Link Synchronization
// ============================================================================
function parseHash() {
  const hash = window.location.hash.replace(/^#/, '');
  const params = new URLSearchParams(hash);
  return {
    subject: params.get('asignatura') || 'all',
    subarea: params.get('rama') || 'all',
    dim: params.get('dim') || 'all',
    lab: params.get('lab') || null,
  };
}

function syncUrlHash() {
  const params = new URLSearchParams();
  if (state.subject !== 'all') params.set('asignatura', state.subject);
  if (state.subarea !== 'all') params.set('rama', state.subarea);
  if (state.dimension !== 'all') params.set('dim', state.dimension);
  if (state.activeLabId) params.set('lab', state.activeLabId);
  const str = params.toString();
  const nextHash = str ? `#${str}` : '#asignatura=all';
  if (window.location.hash !== nextHash) {
    history.replaceState(null, '', nextHash);
  }
}

// ============================================================================
// Filtering & Subject Context Logic
// ============================================================================
function getSubjectTheme(subjectId) {
  return SUBJECT_THEMES[subjectId] || SUBJECT_THEMES.all;
}

function getScopedLabs(includeSearchAndSubarea = true) {
  if (!state.catalog) return [];
  return state.catalog.labs.filter((lab) => {
    if (state.subject !== 'all' && lab.subjectId !== state.subject) return false;
    if (!includeSearchAndSubarea) return true;
    if (state.subarea !== 'all' && lab.subareaId !== state.subarea) return false;
    if (state.dimension !== 'all' && lab.dimension !== state.dimension) return false;
    if (state.favoritesOnly && !state.favorites.has(lab.id)) return false;
    if (state.query.trim()) {
      const q = normalizeText(state.query);
      const hay = normalizeText(
        `${lab.title} ${lab.rawTitle} ${lab.moduleCode} ${lab.subjectName} ${lab.subareaName} ${lab.description} ${lab.tags.join(' ')} ${lab.dimension}`
      );
      return q.split(/\s+/).every((word) => hay.includes(word));
    }
    return true;
  });
}

function normalizeText(str) {
  return (str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

// ============================================================================
// Interactive Hero Scientific Node Canvas (Synchronizes color to active subject!)
// ============================================================================
let heroParticles = [];
let heroCanvasCtx = null;
let heroCanvasEl = null;

function initHeroCanvas() {
  heroCanvasEl = document.getElementById('heroCanvas');
  if (!heroCanvasEl) return;
  heroCanvasCtx = heroCanvasEl.getContext('2d');

  const resize = () => {
    const rect = heroCanvasEl.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    heroCanvasEl.width = rect.width * dpr;
    heroCanvasEl.height = rect.height * dpr;
    heroCanvasCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = Math.max(18, Math.min(42, Math.floor(rect.width / 34)));
    heroParticles = Array.from({ length: count }, () => ({
      x: Math.random() * rect.width,
      y: Math.random() * rect.height,
      vx: (Math.random() - 0.5) * 0.42,
      vy: (Math.random() - 0.5) * 0.42,
      r: 2 + Math.random() * 2.4,
    }));
  };

  resize();
  window.addEventListener('resize', resize);

  const draw = () => {
    if (!heroCanvasCtx || !heroCanvasEl) return;
    const rect = heroCanvasEl.parentElement.getBoundingClientRect();
    const w = rect.width;
    const h = rect.height;
    heroCanvasCtx.clearRect(0, 0, w, h);

    const theme = getSubjectTheme(state.subject);
    const rgb = theme.rgb;
    const rgb2 = theme.rgb2;

    for (let i = 0; i < heroParticles.length; i++) {
      const p = heroParticles[i];
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0 || p.x > w) p.vx *= -1;
      if (p.y < 0 || p.y > h) p.vy *= -1;

      for (let j = i + 1; j < heroParticles.length; j++) {
        const q = heroParticles[j];
        const dx = p.x - q.x;
        const dy = p.y - q.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 135) {
          const alpha = (1 - dist / 135) * 0.22;
          heroCanvasCtx.strokeStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
          heroCanvasCtx.lineWidth = 1.1;
          heroCanvasCtx.beginPath();
          heroCanvasCtx.moveTo(p.x, p.y);
          heroCanvasCtx.lineTo(q.x, q.y);
          heroCanvasCtx.stroke();
        }
      }

      heroCanvasCtx.fillStyle = i % 2 === 0 ? `rgba(${rgb}, 0.45)` : `rgba(${rgb2}, 0.42)`;
      heroCanvasCtx.beginPath();
      heroCanvasCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      heroCanvasCtx.fill();
    }

    requestAnimationFrame(draw);
  };

  requestAnimationFrame(draw);
}

// ============================================================================
// Rendering Functions
// ============================================================================
function renderAll() {
  if (!state.catalog) return;

  // Synchronize root HTML data-subject attribute (triggers entire color system!)
  document.documentElement.setAttribute('data-subject', state.subject);

  renderNavbarSubjects();
  renderHeroContext();
  renderSubjectsDock();
  renderContextToolbar();
  renderSuiteSpotlight();
  renderCatalog();
  renderFavBadge();
  syncUrlHash();
}

function renderNavbarSubjects() {
  const nav = document.getElementById('navSubjects');
  const { subjects, stats } = state.catalog;

  const items = [
    { id: 'all', name: 'Todas', count: stats.totalLabs },
    ...subjects.map((s) => ({ id: s.id, name: s.shortName, count: s.count })),
  ];

  nav.innerHTML = items
    .map(
      (item) => `
      <button type="button" class="nav-pill ${state.subject === item.id ? 'active' : ''}" data-select-subject="${item.id}">
        <span>${escapeHtml(item.name)}</span>
        <span class="pill-count">${item.count}</span>
      </button>
    `
    )
    .join('');
}

function renderHeroContext() {
  const theme = getSubjectTheme(state.subject);
  const scoped = getScopedLabs(false);
  const completedCount = scoped.filter((l) => state.completed.has(l.id)).length;
  const pct = scoped.length ? Math.round((completedCount / scoped.length) * 100) : 0;

  document.getElementById('heroEyebrowText').textContent = theme.eyebrow;
  document.getElementById('heroTitle').innerHTML = theme.titleHtml;
  document.getElementById('heroSubtitle').textContent = theme.subtitle;

  const activeSubjectObj = state.catalog.subjects.find((s) => s.id === state.subject);
  document.getElementById('statsPanelTitle').textContent = activeSubjectObj
    ? `Asignatura: ${activeSubjectObj.name}`
    : 'Catálogo Sincronizado';
  document.getElementById('statsPanelSubtitle').textContent = activeSubjectObj
    ? `${activeSubjectObj.subareas.length} ${activeSubjectObj.subareas.length === 1 ? 'área activa' : 'ramas sincronizadas'}`
    : `${state.catalog.stats.totalSubjects} asignaturas · ${state.catalog.stats.totalSubareas} áreas activas`;

  document.getElementById('kpiTotal').textContent = scoped.length;
  document.getElementById('kpi2d').textContent = scoped.filter((l) => l.dimension === '2d').length;
  document.getElementById('kpi3d').textContent = scoped.filter((l) => l.dimension === '3d').length;
  document.getElementById('kpiCompleted').textContent = `${pct}%`;

  document.getElementById('progressLabel').textContent =
    completedCount === 1 ? '1 laboratorio explorado' : `${completedCount} laboratorios explorados`;
  document.getElementById('progressRatio').textContent = `${completedCount} / ${scoped.length}`;
  document.getElementById('progressFill').style.width = `${pct}%`;
}

function renderSubjectsDock() {
  const grid = document.getElementById('subjectsGrid');
  const { subjects, stats, labs } = state.catalog;

  const allCompleted = labs.filter((l) => state.completed.has(l.id)).length;
  const allPct = stats.totalLabs ? Math.round((allCompleted / stats.totalLabs) * 100) : 0;

  const cards = [
    {
      id: 'all',
      name: 'Todas',
      icon: 'all',
      count: stats.totalLabs,
      meta: `${stats.total2d} en 2D · ${stats.total3d} en 3D WebGL`,
      pct: allPct,
      rgb: SUBJECT_THEMES.all.rgb,
      gradient: SUBJECT_THEMES.all.gradient,
    },
    ...subjects.map((s) => {
      const sLabs = labs.filter((l) => l.subjectId === s.id);
      const sDone = sLabs.filter((l) => state.completed.has(l.id)).length;
      const sPct = s.count ? Math.round((sDone / s.count) * 100) : 0;
      const t = getSubjectTheme(s.id);
      const meta =
        s.count3d > 0
          ? `${s.count2d} en 2D · ${s.count3d} en 3D WebGL`
          : s.subareas.length > 1
          ? s.subareas.map((sub) => sub.name).slice(0, 4).join(', ')
          : s.tagline;
      return {
        id: s.id,
        name: s.name,
        icon: s.icon,
        count: s.count,
        meta,
        pct: sPct,
        rgb: t.rgb,
        gradient: t.gradient,
      };
    }),
  ];

  grid.innerHTML = cards
    .map(
      (c) => `
      <button
        type="button"
        class="subject-card ${state.subject === c.id ? 'active' : ''}"
        data-select-subject="${c.id}"
        style="--card-rgb: ${c.rgb}; --card-gradient: ${c.gradient};"
      >
        <div class="subject-card-top">
          <div class="subject-icon-box">${getSubjectIcon(c.icon, 21)}</div>
          <span class="subject-count-pill">${c.count} ${c.count === 1 ? 'lab' : 'labs'}</span>
        </div>
        <div class="subject-card-name">${escapeHtml(c.name)}</div>
        <div class="subject-card-meta">${escapeHtml(c.meta)}</div>
        <div class="subject-mini-progress" title="${c.pct}% completado">
          <span style="width: ${c.pct}%"></span>
        </div>
      </button>
    `
    )
    .join('');
}

function renderContextToolbar() {
  const pillsWrap = document.getElementById('subareaPills');
  const dimSwitch = document.getElementById('dimensionSwitch');
  const counterEl = document.getElementById('resultCounter');

  const activeSubject = state.catalog.subjects.find((s) => s.id === state.subject);
  const filtered = getScopedLabs(true);

  if (!activeSubject) {
    // Viewing ALL subjects: show quick topic/subject jumps
    const pills = [
      { id: 'all', label: 'Todo el catálogo', icon: 'all', count: state.catalog.stats.totalLabs },
      ...state.catalog.subjects.map((s) => ({
        id: `subj:${s.id}`,
        label: s.name,
        icon: s.icon,
        count: s.count,
      })),
    ];

    pillsWrap.innerHTML = pills
      .map(
        (p) => `
        <button type="button" class="subarea-pill ${p.id === 'all' && !state.favoritesOnly ? 'active' : ''}" data-quick-pill="${p.id}">
          ${getSubjectIcon(p.icon, 15)}
          <span>${escapeHtml(p.label)}</span>
          <span class="sub-count">${p.count}</span>
        </button>
      `
      )
      .join('');
  } else {
    // Viewing a specific subject: show its synchronized sub-areas!
    const pills = [
      { id: 'all', label: `Todo ${activeSubject.shortName}`, icon: activeSubject.icon, count: activeSubject.count },
      ...activeSubject.subareas.map((sub) => ({
        id: sub.id,
        label: sub.name,
        icon: sub.icon,
        count: sub.count,
      })),
    ];

    pillsWrap.innerHTML = pills
      .map(
        (p) => `
        <button type="button" class="subarea-pill ${state.subarea === p.id ? 'active' : ''}" data-select-subarea="${p.id}">
          ${getSubjectIcon(p.icon, 15)}
          <span>${escapeHtml(p.label)}</span>
          <span class="sub-count">${p.count}</span>
        </button>
      `
      )
      .join('');
  }

  // Show 2D/3D switch only when relevant (All or Física)
  const has3dInScope = getScopedLabs(false).some((l) => l.dimension === '3d');
  dimSwitch.hidden = !has3dInScope;
  dimSwitch.querySelectorAll('.dim-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.dim === state.dimension);
  });

  counterEl.textContent =
    filtered.length === 1
      ? '1 laboratorio disponible'
      : `${filtered.length} laboratorios disponibles`;
}

function renderSuiteSpotlight() {
  const section = document.getElementById('suiteSpotlightSection');
  const container = document.getElementById('suiteSpotlightContainer');
  const suite = SUITE_DETAILS[state.subject];

  if (!suite || state.query.trim() || state.favoritesOnly) {
    section.hidden = true;
    container.innerHTML = '';
    return;
  }

  const lab = state.catalog.labs.find((l) => l.subjectId === state.subject);
  if (!lab) {
    section.hidden = true;
    return;
  }

  section.hidden = false;
  container.innerHTML = `
    <div class="suite-banner">
      <div>
        <div class="suite-badge">✦ ${escapeHtml(suite.badge)}</div>
        <h3>${escapeHtml(suite.title)}</h3>
        <p>${escapeHtml(suite.description)}</p>
        <div class="engine-chips">
          ${suite.engines.map((e) => `<span class="engine-chip">${escapeHtml(e)}</span>`).join('')}
        </div>
      </div>
      <button type="button" class="suite-launch-btn" data-open-lab="${lab.id}">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polygon points="6 3 20 12 6 21 6 3"/></svg>
        <span>Iniciar Constructor</span>
      </button>
    </div>
  `;
}

function renderCatalog() {
  const container = document.getElementById('catalogContainer');
  const labs = getScopedLabs(true);

  if (labs.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <h3>No encontramos laboratorios con ese filtro</h3>
        <p>${state.favoritesOnly ? 'Aún no has guardado favoritos en esta asignatura.' : 'Prueba con otra palabra clave o restablece los filtros activos.'}</p>
        <button type="button" class="btn-reset-filters" id="resetFiltersBtn">Mostrar todos los laboratorios</button>
      </div>
    `;
    document.getElementById('resetFiltersBtn')?.addEventListener('click', resetAllFilters);
    return;
  }

  // Group labs cleanly by Subject + Subarea when not searching, or flat grid when searching
  const isFlat = Boolean(state.query.trim()) || state.subarea !== 'all';

  if (isFlat) {
    container.innerHTML = `<div class="labs-grid">${labs.map((lab, idx) => renderLabCard(lab, idx)).join('')}</div>`;
    return;
  }

  const groups = [];
  const groupMap = new Map();

  for (const lab of labs) {
    const key = state.subject === 'all' ? lab.subjectId : lab.subareaId;
    if (!groupMap.has(key)) {
      const subj = state.catalog.subjects.find((s) => s.id === lab.subjectId);
      const subObj = subj?.subareas.find((sa) => sa.id === lab.subareaId);
      const title =
        state.subject === 'all'
          ? lab.subjectName
          : lab.subareaName;
      const icon = state.subject === 'all' ? subj?.icon || 'atom' : subObj?.icon || 'shapes';
      const theme = getSubjectTheme(lab.subjectId);

      const group = { key, title, icon, rgb: theme.rgb, labs: [] };
      groupMap.set(key, group);
      groups.push(group);
    }
    groupMap.get(key).labs.push(lab);
  }

  container.innerHTML = groups
    .map(
      (g) => `
      <div class="group-block" style="--group-rgb: ${g.rgb};">
        <div class="group-header">
          <div class="group-title-wrap">
            <div class="group-icon">${getSubjectIcon(g.icon, 18)}</div>
            <h3 class="group-title">${escapeHtml(g.title)}</h3>
          </div>
          <span class="group-badge">${g.labs.length} ${g.labs.length === 1 ? 'módulo' : 'módulos'}</span>
        </div>
        <div class="labs-grid">
          ${g.labs.map((lab, idx) => renderLabCard(lab, idx)).join('')}
        </div>
      </div>
    `
    )
    .join('');
}

function renderLabCard(lab, index) {
  const theme = getSubjectTheme(lab.subjectId);
  const isFav = state.favorites.has(lab.id);
  const isDone = state.completed.has(lab.id);
  const delay = Math.min(index * 25, 280);

  return `
    <article
      class="lab-card ${isDone ? 'is-completed' : ''}"
      style="--card-rgb: ${theme.rgb}; --card-rgb-2: ${theme.rgb2}; animation-delay: ${delay}ms;"
    >
      <div class="lab-visual" data-open-lab="${lab.id}">
        <div class="lab-visual-top">
          <div class="lab-badges-left">
            <span class="code-chip">${escapeHtml(lab.moduleCode)}</span>
            <span class="dim-chip ${lab.dimension === '3d' ? 'is-3d' : 'is-2d'}">
              ${lab.dimension === '3d' ? '3D WebGL' : '2D'}
            </span>
          </div>
          <div class="card-quick-tools">
            <button
              type="button"
              class="card-mini-btn ${isFav ? 'fav-active' : ''}"
              data-toggle-fav="${lab.id}"
              title="${isFav ? 'Quitar de favoritos' : 'Añadir a favoritos'}"
              aria-label="Favorito"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
            </button>
          </div>
        </div>

        ${getLabVisualSvg(lab.topic, lab.dimension)}

        ${
          isDone
            ? `<span class="completed-pill">✓ Explorado</span>`
            : ''
        }
      </div>

      <div class="lab-body">
        <div class="lab-meta-line">
          <span>${escapeHtml(lab.subjectName)}</span>
          ${lab.subareaName !== lab.subjectName ? `<span>·</span><span>${escapeHtml(lab.subareaName)}</span>` : ''}
        </div>

        <h4 class="lab-title" data-open-lab="${lab.id}">${escapeHtml(lab.title)}</h4>
        <p class="lab-desc">${escapeHtml(lab.description)}</p>

        <div class="lab-tags">
          ${lab.tags.map((t) => `<span class="lab-tag">${escapeHtml(t)}</span>`).join('')}
        </div>

        <div class="lab-actions">
          <button type="button" class="btn-open-lab" data-open-lab="${lab.id}">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polygon points="6 3 20 12 6 21 6 3"/></svg>
            <span>Abrir Laboratorio</span>
          </button>

          <button type="button" class="btn-secondary-icon" data-copy-lab="${lab.id}" title="Copiar enlace directo">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>
          </button>

          <a href="${lab.url}" target="_blank" rel="noopener noreferrer" class="btn-secondary-icon" title="Abrir en nueva pestaña">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" x2="21" y1="14" y2="3"/></svg>
          </a>
        </div>
      </div>
    </article>
  `;
}

function renderFavBadge() {
  const badge = document.getElementById('favCountBadge');
  const btn = document.getElementById('favoritesToggleBtn');
  const count = state.favorites.size;
  badge.hidden = count === 0;
  badge.textContent = String(count);
  btn.setAttribute('aria-pressed', String(state.favoritesOnly));
}

// ============================================================================
// Full-Screen NexoExp Lab Studio Viewer
// ============================================================================
function openLabStudio(labId) {
  if (!state.catalog) return;
  const lab = state.catalog.labs.find((l) => l.id === labId);
  if (!lab) return;

  state.activeLabId = lab.id;
  document.documentElement.setAttribute('data-subject', lab.subjectId);

  const overlay = document.getElementById('studioOverlay');
  const iframe = document.getElementById('studioIframe');
  const loader = document.getElementById('studioLoader');

  document.getElementById('studioSubjectPill').textContent =
    lab.subareaName !== lab.subjectName ? `${lab.subjectName} · ${lab.subareaName}` : lab.subjectName;
  document.getElementById('studioCode').textContent = lab.moduleCode;
  document.getElementById('studioTitle').textContent = lab.title;
  document.getElementById('studioExternalLink').href = lab.url;
  document.getElementById('studioLoaderText').textContent = `Cargando ${lab.title}...`;

  // Update studio fav & completion states
  updateStudioStatusButtons(lab.id);

  // Sibling navigation within the same subject
  const siblings = state.catalog.labs.filter((l) => l.subjectId === lab.subjectId);
  const idx = siblings.findIndex((l) => l.id === lab.id);
  const prevBtn = document.getElementById('studioPrevBtn');
  const nextBtn = document.getElementById('studioNextBtn');
  prevBtn.disabled = idx <= 0;
  nextBtn.disabled = idx >= siblings.length - 1;
  prevBtn.dataset.targetLab = idx > 0 ? siblings[idx - 1].id : '';
  nextBtn.dataset.targetLab = idx < siblings.length - 1 ? siblings[idx + 1].id : '';

  renderStudioDrawer(lab, siblings);

  // Load iframe cleanly
  loader.classList.remove('hidden');
  iframe.onload = () => {
    loader.classList.add('hidden');
  };
  iframe.src = lab.url;

  overlay.hidden = false;
  document.body.classList.add('studio-open');
  syncUrlHash();
}

function closeLabStudio() {
  const overlay = document.getElementById('studioOverlay');
  const iframe = document.getElementById('studioIframe');
  overlay.hidden = true;
  document.body.classList.remove('studio-open');
  iframe.src = 'about:blank';
  state.activeLabId = null;
  state.drawerOpen = false;
  document.getElementById('studioDrawer').hidden = true;
  document.documentElement.setAttribute('data-subject', state.subject);
  renderHeroContext();
  renderSubjectsDock();
  renderCatalog();
  syncUrlHash();
}

function updateStudioStatusButtons(labId) {
  const isDone = state.completed.has(labId);
  const isFav = state.favorites.has(labId);

  const compBtn = document.getElementById('studioCompleteBtn');
  compBtn.classList.toggle('is-done', isDone);
  compBtn.querySelector('span').textContent = isDone ? 'Completado ✓' : 'Marcar listo';

  const favBtn = document.getElementById('studioFavBtn');
  favBtn.classList.toggle('active-star', isFav);
}

function renderStudioDrawer(activeLab, siblings) {
  document.getElementById('drawerSubjectTitle').textContent = activeLab.subjectName;
  document.getElementById('drawerSubjectCount').textContent = `${siblings.length} ${siblings.length === 1 ? 'módulo' : 'módulos'}`;

  const list = document.getElementById('drawerList');
  list.innerHTML = siblings
    .map((item) => {
      const done = state.completed.has(item.id);
      return `
        <button type="button" class="drawer-item ${item.id === activeLab.id ? 'active' : ''}" data-drawer-lab="${item.id}">
          <span class="drawer-item-code">${escapeHtml(item.moduleCode)}</span>
          <div>
            <div class="drawer-item-title">${escapeHtml(item.title)} ${done ? '✓' : ''}</div>
            <div class="drawer-item-sub">${escapeHtml(item.subareaName)} · ${item.dimension.toUpperCase()}</div>
          </div>
        </button>
      `;
    })
    .join('');
}

// ============================================================================
// Actions & Helpers
// ============================================================================
function selectSubject(subjectId) {
  state.subject = subjectId;
  state.subarea = 'all';
  state.dimension = 'all';
  state.favoritesOnly = false;
  renderAll();
}

function resetAllFilters() {
  state.subject = 'all';
  state.subarea = 'all';
  state.dimension = 'all';
  state.query = '';
  state.favoritesOnly = false;
  const input = document.getElementById('searchInput');
  input.value = '';
  document.getElementById('searchClearBtn').hidden = true;
  renderAll();
}

function toggleFavorite(labId) {
  if (state.favorites.has(labId)) {
    state.favorites.delete(labId);
    showToast('Eliminado de favoritos');
  } else {
    state.favorites.add(labId);
    showToast('Guardado en favoritos ★');
  }
  saveUserState();
  renderFavBadge();
  renderCatalog();
  if (state.activeLabId === labId) updateStudioStatusButtons(labId);
}

function toggleCompleted(labId) {
  if (state.completed.has(labId)) {
    state.completed.delete(labId);
    showToast('Marcado como pendiente');
  } else {
    state.completed.add(labId);
    showToast('¡Laboratorio marcado como completado! ✓');
  }
  saveUserState();
  renderHeroContext();
  renderSubjectsDock();
  if (state.activeLabId === labId) {
    updateStudioStatusButtons(labId);
    const lab = state.catalog.labs.find((l) => l.id === labId);
    if (lab) {
      const siblings = state.catalog.labs.filter((l) => l.subjectId === lab.subjectId);
      renderStudioDrawer(lab, siblings);
    }
  }
}

async function copyLabShareLink(labId) {
  const lab = state.catalog?.labs.find((l) => l.id === labId);
  if (!lab) return;
  const shareUrl = `${window.location.origin}${window.location.pathname}#asignatura=${lab.subjectId}&lab=${lab.id}`;
  try {
    await navigator.clipboard.writeText(shareUrl);
    showToast('Enlace directo copiado al portapapeles');
  } catch {
    showToast('Comparte esta URL desde la barra del navegador');
  }
}

let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.hidden = true;
  }, 2400);
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// ============================================================================
// Event Wiring
// ============================================================================
function wireEvents() {
  // Delegated clicks across catalog, nav, subjects, subareas, drawer
  document.addEventListener('click', (e) => {
    const subjBtn = e.target.closest('[data-select-subject]');
    if (subjBtn) {
      selectSubject(subjBtn.dataset.selectSubject);
      return;
    }

    const subareaBtn = e.target.closest('[data-select-subarea]');
    if (subareaBtn) {
      state.subarea = subareaBtn.dataset.selectSubarea;
      if (state.subarea === 'fisica-3d') state.dimension = '3d';
      else if (state.subarea === 'fisica-2d') state.dimension = '2d';
      else state.dimension = 'all';
      renderAll();
      return;
    }

    const quickPill = e.target.closest('[data-quick-pill]');
    if (quickPill) {
      const val = quickPill.dataset.quickPill;
      if (val === 'all') {
        resetAllFilters();
      } else if (val.startsWith('subj:')) {
        selectSubject(val.slice(5));
      }
      return;
    }

    const favBtn = e.target.closest('[data-toggle-fav]');
    if (favBtn) {
      e.stopPropagation();
      toggleFavorite(favBtn.dataset.toggleFav);
      return;
    }

    const copyBtn = e.target.closest('[data-copy-lab]');
    if (copyBtn) {
      e.stopPropagation();
      copyLabShareLink(copyBtn.dataset.copyLab);
      return;
    }

    const openLab = e.target.closest('[data-open-lab]');
    if (openLab) {
      openLabStudio(openLab.dataset.openLab);
      return;
    }

    const drawerLab = e.target.closest('[data-drawer-lab]');
    if (drawerLab) {
      openLabStudio(drawerLab.dataset.drawerLab);
      if (window.innerWidth <= 680) {
        state.drawerOpen = false;
        document.getElementById('studioDrawer').hidden = true;
      }
    }
  });

  // Brand home
  document.getElementById('brandHome').addEventListener('click', (e) => {
    e.preventDefault();
    resetAllFilters();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // Search input
  const searchInput = document.getElementById('searchInput');
  const clearBtn = document.getElementById('searchClearBtn');
  searchInput.addEventListener('input', () => {
    state.query = searchInput.value;
    clearBtn.hidden = !state.query;
    renderContextToolbar();
    renderSuiteSpotlight();
    renderCatalog();
  });

  clearBtn.addEventListener('click', () => {
    searchInput.value = '';
    state.query = '';
    clearBtn.hidden = true;
    searchInput.focus();
    renderContextToolbar();
    renderSuiteSpotlight();
    renderCatalog();
  });

  document.getElementById('searchFocusBtn').addEventListener('click', () => {
    searchInput.focus();
    searchInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  // 3D Shortcut button
  document.getElementById('shortcut3dBtn').addEventListener('click', () => {
    state.subject = 'fisica';
    state.subarea = 'fisica-3d';
    state.dimension = '3d';
    state.favoritesOnly = false;
    renderAll();
    document.getElementById('catalogSection').scrollIntoView({ behavior: 'smooth' });
  });

  // Dimension buttons
  document.getElementById('dimensionSwitch').addEventListener('click', (e) => {
    const btn = e.target.closest('.dim-btn');
    if (!btn) return;
    state.dimension = btn.dataset.dim;
    if (state.subject === 'fisica') {
      state.subarea = state.dimension === '3d' ? 'fisica-3d' : state.dimension === '2d' ? 'fisica-2d' : 'all';
    }
    renderAll();
  });

  // Favorites filter toggle
  document.getElementById('favoritesToggleBtn').addEventListener('click', () => {
    state.favoritesOnly = !state.favoritesOnly;
    renderFavBadge();
    renderContextToolbar();
    renderSuiteSpotlight();
    renderCatalog();
  });

  // Light / Dark Theme toggle
  document.getElementById('themeToggleBtn').addEventListener('click', () => {
    state.theme = state.theme === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', state.theme);
    saveUserState();
  });

  // Studio controls
  document.getElementById('studioCloseBtn').addEventListener('click', closeLabStudio);

  document.getElementById('studioDrawerBtn').addEventListener('click', () => {
    state.drawerOpen = !state.drawerOpen;
    document.getElementById('studioDrawer').hidden = !state.drawerOpen;
  });

  document.getElementById('drawerCloseBtn').addEventListener('click', () => {
    state.drawerOpen = false;
    document.getElementById('studioDrawer').hidden = true;
  });

  document.getElementById('studioPrevBtn').addEventListener('click', (e) => {
    const id = e.currentTarget.dataset.targetLab;
    if (id) openLabStudio(id);
  });

  document.getElementById('studioNextBtn').addEventListener('click', (e) => {
    const id = e.currentTarget.dataset.targetLab;
    if (id) openLabStudio(id);
  });

  document.getElementById('studioCompleteBtn').addEventListener('click', () => {
    if (state.activeLabId) toggleCompleted(state.activeLabId);
  });

  document.getElementById('studioFavBtn').addEventListener('click', () => {
    if (state.activeLabId) toggleFavorite(state.activeLabId);
  });

  document.getElementById('studioShareBtn').addEventListener('click', () => {
    if (state.activeLabId) copyLabShareLink(state.activeLabId);
  });

  document.getElementById('studioReloadBtn').addEventListener('click', () => {
    if (!state.activeLabId) return;
    const iframe = document.getElementById('studioIframe');
    const loader = document.getElementById('studioLoader');
    loader.classList.remove('hidden');
    iframe.src = iframe.src;
  });

  document.getElementById('studioFullscreenBtn').addEventListener('click', () => {
    const overlay = document.getElementById('studioOverlay');
    if (!document.fullscreenElement) {
      overlay.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  });

  // Keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && state.activeLabId) {
      closeLabStudio();
      return;
    }
    if ((e.key === '/' || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) && !state.activeLabId) {
      if (document.activeElement !== searchInput) {
        e.preventDefault();
        searchInput.focus();
      }
    }
  });
}

// ============================================================================
// Bootstrap
// ============================================================================
async function init() {
  loadUserState();
  wireEvents();
  initHeroCanvas();

  try {
    if (window.__NEXOEXP_CATALOG__) {
      state.catalog = window.__NEXOEXP_CATALOG__;
    } else {
      const res = await fetch('./data/catalog.json', { cache: 'no-cache' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      state.catalog = await res.json();
    }

    const footerMeta = document.getElementById('footerMeta');
    footerMeta.textContent = `${state.catalog.stats.totalLabs} laboratorios sincronizados en ${state.catalog.stats.totalSubjects} asignaturas`;

    // Apply initial hash deep-link
    const initial = parseHash();
    if (initial.subject && (initial.subject === 'all' || state.catalog.subjects.some((s) => s.id === initial.subject))) {
      state.subject = initial.subject;
    }
    if (initial.subarea) state.subarea = initial.subarea;
    if (initial.dim === '2d' || initial.dim === '3d') state.dimension = initial.dim;

    renderAll();

    if (initial.lab && state.catalog.labs.some((l) => l.id === initial.lab)) {
      openLabStudio(initial.lab);
    }
  } catch (err) {
    console.error('Error cargando catálogo NexoExp:', err);
    document.getElementById('catalogContainer').innerHTML = `
      <div class="empty-state">
        <h3>No se pudo cargar el catálogo de laboratorios</h3>
        <p>Ejecuta <code>npm run build</code> y abre el sitio mediante un servidor web o Cloudflare Pages.</p>
      </div>
    `;
  }
}

init();
