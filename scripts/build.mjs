import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const LABS_SRC = path.join(ROOT, 'Laboratorios');
const SRC_DIR = path.join(ROOT, 'src');
const DIST_DIR = path.join(ROOT, 'dist');

// ============================================================================
// Pure Node.js ZIP reader (Central Directory based — cross-platform Windows/Linux)
// ============================================================================
function extractHtmlFromZip(zipPath) {
  const buf = fs.readFileSync(zipPath);
  // Locate End of Central Directory (EOCD) signature 0x06054b50
  let eocdOffset = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65557); i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset === -1) {
    throw new Error(`No se encontró directorio central ZIP en ${zipPath}`);
  }

  const totalEntries = buf.readUInt16LE(eocdOffset + 10);
  const cdOffset = buf.readUInt32LE(eocdOffset + 16);

  const results = [];
  let offset = cdOffset;

  for (let i = 0; i < totalEntries; i++) {
    if (buf.readUInt32LE(offset) !== 0x02014b50) break;
    const compressionMethod = buf.readUInt16LE(offset + 10);
    const compressedSize = buf.readUInt32LE(offset + 20);
    const nameLen = buf.readUInt16LE(offset + 28);
    const extraLen = buf.readUInt16LE(offset + 30);
    const commentLen = buf.readUInt16LE(offset + 32);
    const localHeaderOffset = buf.readUInt32LE(offset + 42);
    const entryName = buf.subarray(offset + 46, offset + 46 + nameLen).toString('utf8');

    offset += 46 + nameLen + extraLen + commentLen;

    if (entryName.endsWith('/') || !entryName.toLowerCase().endsWith('.html')) {
      continue;
    }

    // Read local file header to find exact data offset
    if (buf.readUInt32LE(localHeaderOffset) !== 0x04034b50) continue;
    const localNameLen = buf.readUInt16LE(localHeaderOffset + 26);
    const localExtraLen = buf.readUInt16LE(localHeaderOffset + 28);
    const dataStart = localHeaderOffset + 30 + localNameLen + localExtraLen;
    const rawData = buf.subarray(dataStart, dataStart + compressedSize);

    let contentBuf;
    if (compressionMethod === 0) {
      contentBuf = rawData;
    } else if (compressionMethod === 8) {
      contentBuf = zlib.inflateRawSync(rawData);
    } else {
      throw new Error(`Método de compresión ZIP no soportado (${compressionMethod}) en ${entryName}`);
    }

    results.push({
      entryName,
      fileName: path.basename(entryName),
      content: contentBuf.toString('utf8'),
    });
  }

  return results;
}

// ============================================================================
// Normalization & Metadata Helpers
// ============================================================================
function slugify(str) {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\(\d+\)/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-');
}

function stripCopySuffix(filename) {
  return filename
    .replace(/\.html$/i, '')
    .replace(/\s*\(\d+\)\s*$/, '')
    .trim();
}

function getCopyNumber(filename) {
  const m = filename.match(/\((\d+)\)\.html$/i);
  return m ? parseInt(m[1], 10) : 0;
}

const SUBJECT_META = {
  fisica: {
    id: 'fisica',
    name: 'Física',
    shortName: 'Física',
    order: 1,
    tagline: 'Mecánica, ondas, óptica, electromagnetismo y entornos planetarios 3D',
    description: 'Simuladores interactivos en 2D y entornos inmersivos 3D con Three.js para experimentar leyes físicas en tiempo real.',
    accent: '#0284c7',
    accentSecondary: '#06b6d4',
    accentRgb: '2, 132, 199',
    gradient: 'linear-gradient(135deg, #0284c7 0%, #06b6d4 100%)',
    icon: 'atom',
  },
  matematicas: {
    id: 'matematicas',
    name: 'Matemáticas',
    shortName: 'Matemáticas',
    order: 2,
    tagline: 'Aritmética, Álgebra, Geometría, Trigonometría, Cálculo y Estadística',
    description: 'Laboratorios dinámicos con visualización algebraica, geometría interactiva, cálculo diferencial y simulación probabilística.',
    accent: '#4f46e5',
    accentSecondary: '#7c3aed',
    accentRgb: '79, 70, 229',
    gradient: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
    icon: 'sigma',
  },
  ingles: {
    id: 'ingles',
    name: 'Inglés',
    shortName: 'Inglés',
    order: 3,
    tagline: 'Constructor interactivo con 5 motores de actividades de lengua inglesa',
    description: 'Plataforma creativa para diseñar, practicar y exportar actividades interactivas de vocabulario, gramática y comprensión en inglés.',
    accent: '#059669',
    accentSecondary: '#10b981',
    accentRgb: '5, 150, 105',
    gradient: 'linear-gradient(135deg, #059669 0%, #10b981 100%)',
    icon: 'globe',
  },
  'lengua-castellana': {
    id: 'lengua-castellana',
    name: 'Lengua Castellana',
    shortName: 'Lengua Castellana',
    order: 4,
    tagline: 'Constructor interactivo con 7 motores de lenguaje y comprensión lectora',
    description: 'Entorno interactivo para crear y resolver dinámicas de ortografía, semántica, comprensión lectora y producción textual.',
    accent: '#ea580c',
    accentSecondary: '#f59e0b',
    accentRgb: '234, 88, 12',
    gradient: 'linear-gradient(135deg, #ea580c 0%, #f59e0b 100%)',
    icon: 'book',
  },
};

const SUBAREA_META = {
  aritmetica: { id: 'aritmetica', name: 'Aritmética', order: 1, icon: 'hash' },
  algebra: { id: 'algebra', name: 'Álgebra', order: 2, icon: 'function' },
  geometria: { id: 'geometria', name: 'Geometría', order: 3, icon: 'shapes' },
  trigonometria: { id: 'trigonometria', name: 'Trigonometría', order: 4, icon: 'triangle' },
  calculo: { id: 'calculo', name: 'Cálculo', order: 5, icon: 'curve' },
  estadistica: { id: 'estadistica', name: 'Estadística', order: 6, icon: 'chart' },
  'fisica-2d': { id: 'fisica-2d', name: 'Física 2D', order: 1, icon: 'atom' },
  'fisica-3d': { id: 'fisica-3d', name: 'Física 3D WebGL', order: 2, icon: 'cube' },
  'actividades-ingles': { id: 'actividades-ingles', name: 'Motores Interactivos', order: 1, icon: 'globe' },
  'actividades-lenguaje': { id: 'actividades-lenguaje', name: 'Motores de Lenguaje', order: 1, icon: 'book' },
};

// Physics 2D pedagogical module numbering for early modules without explicit "Módulo X" in filename
const PHYSICS_2D_ORDER_MAP = [
  { match: 'movimiento_parab', num: 1, code: 'M-01', topic: 'projectile', desc: 'Explora lanzamientos balísticos, alcance máximo, altura y descomposición vectorial de velocidades.' },
  { match: 'ca_da_libre', num: 2, code: 'M-02', topic: 'gravity', desc: 'Analiza la caída libre en el vacío frente a la resistencia aerodinámica y velocidad terminal.' },
  { match: 'p_ndulo_simple', num: 3, code: 'M-03', topic: 'pendulum', desc: 'Experimenta oscilaciones del péndulo simple y la transformación continua entre energía cinética y potencial.' },
  { match: 'plano_inclinado', num: 4, code: 'M-04', topic: 'inclined', desc: 'Visualiza diagramas de cuerpo libre, fricción estática/cinética y las leyes de Newton en tiempo real.' },
  { match: 'energ_a_cin_tica', num: 5, code: 'M-05', topic: 'energy', desc: 'Comprueba el principio de conservación de la energía mecánica con gráficas dinámicas de barras y trayectorias.' },
  { match: 'cantidad_de_movimiento', num: 6, code: 'M-06', topic: 'collision', desc: 'Simula choques elásticos e inelásticos analizando impulso, momentum lineal y energía conservada.' },
  { match: 'hidrost_tica', num: 7, code: 'M-07', topic: 'fluids', desc: 'Descubre presión hidrostática, principio de Pascal y empuje de Arquímedes en distintos fluidos.' },
  { match: 'hidrodin_mica', num: 8, code: 'M-08', topic: 'hydrodynamics', desc: 'Estudia caudal, ecuación de continuidad y teorema de Bernoulli en tuberías de sección variable.' },
  { match: 'movimiento_arm_nico', num: 9, code: 'M-09', topic: 'harmonic', desc: 'Modela sistemas masa-resorte, fase, frecuencia angular y energía en el Movimiento Armónico Simple.' },
  { match: 'm_dulo_10', num: 10, code: 'M-10', topic: 'wave', desc: 'Visualiza propagación de ondas, superposición constructiva/destructiva y efecto Doppler acústico.' },
  { match: 'm_dulo_11', num: 11, code: 'M-11', topic: 'sound', desc: 'Experimenta intensidad sonora en decibelios, armónicos, timbre musical y tubos resonantes.' },
  { match: 'm_dulo_12', num: 12, code: 'M-12', topic: 'heat', desc: 'Simula transferencia térmica, calorimetría, dilatación y procesos termodinámicos de gases ideales.' },
  { match: 'm_dulo_13', num: 13, code: 'M-13', topic: 'light', desc: 'Explora el espectro electromagnético, propagación de la luz y experimentos clásicos de su velocidad.' },
  { match: 'm_dulo_14', num: 14, code: 'M-14', topic: 'optics', desc: 'Traza rayos en espejos esféricos, lentes convergentes/divergentes y calcula refracción de Snell.' },
  { match: 'm_dulo_15', num: 15, code: 'M-15', topic: 'interference', desc: 'Simula el experimento de doble rendija de Young, difracción, polarización e interferencia luminosa.' },
  { match: 'm_dulo_16', num: 16, code: 'M-16', topic: 'electrostatics', desc: 'Interactúa con cargas puntuales, ley de Coulomb, líneas de campo eléctrico y potencial electrostático.' },
  { match: 'm_dulo_17', num: 17, code: 'M-17', topic: 'circuits', desc: 'Construye y mide circuitos en serie y paralelo aplicando la ley de Ohm y leyes de Kirchhoff.' },
  { match: 'm_dulo_18', num: 18, code: 'M-18', topic: 'magnet', desc: 'Visualiza campos magnéticos de imanes, espiras y conductores con corriente estacionaria.' },
  { match: 'm_dulo_19', num: 19, code: 'M-19', topic: 'induction', desc: 'Experimenta la ley de Faraday-Lenz, flujo magnético variable y generación de corriente alterna.' },
];

const PHYSICS_3D_DESC_MAP = [
  { match: '3d_01', num: 1, code: '3D-01', topic: 'projectile3d', desc: 'Lanza proyectiles en 3D comparando la gravedad de la Tierra, Luna, Marte y Júpiter con cámara orbital.' },
  { match: '3d_02', num: 2, code: '3D-02', topic: 'pendulum3d', desc: 'Explora trayectorias tridimensionales de péndulos esféricos y cónicos con vectores de tensión.' },
  { match: '3d_03', num: 3, code: '3D-03', topic: 'lorentz3d', desc: 'Observa partículas cargadas en trayectorias helicoidales dentro de un ciclotrón bajo fuerza de Lorentz.' },
  { match: '3d_04', num: 4, code: '3D-04', topic: 'inclined3d', desc: 'Analiza bloques acoplados con poleas, fricción y fuerzas vectoriales sobre planos inclinados en 3D.' },
  { match: '3d_05', num: 5, code: '3D-05', topic: 'optics3d', desc: 'Manipula prismas, lentes 3D y dispersión cromática de la luz blanca en un banco óptico tridimensional.' },
  { match: '3d_06', num: 6, code: '3D-06', topic: 'induction3d', desc: 'Rota bobinas en campos magnéticos 3D para visualizar en vivo el flujo y la señal senoidal de un generador CA.' },
  { match: '3d_07', num: 7, code: '3D-07', topic: 'collision3d', desc: 'Ejecuta colisiones de esferas en el espacio 3D verificando conservación vectorial del momentum.' },
  { match: '3d_08', num: 8, code: '3D-08', topic: 'wave3d', desc: 'Genera interferencia de ondas superficiales en una cubeta 3D animada con fuentes puntuales y rendijas.' },
];

function inferTopicAndDescription({ subjectId, subareaId, dimension, rawFileName, cleanTitle }) {
  const lower = rawFileName.toLowerCase();
  const titleLower = cleanTitle.toLowerCase();

  if (subjectId === 'fisica' && dimension === '2d') {
    for (const item of PHYSICS_2D_ORDER_MAP) {
      if (lower.includes(item.match)) {
        return { order: item.num, moduleCode: item.code, topic: item.topic, description: item.desc };
      }
    }
  }

  if (subjectId === 'fisica' && dimension === '3d') {
    for (const item of PHYSICS_3D_DESC_MAP) {
      if (lower.includes(item.match)) {
        return { order: item.num, moduleCode: item.code, topic: item.topic, description: item.desc };
      }
    }
  }

  // Extract module number/code like "Módulo 1B", "Módulo 4", etc.
  let moduleCode = 'LAB';
  let order = 50;
  const modMatch = cleanTitle.match(/M[oó]dulo\s*(\d+)([A-Z])?/i) || rawFileName.match(/m_dulo_(\d+)([a-z])?/i);
  if (modMatch) {
    const baseNum = parseInt(modMatch[1], 10);
    const letter = modMatch[2] ? modMatch[2].toUpperCase() : '';
    moduleCode = `M-${String(baseNum).padStart(2, '0')}${letter}`;
    const letterOffset = letter ? (letter.charCodeAt(0) - 64) * 0.1 : 0;
    order = baseNum + letterOffset;
  }

  if (subjectId === 'ingles') {
    return {
      order: 1,
      moduleCode: 'ENG-V2',
      topic: 'english',
      description: 'Suite con 5 motores interactivos para crear, jugar y exportar actividades de inglés con soporte Excel y compartición instantánea.',
    };
  }

  if (subjectId === 'lengua-castellana') {
    return {
      order: 1,
      moduleCode: 'ESP-V2',
      topic: 'language',
      description: 'Suite con 7 motores interactivos de lenguaje para comprensión lectora, vocabulario, gramática y retos colaborativos.',
    };
  }

  // Mathematics curated descriptions & topic visuals
  const mathTopicMap = {
    aritmetica: 'numbers',
    algebra: 'algebra',
    geometria: 'geometry',
    trigonometria: 'trig',
    calculo: 'calculus',
    estadistica: 'stats',
  };
  const topic = mathTopicMap[subareaId] || 'algebra';

  const mathDescRules = [
    ['enteros', 'Opera y visualiza números enteros (ℤ) en la recta numérica interactiva con retos paso a paso.'],
    ['teor_a_de_n_meros', 'Explora criterios de divisibilidad, cribado de primos, descomposición factorial, MCD y MCM.'],
    ['razones', 'Analiza razones, proporciones y gráficas dinámicas de proporcionalidad directa e inversa.'],
    ['potenciaci_n', 'Domina leyes de exponentes, radicales y conversiones interactivas en notación científica.'],
    ['factor_com_n', 'Factoriza por factor común, agrupación y visualiza suma/diferencia de cubos en 3D con diagnóstico guiado.'],
    ['ruffini', 'Aplica la regla de Ruffini paso a paso, factorización combinada y simplificación de fracciones algebraicas.'],
    ['polinomios', 'Construye polinomios, visualiza geométricamente productos notables y practica factorización interactiva.'],
    ['ecuaciones_lineales', 'Resuelve ecuaciones lineales, inecuaciones en la recta y sistemas 2×2 con interpretación gráfica.'],
    ['exponenciales', 'Explora crecimiento exponencial, asíntotas y funciones logarítmicas con deslizadores en tiempo real.'],
    ['racionales', 'Analiza funciones racionales, dominios, transformaciones rígidas, composición y funciones inversas.'],
    ['semejanza', 'Experimenta semejanza de triángulos, teorema de Tales, demostración dinámica de Pitágoras y escalas.'],
    ['sombreadas', 'Calcula áreas sombreadas, despliega redes planas interactivas y explora volúmenes de sólidos 3D.'],
    ['transformaciones', 'Aplica traslaciones, rotaciones, reflexiones y homotecias sobre figuras en el plano cartesiano.'],
    ['trigonometr', 'Interactúa con el círculo unitario, razones trigonométricas, identidades y gráficas senoidales.'],
    ['c_nicas', 'Construye y manipula circunferencias, parábolas, elipses e hipérbolas con sus focos y ecuaciones.'],
    ['l_mites', 'Evalúa límites laterales, levanta indeterminaciones y analiza continuidad punto a punto en tiempo real.'],
    ['derivada', 'Visualiza rectas secantes y tangentes, razón de cambio instantánea y reglas de derivación.'],
    ['optimizaci_n', 'Estudia puntos críticos, concavidad, puntos de inflexión y problemas aplicados de optimización.'],
    ['tablas_de_frecuencia', 'Construye gráficos dinámicos (barras, histogramas, ojivas) y tablas de frecuencia al instante.'],
    ['tendencia_central', 'Compara media, mediana, moda, cuartiles y percentiles manipulando conjuntos de datos en vivo.'],
    ['dispersi_n', 'Mide rango, varianza, desviación estándar y diagramas de caja para entender la variabilidad.'],
    ['grandes_n_meros', 'Simula miles de lanzamientos aleatorios para comprobar la Ley de los Grandes Números.'],
    ['bayes', 'Resuelve árboles de probabilidad condicional y actualiza creencias con el Teorema de Bayes.'],
    ['binomial', 'Calcula permutaciones, combinaciones y distribuciones binomiales con histogramas interactivos.'],
    ['regresi_n', 'Ajusta rectas de mínimos cuadrados, calcula correlación de Pearson (r) y analiza residuos.'],
    ['l_mite_central', 'Simula distribuciones muestrales para visualizar cómo emerge la campana normal (TLC).'],
  ];

  let description = `Laboratorio virtual interactivo de ${SUBAREA_META[subareaId]?.name || SUBJECT_META[subjectId]?.name || 'ciencias'} con simulaciones y análisis en vivo.`;
  for (const [key, desc] of mathDescRules) {
    if (lower.includes(key) || titleLower.includes(key.replace(/_/g, ' '))) {
      description = desc;
      break;
    }
  }

  return { order, moduleCode, topic, description };
}

function cleanDisplayTitle(rawTitle) {
  let t = rawTitle
    .replace(/^Laboratorio Virtual de F[ií]sica\s*[·—\-:]\s*/i, '')
    .replace(/^Laboratorio de F[ií]sica\s*[·—\-:]\s*/i, '')
    .replace(/^Laboratorio de [A-Za-zÁÉÍÓÚáéíóúÑñ\s]+?\s*[—\-:]\s*(M[oó]dulo\s*[0-9A-Z\-]+[:\s·—\-]*)/i, '')
    .replace(/^M[oó]dulo\s*(?:3D-)?\d+[A-Z]?\s*[:·—\-]\s*/i, '')
    .replace(/\s*·\s*M[oó]dulo\s*\d+\s*$/i, '')
    .replace(/^Simulador Interactivo de\s+/i, '')
    .replace(/^Simulador de\s+/i, '')
    .replace(/^Laboratorio de\s+/i, '')
    .trim();

  // Capitalize first letter nicely
  if (t.length > 0) {
    t = t.charAt(0).toUpperCase() + t.slice(1);
  }
  return t || rawTitle;
}

function extractTitleFromHtml(html, fallbackName) {
  const m = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  if (m && m[1].trim()) {
    return m[1].replace(/\s+/g, ' ').trim();
  }
  return fallbackName.replace(/\.html$/i, '').replace(/[_-]+/g, ' ');
}

function extractTags({ subjectName, subareaName, dimension, cleanTitle, rawTitle }) {
  const tags = new Set();
  if (dimension === '3d') tags.add('3D WebGL');
  if (subareaName && subareaName !== subjectName) tags.add(subareaName);

  const keywordChecks = [
    [/doppler|ondas|interferencia/i, 'Ondas'],
    [/óptica|luz|lentes|dispersión/i, 'Óptica'],
    [/electr|circuito|ohm|lorentz|inducción|magnet|ciclotrón/i, 'Electromagnetismo'],
    [/calor|termodin/i, 'Termodinámica'],
    [/hidro|fluid/i, 'Fluidos'],
    [/parabólico|caída|newton|colision|péndulo|energía|armónico|plano/i, 'Mecánica'],
    [/acústica/i, 'Acústica'],
    [/factor|polinom|ruffini|ecuacion|funcion/i, 'Álgebra'],
    [/límite|derivada|optimizaci|curvas/i, 'Cálculo'],
    [/probabilidad|bayes|binomial|regresión|muestreo|frecuencia|dispersión|tendencia/i, 'Datos y Azar'],
    [/pitágoras|tales|sólidos|transformaciones|cónicas|trigonometr/i, 'Geometría'],
    [/inglés/i, '5 Motores'],
    [/lenguaje/i, '7 Motores'],
  ];

  const hay = `${cleanTitle} ${rawTitle}`;
  for (const [regex, label] of keywordChecks) {
    if (regex.test(hay)) tags.add(label);
  }

  return Array.from(tags).slice(0, 3);
}

// ============================================================================
// Directory Discovery & Build Execution
// ============================================================================
function copyDirSync(src, dest) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirSync(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function resolveSubjectId(folderName) {
  const slug = slugify(folderName);
  if (slug.includes('fisica')) return 'fisica';
  if (slug.includes('matematic')) return 'matematicas';
  if (slug.includes('ingles')) return 'ingles';
  if (slug.includes('lengua')) return 'lengua-castellana';
  return slug;
}

function resolveSubareaId(folderName, subjectId, dimension) {
  if (!folderName) {
    if (subjectId === 'fisica') return dimension === '3d' ? 'fisica-3d' : 'fisica-2d';
    if (subjectId === 'ingles') return 'actividades-ingles';
    if (subjectId === 'lengua-castellana') return 'actividades-lenguaje';
    return subjectId;
  }
  const slug = slugify(folderName);
  if (slug.includes('aritmet')) return 'aritmetica';
  if (slug.includes('algebra')) return 'algebra';
  if (slug.includes('geometr')) return 'geometria';
  if (slug.includes('trigonometr')) return 'trigonometria';
  if (slug.includes('calculo')) return 'calculo';
  if (slug.includes('estadist')) return 'estadistica';
  return slug;
}

function collectLabFiles(dir, context, bucket) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectLabFiles(fullPath, { ...context, subareaFolder: entry.name }, bucket);
    } else if (entry.name.toLowerCase().endsWith('.html')) {
      const stat = fs.statSync(fullPath);
      bucket.push({
        type: 'html',
        fullPath,
        fileName: entry.name,
        baseKey: `${context.dimension}|${context.subjectFolder}|${context.subareaFolder || ''}|${stripCopySuffix(entry.name).toLowerCase()}`,
        copyNum: getCopyNumber(entry.name),
        size: stat.size,
        mtimeMs: stat.mtimeMs,
        ...context,
      });
    } else if (entry.name.toLowerCase().endsWith('.zip')) {
      const extracted = extractHtmlFromZip(fullPath);
      for (const item of extracted) {
        bucket.push({
          type: 'zip-html',
          fullPath,
          fileName: item.fileName,
          content: item.content,
          baseKey: `${context.dimension}|${context.subjectFolder}|${context.subareaFolder || ''}|${stripCopySuffix(item.fileName).toLowerCase()}`,
          copyNum: 0,
          size: Buffer.byteLength(item.content, 'utf8'),
          mtimeMs: fs.statSync(fullPath).mtimeMs,
          ...context,
        });
      }
    }
  }
}

function injectNexoExpBranding(html, outPath) {
  const logoRel = path
    .relative(path.dirname(outPath), path.join(DIST_DIR, 'assets', 'logo-nexoexp.jpeg'))
    .split(path.sep)
    .join('/');
  const faviconRel = path
    .relative(path.dirname(outPath), path.join(DIST_DIR, 'favicon.svg'))
    .split(path.sep)
    .join('/');

  let result = html;

  // Inject NexoExp favicon if none exists
  if (!/<link[^>]+rel=["'][^"']*icon[^"']*["']/i.test(result) && /<\/head>/i.test(result)) {
    result = result.replace(
      /<\/head>/i,
      `  <link rel="icon" type="image/svg+xml" href="${faviconRel}" />\n</head>`
    );
  }

  // Avoid double injection
  if (result.includes('id="nexoexp-lab-badge"')) return result;

  const badgeMarkup = `
<!-- NexoExp Brand Badge (auto-injected by build pipeline) -->
<style>
  #nexoexp-lab-badge {
    position: fixed;
    left: 14px;
    bottom: 14px;
    z-index: 99999;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 5px 12px 5px 5px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.94);
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
    border: 1px solid rgba(2, 132, 199, 0.24);
    box-shadow: 0 8px 24px rgba(11, 18, 33, 0.14), 0 2px 6px rgba(2, 132, 199, 0.12);
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    line-height: 1;
    cursor: pointer;
    user-select: none;
    transition: transform 180ms ease, box-shadow 180ms ease, padding 180ms ease, opacity 180ms ease;
    opacity: 0.94;
  }
  #nexoexp-lab-badge:hover {
    opacity: 1;
    transform: translateY(-2px);
    box-shadow: 0 12px 28px rgba(11, 18, 33, 0.2), 0 3px 10px rgba(2, 132, 199, 0.2);
  }
  #nexoexp-lab-badge.is-compact {
    padding: 4px;
    gap: 0;
  }
  #nexoexp-lab-badge.is-compact .nx-badge-text {
    display: none;
  }
  #nexoexp-lab-badge .nx-badge-logo {
    width: 30px;
    height: 30px;
    border-radius: 50%;
    overflow: hidden;
    background: #ffffff;
    border: 1px solid rgba(15, 23, 42, 0.08);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  #nexoexp-lab-badge .nx-badge-logo img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transform: scale(1.18);
    display: block;
  }
  #nexoexp-lab-badge .nx-badge-text {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  #nexoexp-lab-badge .nx-badge-title {
    font-size: 13px;
    font-weight: 800;
    letter-spacing: -0.02em;
    color: #0b1221;
  }
  #nexoexp-lab-badge .nx-badge-title span {
    color: #0284c7;
  }
  #nexoexp-lab-badge .nx-badge-sub {
    font-size: 9.5px;
    font-weight: 600;
    color: #64748b;
    letter-spacing: 0.01em;
  }
  @media (max-width: 640px) {
    #nexoexp-lab-badge {
      left: 10px;
      bottom: 10px;
      padding: 4px 10px 4px 4px;
    }
    #nexoexp-lab-badge .nx-badge-logo {
      width: 26px;
      height: 26px;
    }
    #nexoexp-lab-badge .nx-badge-sub {
      display: none;
    }
  }
</style>
<div id="nexoexp-lab-badge" title="NexoExp · Haz clic para compactar o expandir" onclick="this.classList.toggle('is-compact')">
  <span class="nx-badge-logo"><img src="${logoRel}" alt="NexoExp" /></span>
  <span class="nx-badge-text">
    <span class="nx-badge-title">Nexo<span>Exp</span></span>
    <span class="nx-badge-sub">Laboratorio Virtual</span>
  </span>
</div>
`;

  if (/<\/body>/i.test(result)) {
    return result.replace(/<\/body>/i, `${badgeMarkup}</body>`);
  }
  return result + badgeMarkup;
}

function build() {
  const startTime = Date.now();
  console.log('🚀 NexoExp Build Pipeline — Sincronizando laboratorios y asignaturas...');

  // 1. Clean dist/
  fs.rmSync(DIST_DIR, { recursive: true, force: true });
  fs.mkdirSync(path.join(DIST_DIR, 'labs'), { recursive: true });
  fs.mkdirSync(path.join(DIST_DIR, 'assets'), { recursive: true });
  fs.mkdirSync(path.join(DIST_DIR, 'data'), { recursive: true });

  // 2. Copy frontend files from src/
  copyDirSync(SRC_DIR, DIST_DIR);

  // 3. Copy logo
  const logoSrc = path.join(LABS_SRC, 'logo NexoExp.jpeg');
  if (fs.existsSync(logoSrc)) {
    fs.copyFileSync(logoSrc, path.join(DIST_DIR, 'assets', 'logo-nexoexp.jpeg'));
  }

  // 4. Discover all labs under Laboratorios/2d and Laboratorios/3d
  const rawDiscovered = [];
  for (const dim of ['2d', '3d']) {
    const dimPath = path.join(LABS_SRC, dim);
    if (!fs.existsSync(dimPath)) continue;
    for (const subjectEntry of fs.readdirSync(dimPath, { withFileTypes: true })) {
      if (!subjectEntry.isDirectory()) continue;
      collectLabFiles(
        path.join(dimPath, subjectEntry.name),
        { dimension: dim, subjectFolder: subjectEntry.name, subareaFolder: null },
        rawDiscovered
      );
    }
  }

  // 5. Deduplicate copies like "file.html" vs "file (1).html" (keep newer/higher copy number)
  const dedupMap = new Map();
  for (const item of rawDiscovered) {
    const existing = dedupMap.get(item.baseKey);
    if (!existing) {
      dedupMap.set(item.baseKey, item);
    } else {
      const itemWins =
        item.copyNum > existing.copyNum ||
        (item.copyNum === existing.copyNum && item.size > existing.size) ||
        (item.copyNum === existing.copyNum && item.mtimeMs > existing.mtimeMs);
      if (itemWins) {
        console.log(`   ↻ Versión actualizada detectada: "${item.fileName}" reemplaza a "${existing.fileName}"`);
        dedupMap.set(item.baseKey, item);
      }
    }
  }

  // 6. Process, write clean URL-safe files into dist/labs/, and build catalog
  const subjectsRegistry = new Map();
  const labs = [];
  const usedIds = new Set();

  for (const item of dedupMap.values()) {
    const subjectId = resolveSubjectId(item.subjectFolder);
    const subareaId = resolveSubareaId(item.subareaFolder, subjectId, item.dimension);

    if (!SUBJECT_META[subjectId]) {
      SUBJECT_META[subjectId] = {
        id: subjectId,
        name: item.subjectFolder,
        shortName: item.subjectFolder,
        order: 99,
        tagline: `Laboratorios interactivos de ${item.subjectFolder}`,
        description: `Simuladores y herramientas interactivas sincronizadas para ${item.subjectFolder}.`,
        accent: '#0284c7',
        accentSecondary: '#6366f1',
        accentRgb: '2, 132, 199',
        gradient: 'linear-gradient(135deg, #0284c7 0%, #6366f1 100%)',
        icon: 'atom',
      };
    }

    const subareaInfo = SUBAREA_META[subareaId] || {
      id: subareaId,
      name: item.subareaFolder || SUBJECT_META[subjectId].name,
      order: 50,
      icon: 'shapes',
    };

    const htmlContent = item.type === 'zip-html'
      ? item.content
      : fs.readFileSync(item.fullPath, 'utf8');

    const rawTitle = extractTitleFromHtml(htmlContent, item.fileName);
    const title = cleanDisplayTitle(rawTitle);
    const enriched = inferTopicAndDescription({
      subjectId,
      subareaId,
      dimension: item.dimension,
      rawFileName: item.fileName,
      cleanTitle: title,
    });

    const baseSlug = slugify(stripCopySuffix(item.fileName)) || slugify(title);
    let labId = `${subjectId}-${item.dimension}-${enriched.moduleCode.toLowerCase().replace(/[^a-z0-9]+/g, '')}-${baseSlug}`.slice(0, 64);
    if (usedIds.has(labId)) {
      let n = 2;
      while (usedIds.has(`${labId}-${n}`)) n++;
      labId = `${labId}-${n}`;
    }
    usedIds.add(labId);

    const relLabPath = `labs/${item.dimension}/${subjectId}/${subareaId}/${baseSlug}.html`;
    const outPath = path.join(DIST_DIR, relLabPath);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    const brandedHtml = injectNexoExpBranding(htmlContent, outPath);
    fs.writeFileSync(outPath, brandedHtml, 'utf8');

    const subjectInfo = SUBJECT_META[subjectId];
    const tags = extractTags({
      subjectName: subjectInfo.name,
      subareaName: subareaInfo.name,
      dimension: item.dimension,
      cleanTitle: title,
      rawTitle,
    });

    labs.push({
      id: labId,
      title,
      rawTitle,
      moduleCode: enriched.moduleCode,
      order: enriched.order,
      dimension: item.dimension,
      subjectId,
      subjectName: subjectInfo.name,
      subareaId,
      subareaName: subareaInfo.name,
      subareaOrder: subareaInfo.order,
      topic: enriched.topic,
      description: enriched.description,
      tags,
      url: `./${relLabPath}`,
      sizeKb: Math.round(Buffer.byteLength(htmlContent, 'utf8') / 1024),
    });

    // Register subject & subarea counts
    if (!subjectsRegistry.has(subjectId)) {
      subjectsRegistry.set(subjectId, {
        ...subjectInfo,
        count: 0,
        count2d: 0,
        count3d: 0,
        subareas: new Map(),
      });
    }
    const subjReg = subjectsRegistry.get(subjectId);
    subjReg.count++;
    if (item.dimension === '3d') subjReg.count3d++;
    else subjReg.count2d++;

    if (!subjReg.subareas.has(subareaId)) {
      subjReg.subareas.set(subareaId, {
        ...subareaInfo,
        count: 0,
        dimension: item.dimension,
      });
    }
    subjReg.subareas.get(subareaId).count++;
  }

  // Sort labs deterministically by subject order -> subarea order -> module order -> title
  labs.sort((a, b) => {
    const sa = SUBJECT_META[a.subjectId]?.order ?? 99;
    const sb = SUBJECT_META[b.subjectId]?.order ?? 99;
    if (sa !== sb) return sa - sb;
    if (a.subareaOrder !== b.subareaOrder) return a.subareaOrder - b.subareaOrder;
    if (a.order !== b.order) return a.order - b.order;
    return a.title.localeCompare(b.title, 'es');
  });

  // Convert subjects map into sorted array
  const subjects = Array.from(subjectsRegistry.values())
    .sort((a, b) => a.order - b.order)
    .map((s) => ({
      ...s,
      subareas: Array.from(s.subareas.values()).sort((a, b) => a.order - b.order),
    }));

  const catalog = {
    brand: {
      name: 'NexoExp',
      tagline: 'Soluciones Educativas y Analítica de Datos',
      logo: './assets/logo-nexoexp.jpeg',
    },
    generatedAt: new Date().toISOString(),
    stats: {
      totalLabs: labs.length,
      totalSubjects: subjects.length,
      total2d: labs.filter((l) => l.dimension === '2d').length,
      total3d: labs.filter((l) => l.dimension === '3d').length,
      totalSubareas: subjects.reduce((acc, s) => acc + s.subareas.length, 0),
    },
    subjects,
    labs,
  };

  fs.writeFileSync(
    path.join(DIST_DIR, 'data', 'catalog.json'),
    JSON.stringify(catalog, null, 2),
    'utf8'
  );

  fs.writeFileSync(
    path.join(DIST_DIR, 'data', 'catalog.js'),
    `window.__NEXOEXP_CATALOG__ = ${JSON.stringify(catalog)};\n`,
    'utf8'
  );

  const elapsed = Date.now() - startTime;
  console.log(`✅ Sincronización completa en ${elapsed}ms:`);
  console.log(`   • ${catalog.stats.totalLabs} laboratorios únicos (${catalog.stats.total2d} en 2D + ${catalog.stats.total3d} en 3D)`);
  for (const s of subjects) {
    const subs = s.subareas.map((sub) => `${sub.name} (${sub.count})`).join(', ');
    console.log(`   • ${s.name}: ${s.count} labs → ${subs}`);
  }
  console.log(`📦 Listo para Cloudflare Pages en: ${DIST_DIR}`);
}

build();
