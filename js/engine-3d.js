/**
 * TI QUEST – Motor 3D Propio WebGL + Proyección Canvas 2D de Respaldo (engine-3d.js)
 * Proporciona renderizado fluido a 60 FPS, raycast 3D, cámara orbital responsiva
 * y ciclo de vida determinístico (dispose / disposeAll) para:
 *  1. Ensamblaje 3D Interactivo de PC (20 piezas y cables con dependencias reales)
 *  2. Taller 3D Interactivo de Ponchado RJ45 (T568A/B, corte, conector translúcido, ponchadora y tester 3D de 8 pines)
 */

(function () {
  'use strict';

  window.TIQuest = window.TIQuest || {};

  // =========================================================================
  // 1. ÁLGEBRA LINEAL Y CONSTRUCTOR GEOMÉTRICO 3D (Mesh)
  // =========================================================================
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const scale = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0]
  ];
  const norm = (a) => {
    const len = Math.hypot(a[0], a[1], a[2]) || 1;
    return [a[0] / len, a[1] / len, a[2] / len];
  };
  const lerp = (a, b, t) => a + (b - a) * t;
  const rgb = (hex) => [
    parseInt(hex.slice(1, 3), 16) / 255,
    parseInt(hex.slice(3, 5), 16) / 255,
    parseInt(hex.slice(5, 7), 16) / 255
  ];

  function perspective(fov, aspect, near, far) {
    const f = 1 / Math.tan(fov / 2);
    const nf = 1 / (near - far);
    return [
      f / aspect, 0, 0, 0,
      0, f, 0, 0,
      0, 0, (far + near) * nf, -1,
      0, 0, 2 * far * near * nf, 0
    ];
  }

  function lookAt(eye, target) {
    const z = norm(sub(eye, target));
    const x = norm(cross([0, 1, 0], z));
    const y = cross(z, x);
    return [
      x[0], y[0], z[0], 0,
      x[1], y[1], z[1], 0,
      x[2], y[2], z[2], 0,
      -dot(x, eye), -dot(y, eye), -dot(z, eye), 1
    ];
  }

  function multiply(a, b) {
    const out = new Array(16).fill(0);
    for (let c = 0; c < 4; c++) {
      for (let r = 0; r < 4; r++) {
        for (let k = 0; k < 4; k++) {
          out[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k];
        }
      }
    }
    return out;
  }

  function intersectAABB(origin, dir, min, max) {
    let lo = 0;
    let hi = Infinity;
    for (let i = 0; i < 3; i++) {
      if (Math.abs(dir[i]) < 1e-7) {
        if (origin[i] < min[i] || origin[i] > max[i]) return Infinity;
        continue;
      }
      const a = (min[i] - origin[i]) / dir[i];
      const b = (max[i] - origin[i]) / dir[i];
      lo = Math.max(lo, Math.min(a, b));
      hi = Math.min(hi, Math.max(a, b));
      if (lo > hi) return Infinity;
    }
    return lo;
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  class Mesh {
    constructor() {
      this.data = [];
      this.min = [Infinity, Infinity, Infinity];
      this.max = [-Infinity, -Infinity, -Infinity];
      this.buffer = null;
    }

    tri(a, b, c, color, alpha = 1) {
      const n = norm(cross(sub(b, a), sub(c, a)));
      const col = rgb(color);
      for (const p of [a, b, c]) {
        this.data.push(p[0], p[1], p[2], n[0], n[1], n[2], col[0], col[1], col[2], alpha);
        if (p[0] < this.min[0]) this.min[0] = p[0];
        if (p[1] < this.min[1]) this.min[1] = p[1];
        if (p[2] < this.min[2]) this.min[2] = p[2];
        if (p[0] > this.max[0]) this.max[0] = p[0];
        if (p[1] > this.max[1]) this.max[1] = p[1];
        if (p[2] > this.max[2]) this.max[2] = p[2];
      }
      return this;
    }

    quad(a, b, c, d, col, alpha = 1) {
      this.tri(a, b, c, col, alpha);
      this.tri(a, c, d, col, alpha);
      return this;
    }

    box(x, y, z, w, h, d, col, alpha = 1) {
      const p = [
        [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
        [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]
      ].map((v) => [x + (v[0] * w) / 2, y + (v[1] * h) / 2, z + (v[2] * d) / 2]);
      const faces = [
        [0, 3, 2, 1], [4, 5, 6, 7], [0, 4, 7, 3],
        [1, 2, 6, 5], [0, 1, 5, 4], [3, 7, 6, 2]
      ];
      for (const f of faces) {
        this.quad(p[f[0]], p[f[1]], p[f[2]], p[f[3]], col, alpha);
      }
      return this;
    }

    rod(a, b, r, col, segments = 8, alpha = 1) {
      const axis = norm(sub(b, a));
      const u = norm(cross(axis, Math.abs(axis[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]));
      const v = cross(axis, u);
      for (let i = 0; i < segments; i++) {
        const pt = (t) => add(scale(u, Math.cos(t) * r), scale(v, Math.sin(t) * r));
        const q = pt((i * Math.PI * 2) / segments);
        const s = pt(((i + 1) * Math.PI * 2) / segments);
        this.quad(add(a, q), add(b, q), add(b, s), add(a, s), col, alpha);
        this.tri(a, add(a, s), add(a, q), col, alpha);
        this.tri(b, add(b, q), add(b, s), col, alpha);
      }
      return this;
    }

    ring(center, r, tube, col, axis = 'z') {
      const cv = (p) => (axis === 'x' ? [p[2], p[0], p[1]] : axis === 'y' ? [p[0], p[2], p[1]] : p);
      for (let i = 0; i < 24; i++) {
        const a = (i * Math.PI * 2) / 24;
        const b = ((i + 1) * Math.PI * 2) / 24;
        this.rod(
          add(center, cv([r * Math.cos(a), r * Math.sin(a), 0])),
          add(center, cv([r * Math.cos(b), r * Math.sin(b), 0])),
          tube,
          col,
          5
        );
      }
      return this;
    }

    cable(points, r, col) {
      for (let i = 1; i < points.length; i++) {
        this.rod(points[i - 1], points[i], r, col, 6);
      }
      return this;
    }

    stripedCable(points, r, mainCol, stripeCol) {
      for (let i = 1; i < points.length; i++) {
        const p0 = points[i - 1];
        const p1 = points[i];
        const mid = [
          (p0[0] + p1[0]) * 0.5,
          (p0[1] + p1[1]) * 0.5,
          (p0[2] + p1[2]) * 0.5
        ];
        this.rod(p0, mid, r, stripeCol || mainCol, 7);
        this.rod(mid, p1, r, mainCol, 7);
      }
      return this;
    }
  }

  // =========================================================================
  // 2. GESTOR DE CICLO DE VIDA Y LIMPIEZA GLOBAL DE INSTANCIAS 3D
  // =========================================================================
  const activeDisposers = new Set();

  function registerDisposer(fn) {
    activeDisposers.add(fn);
    return () => {
      try { fn(); } catch (e) {}
      activeDisposers.delete(fn);
    };
  }

  function disposeAll() {
    document.body.classList.remove('hw-expanded');
    Array.from(activeDisposers).forEach((fn) => {
      try { fn(); } catch (e) {}
    });
    activeDisposers.clear();
  }

  function playFeedbackSound(ok) {
    const audio = window.TIQuest.audio;
    if (audio && typeof audio.playEffect === 'function') {
      audio.playEffect(ok ? 'correct' : 'wrong');
    }
  }

  // Cerrar modo pantalla completa con Escape
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const expBtn = document.querySelector('.hw-workspace.is-expanded .hw-expand-btn');
      if (expBtn) expBtn.click();
    }
  });

  // =========================================================================
  // 3. BASE DE DATOS Y GEOMETRÍA 3D DEL TALLER DE ENSAMBLAJE DE PC (20 PIEZAS)
  // =========================================================================
  const HW_GROUPS = {
    estructura: 'Estructura',
    computo: 'Cómputo',
    almacenamiento: 'Almacenamiento',
    refrigeracion: 'Refrigeración',
    conexiones: 'Conexiones'
  };

  const HARDWARE_PARTS = [
    { id: 'motherboard', name: 'Placa base ATX', group: 'estructura', slot: 'Separadores del chasis', pos: [-0.35, 3.5, -1.05], size: [3.8, 4.6, 0.17], deps: [], color: '#32978c', description: 'Interconecta CPU, memoria RAM, almacenamiento NVMe/SATA, tarjetas PCIe y energía mediante pistas y buses.', connection: 'Se atornilla sobre los separadores metálicos del gabinete alineando el escudo I/O trasero.', hint: 'Primero monta la placa base sobre los separadores del chasis.' },
    { id: 'cpu', name: 'Procesador · CPU', group: 'computo', slot: 'Socket de la CPU', pos: [-0.55, 4.15, -0.83], size: [0.95, 0.95, 0.16], deps: ['motherboard'], color: '#b4c8ce', description: 'Ejecuta instrucciones aritméticas, lógicas y de control. Requiere pasta térmica y disipador.', connection: 'Alinea el triángulo dorado de orientación con el socket sin ejercer fuerza vertical.', hint: 'El procesador se instala en el socket central antes del disipador.' },
    { id: 'ram', name: 'Memoria RAM DDR', group: 'computo', slot: 'Ranuras DIMM', pos: [0.9, 4.2, -0.65], size: [0.65, 2.05, 0.4], deps: ['motherboard'], color: '#a778e8', description: 'Almacena datos e instrucciones activas a baja latencia de manera volátil en doble canal.', connection: 'Haz coincidir la muesca asimétrica de los módulos con las ranuras DIMM A2/B2.', hint: 'Busca las dos ranuras verticales largas a la derecha del socket CPU.' },
    { id: 'nvme', name: 'SSD M.2 NVMe', group: 'almacenamiento', slot: 'Conector M.2 PCIe', pos: [-0.5, 2.65, -0.76], size: [1.15, 0.32, 0.13], deps: ['motherboard'], color: '#74b8d3', description: 'Unidad de estado sólido no volátil conectada directamente a líneas PCIe de alta velocidad.', connection: 'Se inserta en ángulo de 30° en el puerto M.2 y se asegura al separador con su tornillo.', hint: 'Va horizontal sobre la placa base, entre la CPU y la ranura PCIe principal.' },
    { id: 'psu', name: 'Fuente de alimentación', group: 'estructura', slot: 'Bahía inferior PSU', pos: [-1.25, 0.65, 0], size: [2.55, 1.15, 2.1], deps: [], color: '#576979', description: 'Convierte corriente alterna (AC) en rieles regulados de corriente continua (+12V, +5V y +3.3V).', connection: 'Se fija en el compartimento inferior trasero con el ventilador orientado hacia la rejilla.', hint: 'La fuente ocupa la bahía inferior trasera de la torre.' },
    { id: 'cooler', name: 'Disipador y ventilador CPU', group: 'refrigeracion', slot: 'Anclaje térmico sobre CPU', pos: [-0.55, 4.15, 0.02], size: [1.4, 1.5, 1.25], deps: ['cpu'], color: '#73d7d0', description: 'Extrae el calor del procesador mediante tubos de calor (heatpipes), aletas de aluminio y ventilador PWM.', connection: 'Se fija en cruz sobre el procesador ya instalado aplicando compuesto térmico.', hint: 'Instala primero la CPU; luego coloca encima su bloque disipador.' },
    { id: 'gpu', name: 'Tarjeta gráfica · GPU', group: 'computo', slot: 'Ranura PCIe x16', pos: [-0.5, 2.05, 0.15], size: [3.75, 0.65, 1.55], deps: ['motherboard'], color: '#c18aed', description: 'Procesa renderizado 3D, vídeo y cargas paralelas mediante miles de núcleos dedicados y VRAM.', connection: 'Encaja en la ranura PCIe x16 superior, se asegura al chasis y requiere cable PCIe.', hint: 'La tarjeta gráfica larga se inserta horizontalmente debajo del zócalo CPU.' },
    { id: 'hdd', name: 'Disco duro SATA', group: 'almacenamiento', slot: 'Bahía de almacenamiento', pos: [1.65, 0.75, 0.25], size: [1.5, 0.5, 1.9], deps: [], color: '#b8b7a5', description: 'Almacenamiento secundario masivo no volátil. Requiere cable de datos SATA y cable de energía SATA.', connection: 'Se desliza en la bandeja delantera inferior dejando accesibles sus dos conectores en L.', hint: 'Se ubica en la bahía inferior delantera, frente a la fuente.' },
    { id: 'rear-fan', name: 'Ventilador trasero', group: 'refrigeracion', slot: 'Rejilla posterior de extracción', pos: [-2.43, 4.55, 0.1], size: [0.22, 1.3, 1.3], deps: [], color: '#65c9e4', description: 'Expulsa el aire caliente acumulado cerca del VRM y del disipador de la CPU hacia el exterior.', connection: 'Se atornilla en la rejilla trasera superior cuidando la flecha de flujo de aire.', hint: 'Va en la rejilla posterior alta, a la izquierda del disipador.' },
    { id: 'front-fans', name: 'Ventiladores frontales', group: 'refrigeracion', slot: 'Bastidor frontal de admisión', pos: [2.25, 3.5, 0.05], size: [0.24, 4.3, 1.6], deps: [], color: '#bb8bea', description: 'Introducen aire fresco filtrado hacia la GPU, placa base y almacenamiento para presión positiva.', connection: 'Conjunto triple fijado en el frente perforado del gabinete.', hint: 'El bloque de tres ventiladores verticales va en el frontal derecho.' },
    { id: 'wifi', name: 'Tarjeta PCIe Wi-Fi', group: 'computo', slot: 'Ranura PCIe x1 auxiliar', pos: [-0.9, 1.45, -0.25], size: [1.3, 0.35, 0.9], deps: ['motherboard'], color: '#79bc9a', description: 'Proporciona conectividad inalámbrica Wi-Fi/Bluetooth mediante antenas traseras.', connection: 'Se inserta en la ranura PCIe corta inferior dejando las antenas hacia atrás.', hint: 'Es la tarjeta de expansión corta debajo de la tarjeta gráfica.' },
    { id: 'cmos', name: 'Pila CMOS CR2032', group: 'estructura', slot: 'Portapila de la placa', pos: [-1.48, 3.03, -0.78], size: [0.43, 0.43, 0.1], deps: ['motherboard'], color: '#c8d0cc', description: 'Mantiene activo el reloj RTC y parámetros de firmware UEFI/BIOS sin energía externa.', connection: 'Se presiona en el portapila circular con el polo positivo (+) hacia arriba.', hint: 'Busca el portapila redondo plateado en la zona media-izquierda de la placa.' },
    { id: 'atx24', name: 'Cable ATX 24 pines', group: 'conexiones', slot: 'Conector ATX principal', pos: [1.45, 3.8, -0.4], size: [0.32, 1.1, 0.65], deps: ['motherboard', 'psu'], color: '#dfbb6a', description: 'Suministra alimentación principal (+12V, +5V, +3.3V y señal PS_ON) de la fuente a la placa base.', connection: 'Une la PSU con el conector de 24 pines en el borde derecho de la placa hasta oír el clic.', hint: 'Requiere placa y fuente. Va en el conector ancho vertical del borde derecho.' },
    { id: 'eps8', name: 'Cable EPS 8 pines CPU', group: 'conexiones', slot: 'Conector EPS 12V CPU', pos: [-1.5, 5.48, -0.4], size: [0.6, 0.25, 0.6], deps: ['motherboard', 'psu'], color: '#e7bf73', description: 'Alimenta exclusivamente las fases VRM del procesador con +12V estables.', connection: 'Se conecta en la esquina superior izquierda de la placa. No confundir con PCIe 6+2.', hint: 'Va en el borde superior izquierdo de la placa, sobre los disipadores VRM.' },
    { id: 'pcie-power', name: 'Cable PCIe GPU', group: 'conexiones', slot: 'Alimentación auxiliar GPU', pos: [0.7, 2.15, 0.95], size: [0.55, 0.35, 0.5], deps: ['psu', 'gpu'], color: '#bd93e9', description: 'Entrega energía directa de +12V desde la fuente hacia tarjetas gráficas de alto consumo.', connection: 'Se enchufa en el borde frontal de la GPU asegurando todas las clavijas 6+2.', hint: 'Requiere PSU y GPU instaladas; va en el lomo exterior de la gráfica.' },
    { id: 'sata-data', name: 'Cable de datos SATA', group: 'conexiones', slot: 'Puerto SATA III de placa', pos: [1.25, 2.6, -0.15], size: [0.5, 0.3, 0.6], deps: ['motherboard', 'hdd'], color: '#e57f70', description: 'Enlace serie de datos (hasta 6 Gbps) entre el disco duro y el chipset de la placa base.', connection: 'Conector en forma de L entre la unidad SATA y los puertos SATA laterales de la placa.', hint: 'Une el disco duro con el puerto SATA de la placa (no sale de la fuente).' },
    { id: 'sata-power', name: 'Cable energía SATA', group: 'conexiones', slot: 'Entrada energía del disco', pos: [1.67, 1.0, 0.92], size: [0.65, 0.25, 0.4], deps: ['psu', 'hdd'], color: '#d6b16d', description: 'Proporciona +5V y +12V desde la fuente al motor y lógica de la unidad de almacenamiento.', connection: 'Conector plano de 15 pines en L desde la fuente hacia el disco SATA.', hint: 'Conecta la fuente con la bahía del disco duro SATA.' },
    { id: 'front-panel', name: 'Cabecera panel frontal', group: 'conexiones', slot: 'Pines F_PANEL inferiores', pos: [0.55, 1.26, -0.65], size: [0.55, 0.25, 0.4], deps: ['motherboard'], color: '#86c89b', description: 'Enlaza el botón de encendido (PWR_SW), reinicio y LEDs de estado del gabinete con la placa.', connection: 'Se inserta en la matriz de pines F_PANEL respetando polaridad en los indicadores LED.', hint: 'Va en el borde inferior de la placa base.' },
    { id: 'usb-header', name: 'Cable USB frontal', group: 'conexiones', slot: 'Cabecera USB 3.0 interna', pos: [1.23, 1.62, -0.55], size: [0.4, 0.45, 0.5], deps: ['motherboard'], color: '#66b6d3', description: 'Habilita los puertos USB superiores/frontales del chasis.', connection: 'Conector de 19 pines con guía única; alinear con cuidado para no doblar pines.', hint: 'Ubicado en la esquina inferior derecha de la placa base.' },
    { id: 'audio-header', name: 'Cable HD Audio frontal', group: 'conexiones', slot: 'Cabecera F_AUDIO', pos: [-1.86, 1.22, -0.5], size: [0.45, 0.25, 0.4], deps: ['motherboard'], color: '#c6a0d8', description: 'Lleva señal analógica de auriculares y micrófono hacia el panel del gabinete.', connection: 'Su pin ciego bloqueado impide invertirlo en la cabecera inferior izquierda.', hint: 'Esquina inferior izquierda de la placa base.' }
  ];

  const HW_LEVEL_CONFIG = {
    Novato: { count: 6, time: 200, labels: true, xpCap: 150 },
    Intermedio: { count: 10, time: 185, labels: true, xpCap: 150 },
    Avanzado: { count: 15, time: 165, labels: false, xpCap: 150 },
    Experto: { count: 20, time: 150, labels: false, xpCap: 150 }
  };

  const HW_MARKER_OFFSETS = {
    motherboard: [-56, -72], cpu: [-42, -22], cooler: [44, 6], ram: [44, -38],
    nvme: [0, -22], psu: [-48, 38], gpu: [-34, 28], hdd: [34, 38],
    'rear-fan': [-34, -22], 'front-fans': [40, -60], wifi: [-34, 34], cmos: [-34, 0],
    atx24: [44, -10], eps8: [-34, -28], 'pcie-power': [10, 34], 'sata-data': [36, 6],
    'sata-power': [36, 24], 'front-panel': [0, 42], 'usb-header': [42, 28], 'audio-header': [-42, 38]
  };

  const hardwarePart = (id) => HARDWARE_PARTS.find((p) => p.id === id);

  function drawFan3D(m, c, r, col, axis = 'z', bladeCol = '#2a3642') {
    const cv = (p) => add(c, axis === 'x' ? [p[2], p[0], p[1]] : p);
    // Aro exterior e interior estilo ventilador PWM real con esquinas de goma
    m.ring(c, r, 0.055, col, axis);
    m.ring(c, r * 0.92, 0.032, '#1c2630', axis);
    m.ring(c, r * 0.84, 0.02, col, axis);
    // 9 aspas curvas ligeramente inclinadas
    for (let i = 0; i < 9; i++) {
      const a = (i * Math.PI * 2) / 9;
      const b = a + 0.52;
      m.tri(
        cv([0.1 * r * Math.cos(a), 0.1 * r * Math.sin(a), 0.015]),
        cv([r * 0.79 * Math.cos(a), r * 0.79 * Math.sin(a), 0.032]),
        cv([r * 0.75 * Math.cos(b), r * 0.75 * Math.sin(b), -0.015]),
        bladeCol
      );
    }
    // Soporte trasero de 4 brazos + centro metálico cepillado
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + 0.35;
      m.rod(cv([0, 0, -0.02]), cv([r * 0.85 * Math.cos(a), r * 0.85 * Math.sin(a), -0.02]), 0.022, '#334155', 6);
    }
    m.rod(cv([0, 0, -0.035]), cv([0, 0, 0.075]), r * 0.21, '#94a3b8', 16);
    m.rod(cv([0, 0, 0.072]), cv([0, 0, 0.088]), r * 0.11, col, 14);
  }

  function buildCaseMesh(caseSizeId = 'atx', caseStyleId = 'office-black') {
    const cat = window.TIQuest.hardwareCatalog;
    const sz = cat ? cat.getCaseSize(caseSizeId) : { scale: [1, 1, 1] };
    const st = cat ? cat.getCaseStyle(caseStyleId) : { base: '#23323f', edge: '#586877', back: '#1a2935', accent: null, accent2: null, rgb: false };
    const [sx, sy, szz] = sz.scale || [1, 1, 1];
    const tx = (v) => v * sx;
    const ty = (v) => (v + 0.35) * sy - 0.35;
    const tz = (v) => v * szz;

    const m = new Mesh();
    const dark = st.base;
    const edge = st.edge;
    const isWhite = caseStyleId === 'snow-white';
    const trayCol = isWhite ? '#cbd5e1' : st.back;
    const shroudCol = isWhite ? '#e2e8f0' : '#16212b';
    const footMetal = isWhite ? '#94a3b8' : '#64748b';

    // Base, techo con rejilla superior y bandeja trasera motherboard
    m.box(tx(0), ty(-0.12), tz(0), 5.65 * sx, 0.22 * sy, 3.25 * szz, dark)
      .box(tx(0), ty(6.22), tz(0), 5.65 * sx, 0.18 * sy, 3.25 * szz, dark)
      .box(tx(0), ty(3.04), tz(-1.54), 5.52 * sx, 6.2 * sy, 0.14 * szz, trayCol);

    // Filtro magnético superior perforado
    m.box(tx(-0.15), ty(6.32), tz(0), 3.4 * sx, 0.03 * sy, 1.65 * szz, isWhite ? '#94a3b8' : '#0f172a');
    for (let i = -5; i <= 5; i++) {
      m.box(tx(-0.15 + i * 0.28), ty(6.34), tz(0), 0.04 * sx, 0.015 * sy, 1.5 * szz, edge);
    }

    // Pilares estructurales con bisel
    for (const x of [-2.72, 2.72]) {
      for (const z of [-1.52, 1.52]) m.box(tx(x), ty(3.04), tz(z), 0.18 * sx, 6.18 * sy, 0.18 * szz, edge);
    }
    for (const y of [0.02, 6.12]) {
      m.box(tx(0), ty(y), tz(1.52), 5.54 * sx, 0.14 * sy, 0.12 * szz, edge);
      m.box(tx(0), ty(y), tz(-1.52), 5.54 * sx, 0.14 * sy, 0.12 * szz, edge);
    }
    for (const x of [-2.72, 2.72]) {
      for (const y of [0.04, 1.28, 6.08]) m.box(tx(x), ty(y), tz(0), 0.12 * sx, 0.11 * sy, 3.08 * szz, edge);
    }

    // Túnel PSU Shroud inferior realista (con ventana lateral para ver la fuente y grommets de goma)
    m.box(tx(0.65), ty(1.26), tz(0), 4.15 * sx, 0.09 * sy, 2.85 * szz, shroudCol);
    m.box(tx(1.15), ty(0.64), tz(1.42), 3.15 * sx, 1.18 * sy, 0.07 * szz, shroudCol);
    // Pasacables de goma ovalados en la bandeja
    for (const yy of [2.4, 3.6, 4.7]) {
      m.box(tx(1.55), ty(yy), tz(-1.44), 0.26 * sx, 0.65 * sy, 0.08 * szz, '#0f172a');
    }

    // Ranuras PCIe traseras horizontales (7 slots en ATX, 4 en mATX, 2 en Mini-ITX)
    const slotCount = caseSizeId === 'mini-itx' ? 2 : caseSizeId === 'matx' ? 4 : 7;
    for (let i = 0; i < slotCount; i++) {
      m.box(tx(-2.66), ty(1.55 + i * 0.24), tz(-0.35), 0.12 * sx, 0.11 * sy, 1.35 * szz, '#334155');
    }
    // Recorte trasero I/O placa base
    m.box(tx(-2.68), ty(4.2), tz(-0.85), 0.1 * sx, 1.8 * sy, 0.65 * szz, '#0b131a');

    // Patas anti-vibración con aro metálico
    for (const x of [-2.18, 2.18]) {
      for (const z of [-1.05, 1.05]) {
        m.rod([tx(x), ty(-0.24), tz(z)], [tx(x), ty(-0.43), tz(z)], 0.28 * sx, '#0f172a', 14);
        m.rod([tx(x), ty(-0.24), tz(z)], [tx(x), ty(-0.31), tz(z)], 0.30 * sx, footMetal, 14);
      }
    }

    // Frontal Mesh abierto realista (marco izquierdo/derecho y lamas horizontales que dejan ver ventiladores RGB)
    for (const zf of [-1.42, 1.42]) {
      m.box(tx(2.77), ty(3.04), tz(zf), 0.14 * sx, 6.08 * sy, 0.18 * szz, dark);
    }
    for (let i = 0; i < 16; i++) {
      m.box(tx(2.81), ty(0.42 + i * 0.34), tz(0), 0.04 * sx, 0.038 * sy, 2.66 * szz, st.rgb ? (i % 2 ? st.accent : st.accent2 || st.accent) : edge);
    }

    // Panel Frontal I/O superior (Botón Power luminoso, Reset, 2x USB 3.0 azules, USB-C, Audio)
    m.box(tx(2.22), ty(6.34), tz(0.05), 0.72 * sx, 0.11 * sy, 1.25 * szz, edge)
      .rod([tx(2.2), ty(6.40), tz(0.38)], [tx(2.2), ty(6.42), tz(0.38)], 0.12 * sx, st.accent || '#38bdf8', 16)
      .box(tx(2.22), ty(6.40), tz(0.05), 0.14 * sx, 0.03 * sy, 0.18 * szz, '#2563eb')
      .box(tx(2.22), ty(6.40), tz(-0.18), 0.14 * sx, 0.03 * sy, 0.18 * szz, '#2563eb')
      .box(tx(2.22), ty(6.40), tz(-0.38), 0.11 * sx, 0.03 * sy, 0.11 * szz, '#94a3b8');

    // Acentos LED Gaming / Estación Pro
    if (st.rgb && st.accent) {
      m.box(tx(2.77), ty(3.05), tz(1.48), 0.09, 5.95 * sy, 0.10, st.accent);
      m.box(tx(2.77), ty(3.05), tz(-1.48), 0.09, 5.95 * sy, 0.10, st.accent2 || st.accent);
      m.box(tx(0), ty(6.14), tz(1.52), 5.3 * sx, 0.07, 0.07, st.accent2 || st.accent);
      m.box(tx(0), ty(1.26), tz(1.50), 5.3 * sx, 0.06, 0.06, st.accent);
    } else if (st.accent) {
      m.box(tx(2.76), ty(3.05), tz(1.48), 0.06, 5.8 * sy, 0.06, st.accent);
    }

    // Marco perimetral del panel lateral de cristal (sin bloquear la vista interior)
    for (const yy of [0.20, 5.96]) m.box(tx(0), ty(yy), tz(1.55), 5.26 * sx, 0.08 * sy, 0.03, edge);
    for (const xx of [-2.60, 2.60]) m.box(tx(xx), ty(3.08), tz(1.55), 0.09 * sx, 5.80 * sy, 0.03, edge);

    // Base de estudio / escritorio técnico limpia
    m.box(0, -0.54, 0, 16, 0.06, 13, '#0b1822');
    for (let i = -7; i <= 7; i++) m.box(i, -0.50, 0, 0.015, 0.008, 12, '#17303f');
    for (let i = -5; i <= 5; i++) m.box(0, -0.50, i, 15, 0.008, 0.015, '#17303f');
    return m;
  }

  function buildCaseGlassMesh(caseSizeId = 'atx', caseStyleId = 'office-black') {
    const cat = window.TIQuest.hardwareCatalog;
    const sz = cat ? cat.getCaseSize(caseSizeId) : { scale: [1, 1, 1] };
    const [sx, sy, szz] = sz.scale || [1, 1, 1];
    const tx = (v) => v * sx;
    const ty = (v) => (v + 0.35) * sy - 0.35;
    const tz = (v) => v * szz;
    const isWhite = caseStyleId === 'snow-white';
    const m = new Mesh();
    // Vidrio templado lateral súper sutil que se renderiza al final sin depthMask
    m.box(tx(0), ty(3.08), tz(1.56), 5.14 * sx, 5.66 * sy, 0.015, isWhite ? '#e0f2fe' : '#67e8f9', 0.055);
    return m;
  }

  function buildPartMesh(p, model = null) {
    const m = new Mesh();
    const [x, y, z] = p.pos;
    if (p.id === 'motherboard') {
      const pcbCol = model?.color3d || '#1b3a3f';
      const isItx = model?.formFactor === 'Mini-ITX';
      const isMatx = model?.formFactor === 'Micro-ATX';
      const mbW = isItx ? 2.85 : isMatx ? 3.45 : 3.85;
      const mbH = isItx ? 3.1 : isMatx ? 3.9 : 4.65;
      const mbY = isItx ? 3.7 : isMatx ? 3.65 : y;
      const mbX = isItx ? -0.5 : x;
      // PCB principal multicapa
      m.box(mbX, mbY, z, mbW, mbH, 0.14, pcbCol);
      // Trazas de cobre/buses
      for (let i = 0; i < 12; i++) {
        const xx = mbX - mbW * 0.38 + (i % 6) * (mbW * 0.13);
        const yy = mbY - mbH * 0.34 + Math.floor(i / 6) * (mbH * 0.28);
        m.box(xx, yy, z + 0.08, 0.022, 0.65, 0.012, '#6d8d72')
          .box(xx + 0.14, yy + 0.30, z + 0.08, 0.28, 0.02, 0.012, '#6d8d72');
      }
      // Socket metálico realista (Azul/Plata LGA Intel vs Naranja/Cobre AM4/AM5 AMD)
      const isAmdSocket = model?.socket && model.socket.startsWith('AM');
      m.box(-0.55, 4.15, -0.92, 1.24, 1.24, 0.12, '#94a3b8')
        .box(-0.55, 4.15, -0.84, 1.06, 1.06, 0.06, isAmdSocket ? '#ea580c' : '#2563eb')
        .box(-0.55, 4.15, -0.80, 0.88, 0.88, 0.04, '#1e293b');
      // 4 ranuras DIMM (2 en Mini-ITX) con pestillos superiores
      const dimmXs = isItx ? [0.73, 0.96] : [0.58, 0.78, 0.98, 1.18];
      dimmXs.forEach((xx, idx) => {
        const slotCol = idx % 2 === 0 ? (model?.ramType === 'DDR5' ? '#1d4ed8' : '#334155') : '#0f172a';
        m.box(xx, 4.2, -0.86, 0.11, 2.22, 0.13, slotCol);
        m.box(xx, 5.33, -0.84, 0.13, 0.08, 0.16, '#cbd5e1');
        m.box(xx, 3.07, -0.84, 0.13, 0.08, 0.16, '#cbd5e1');
      });
      // Ranura PCIe x16 reforzada en acero + PCIe auxiliar
      m.box(-0.55, 2.08, -0.85, 3.05, 0.17, 0.15, '#cbd5e1')
        .box(-0.55, 2.08, -0.81, 2.95, 0.07, 0.16, '#0f172a');
      if (!isItx) m.box(-0.75, 1.46, -0.86, 1.55, 0.12, 0.13, '#64748b');
      // Disipadores VRM mecanizados con ranuras + armadura I/O trasera
      m.box(-1.72, 4.28, -0.78, 0.42, 1.65, 0.34, '#475569')
        .box(-1.72, 4.28, -0.59, 0.44, 1.55, 0.05, isAmdSocket ? '#f97316' : '#38bdf8')
        .box(-0.62, 5.26, -0.82, 1.75, 0.34, 0.26, '#475569');
      // Capacitores sólidos VRM + disipador del Chipset
      for (let i = 0; i < 7; i++) m.rod([-1.32 + i * 0.24, 4.98, -0.94], [-1.32 + i * 0.24, 4.98, -0.74], 0.065, '#cbd5e1', 10);
      m.box(0.85, 2.35, -0.82, 0.92, 0.88, 0.20, '#334155')
        .box(0.85, 2.35, -0.71, 0.65, 0.60, 0.04, isAmdSocket ? '#ea580c' : '#3b82f6');
      // Cabecera ATX 24p y puertos SATA laterales
      m.box(1.42, 3.8, -0.83, 0.22, 0.98, 0.18, '#0f172a');
      m.box(1.42, 2.35, -0.83, 0.20, 0.55, 0.18, '#1e293b');
      // Bloque trasero I/O USB / Ethernet / Audio
      m.box(-2.08, 4.2, -0.66, 0.36, 1.72, 0.72, '#64748b');
    } else if (p.id === 'cpu') {
      const bCol = model?.brandColor || '#2563EB';
      const isAmd = model?.brand === 'AMD';
      const isAm5 = model?.socket === 'AM5';
      // Sustrato PCB con pines/contactos dorados
      m.box(x, y, z, 0.96, 0.96, 0.09, isAmd ? '#166534' : '#0e7490');
      for (let i = 0; i < 6; i++) m.box(x - 0.31 + i * 0.12, y - 0.46, z, 0.06, 0.04, 0.10, '#facc15');
      // Triángulo dorado de orientación en esquina inferior izquierda
      m.box(x - 0.38, y - 0.38, z + 0.055, 0.10, 0.10, 0.02, '#facc15');
      // Difusor metálico IHS (Intel alargado con orejas vs AMD AM5 "octopus" vs AM4 cuadrado)
      if (isAm5) {
        m.box(x, y, z + 0.075, 0.74, 0.74, 0.055, '#cbd5e1')
          .box(x - 0.39, y, z + 0.075, 0.08, 0.24, 0.055, '#cbd5e1')
          .box(x + 0.39, y, z + 0.075, 0.08, 0.24, 0.055, '#cbd5e1')
          .box(x, y - 0.39, z + 0.075, 0.24, 0.08, 0.055, '#cbd5e1')
          .box(x, y + 0.39, z + 0.075, 0.24, 0.08, 0.055, '#cbd5e1');
      } else {
        m.box(x, y, z + 0.075, 0.76, 0.78, 0.055, '#cbd5e1');
      }
      // Emblema grabado de marca (Intel Azul / AMD Naranja)
      m.box(x, y + 0.12, z + 0.11, 0.50, 0.16, 0.015, bCol);
      m.box(x, y - 0.10, z + 0.11, 0.34, 0.08, 0.015, '#475569');
    } else if (p.id === 'ram') {
      const stickCol = model?.color3d || '#294d4a';
      const hasRgb = Boolean(model?.rgb);
      for (const [idx, xx] of [0.73, 1.08].entries()) {
        // PCB base + contactos dorados inferiores
        m.box(xx, y, z, 0.10, 2.08, 0.32, '#0f172a');
        m.box(xx, y - 1.02, z, 0.12, 0.06, 0.34, '#eab308');
        // Disipador de aluminio esculpido con ranuras
        m.box(xx, y, z, 0.17, 2.04, 0.38, stickCol);
        for (let i = 0; i < 6; i++) m.box(xx, y - 0.70 + i * 0.28, z + 0.21, 0.14, 0.18, 0.04, '#1e293b');
        // Barra difusora RGB multicolor arriba o detalle metálico sobrio
        if (hasRgb) {
          m.box(xx, y + 0.55, z + 0.20, 0.18, 0.90, 0.07, idx === 0 ? '#22d3ee' : '#c084fc');
          m.box(xx, y - 0.45, z + 0.20, 0.18, 0.95, 0.07, idx === 0 ? '#a855f7' : '#38bdf8');
        } else {
          m.box(xx, y, z + 0.20, 0.18, 1.98, 0.05, '#94a3b8');
        }
      }
    } else if (p.id === 'nvme') {
      m.box(x, y, z, 1.22, 0.34, 0.08, '#0f172a');
      // Disipador acanalado de color según modelo + contactos dorados M-key
      m.box(x - 0.05, y, z + 0.06, 1.02, 0.30, 0.06, model?.color3d || '#334155');
      for (let i = 0; i < 5; i++) m.box(x - 0.45 + i * 0.20, y, z + 0.10, 0.12, 0.26, 0.025, '#94a3b8');
      m.box(x + 0.56, y, z + 0.02, 0.09, 0.28, 0.04, '#eab308');
    } else if (p.id === 'cooler') {
      const style3d = model?.style3d || 'tower';
      const accent = model?.color3d || '#74d8d2';
      if (style3d === 'stock') {
        // Disipador radial compacto con aletas estrelladas y sticker de marca
        m.rod([x, y, z - 0.56], [x, y, z - 0.18], 0.60, '#94a3b8', 20);
        m.rod([x, y, z - 0.22], [x, y, z - 0.06], 0.63, '#1e293b', 20);
        drawFan3D(m, [x, y, z - 0.04], 0.55, accent);
      } else if (style3d === 'aio') {
        // Bloque bomba CPU octogonal con anillo LED + mangueras trenzadas + radiador superior con fans
        m.rod([x, y, z - 0.56], [x, y, z - 0.12], 0.56, '#1e293b', 8);
        m.rod([x, y, z - 0.12], [x, y, z - 0.02], 0.48, '#0f172a', 20);
        m.ring([x, y, z - 0.01], 0.40, 0.055, accent, 'z');
        m.rod([x, y, z - 0.02], [x, y, z + 0.02], 0.24, accent, 16);
        m.cable([[x + 0.26, y + 0.20, z - 0.10], [x + 0.72, y + 1.05, z + 0.18], [0.25, 5.88, 0.12]], 0.06, '#1e293b');
        m.cable([[x - 0.26, y + 0.20, z - 0.10], [x + 0.35, y + 0.95, z + 0.24], [-0.45, 5.88, 0.12]], 0.06, '#1e293b');
        // Radiador superior real con aletas + ventiladores
        m.box(-0.2, 5.94, 0.10, 2.75, 0.26, 1.20, '#0f172a');
        for (let i = 0; i < 12; i++) m.box(-1.45 + i * 0.22, 5.94, 0.10, 0.03, 0.22, 1.12, '#475569');
        drawFan3D(m, [-0.85, 5.74, 0.10], 0.48, accent, 'z');
        drawFan3D(m, [0.45, 5.74, 0.10], 0.48, accent, 'z');
      } else if (style3d === 'dual') {
        // Doble torre masiva con 6 heatpipes de cobre y tapa superior cepillada
        for (const ox of [-0.48, 0.44]) {
          for (let i = 0; i < 14; i++) m.box(x + ox, y - 0.6 + i * 0.09, z, 0.68, 0.035, 0.96, i % 2 ? '#475569' : '#94a3b8');
          m.box(x + ox, y + 0.68, z, 0.70, 0.06, 0.98, '#1e293b');
        }
        for (const dx of [-0.62, -0.35, 0.30, 0.58]) {
          m.rod([x + dx, y - 0.65, z - 0.20], [x + dx, y + 0.75, z - 0.20], 0.042, '#d97706', 8);
        }
        m.box(x, y, z + 0.52, 1.50, 1.44, 0.14, '#1e293b');
        drawFan3D(m, [x, y, z + 0.61], 0.58, accent);
      } else {
        // Torre aire 120mm con aletas de aluminio, heatpipes de cobre sobresaliendo y tapa superior
        for (let i = 0; i < 14; i++) m.box(x, y - 0.6 + i * 0.09, z, 1.28, 0.035, 0.88, i % 2 ? '#64748b' : '#cbd5e1');
        m.box(x, y + 0.66, z, 1.32, 0.06, 0.90, '#1e293b');
        for (const dx of [-0.40, -0.14, 0.14, 0.40]) {
          m.rod([x + dx, y - 0.65, z - 0.22], [x + dx, y + 0.74, z - 0.22], 0.042, '#d97706', 8);
        }
        m.box(x, y, z + 0.5, 1.4, 1.43, 0.15, '#1e293b');
        drawFan3D(m, [x, y, z + 0.6], 0.59, accent);
      }
    } else if (p.id === 'gpu') {
      if (model && model.id === 'gpu-none-igpu') {
        m.box(-2.35, y, z - 0.3, 0.12, 0.55, 0.9, '#64748b');
        m.box(-0.6, y, z - 0.72, 2.2, 0.18, 0.12, '#475569', 0.45);
      } else {
        const fans = model?.fans || 3;
        const lenScale = model?.lengthMm ? Math.max(0.55, Math.min(1.12, model.lengthMm / 320)) : 1.0;
        const gw = 3.78 * lenScale;
        const gx = -2.35 + gw * 0.5;
        const bCol = model?.brandColor || '#16A34A';
        const isBig = (model?.tdpW || 0) >= 280;
        const gH = isBig ? 0.78 : 0.64;
        // Backplate metálico superior + PCB interno + bloque de aletas
        m.box(gx, y + gH * 0.5 + 0.03, z, gw - 0.08, 0.07, 1.46, '#334155')
          .box(gx, y + gH * 0.5 - 0.05, z, gw - 0.18, 0.06, 1.38, '#0f172a')
          .box(gx, y, z, gw, gH, 1.54, '#18222c');
        // Tubos de cobre visibles en el borde frontal
        m.rod([gx - gw * 0.42, y - gH * 0.22, z + 0.79], [gx + gw * 0.42, y - gH * 0.22, z + 0.79], 0.036, '#d97706', 8);
        // Ventiladores según modelo (1, 2 o 3 fans)
        for (let i = 0; i < fans; i++) {
          const fx = gx - gw * 0.32 + (fans === 1 ? gw * 0.32 : (i * (gw * 0.64)) / (fans - 1));
          drawFan3D(m, [fx, y, z + 0.80], fans === 1 ? 0.29 : 0.24, bCol);
        }
        // Barra LED lateral distintiva de marca (NVIDIA verde / Radeon rojo / Intel Arc azul) + conector PCIe
        m.box(gx, y + gH * 0.38, z + 0.81, gw - 0.24, 0.065, 0.05, bCol)
          .box(gx + gw * 0.28, y + gH * 0.45, z + 0.58, 0.32, 0.14, 0.24, '#0f172a')
          .box(-2.40, y, z, 0.13, gH + 0.18, 1.50, '#94a3b8');
      }
    } else if (p.id === 'psu') {
      const col = model?.color3d || '#1e293b';
      m.box(x, y, z, 2.55, 1.15, 2.1, col);
      // Rejilla hexagonal/barra sobre ventilador
      drawFan3D(m, [x - 0.2, y, z + 1.07], 0.43, '#64748b');
      for (let i = 0; i < 8; i++) m.box(x - 0.62 + i * 0.12, y, z + 1.11, 0.018, 0.84, 0.016, '#94a3b8');
      // Etiqueta 80+ Gold/Platinum/Bronze lateral y bahías modulares
      const badgeCol = model?.eff?.includes('Platinum') ? '#e2e8f0' : model?.eff?.includes('Gold') ? '#facc15' : '#d97706';
      m.box(x + 0.88, y, z + 1.07, 0.58, 0.44, 0.03, badgeCol)
        .box(x + 1.29, y - 0.1, z, 0.05, 0.72, 1.5, '#0f172a')
        .box(x - 1.29, y - 0.1, z + 0.35, 0.06, 0.35, 0.45, '#0f172a')
        .box(x - 1.31, y + 0.2, z - 0.35, 0.05, 0.20, 0.22, '#ef4444');
    } else if (p.id === 'hdd') {
      const isSsd25 = model?.gen?.includes('SSD SATA');
      if (isSsd25) {
        m.box(x, y - 0.08, z, 1.28, 0.24, 1.66, model?.color3d || '#1e293b')
          .box(x, y + 0.05, z, 1.08, 0.03, 1.38, '#38bdf8')
          .box(x - 0.3, y + 0.07, z, 0.35, 0.02, 0.75, '#0f172a');
      } else {
        m.box(x, y, z, 1.5, 0.45, 1.9, model?.color3d || '#475569')
          .box(x, y + 0.24, z, 1.38, 0.04, 1.72, '#cbd5e1');
        m.rod([x, y + 0.26, z], [x, y + 0.28, z], 0.56, '#94a3b8', 24);
        m.rod([x, y + 0.28, z], [x, y + 0.31, z], 0.16, '#e2e8f0', 14);
        m.rod([x + 0.6, y + 0.3, z + 0.6], [x + 0.08, y + 0.3, z + 0.15], 0.045, '#d97706', 6);
      }
    } else if (p.id === 'rear-fan') {
      m.box(x, y, z, 0.16, 1.42, 1.42, '#1e293b');
      drawFan3D(m, [x + 0.1, y, z], 0.59, model?.color3d || '#72cddd', 'x');
    } else if (p.id === 'front-fans') {
      m.box(x, y, z, 0.14, 4.35, 1.62, '#1e293b');
      const fCol = model?.color3d || '#83d2cf';
      for (let i = -1; i <= 1; i++) drawFan3D(m, [x + 0.1, y + i * 1.4, z], 0.61, fCol, 'x');
    } else if (p.id === 'wifi') {
      m.box(x, y, z, 1.32, 0.28, 0.9, model?.color3d || '#166534')
        .box(x, y + 0.18, z, 0.58, 0.12, 0.52, '#cbd5e1');
      m.rod([-2.55, 1.44, -0.35], [-2.95, 2.85, -0.35], 0.045, '#334155', 10);
      m.rod([-2.55, 1.44, -0.55], [-2.88, 2.75, -0.68], 0.045, '#334155', 10);
    } else if (p.id === 'cmos') {
      m.rod([x, y, z - 0.04], [x, y, z + 0.07], 0.215, '#e2e8f0', 22);
      m.box(x, y, z + 0.08, 0.19, 0.03, 0.01, '#64748b')
        .box(x, y, z + 0.08, 0.03, 0.19, 0.01, '#64748b');
    } else {
      let points = [[0, 1, 0], [x, y, z]];
      if (p.id === 'atx24') points = [[-0.3, 0.9, 0], [1.8, 1.4, -0.6], [1.8, 3.8, -0.6], [x, y, z]];
      if (p.id === 'eps8') points = [[-1.5, 0.8, -0.6], [-2.35, 1.3, -0.8], [-2.35, 5.48, -0.65], [x, y, z]];
      if (p.id === 'pcie-power') points = [[-0.3, 0.9, 0.3], [0.8, 1.2, 1.1], [x, y, z]];
      if (p.id === 'sata-data') points = [[1.7, 0.8, 0.94], [2.07, 1.4, 0.1], [2.07, 2.6, -0.15], [x, y, z]];
      if (p.id === 'sata-power') points = [[-0.1, 0.65, 0.3], [0.55, 0.65, 1.05], [x, y, z]];
      if (['front-panel', 'usb-header', 'audio-header'].includes(p.id)) {
        points = [[2.32, 6, -0.95], [2.37, 1.2, -1.15], [x, y, z]];
      }
      for (let i = 0; i < 4; i++) {
        m.cable(points.map((pt) => add(pt, [(i - 1.5) * 0.045, 0, 0])), 0.024, i % 2 ? p.color : '#344855');
      }
      m.box(x, y, z, p.size[0], p.size[1], p.size[2] * 0.7, '#1e293b');
      m.box(x, y, z + p.size[2] * 0.36, p.size[0] * 0.8, p.size[1] * 0.5, 0.045, p.color);
    }
    return m;
  }

  function explodedOffset(p) {
    const map = {
      motherboard: [0, 0, -1.1], cpu: [-0.4, 0.6, 1.7], cooler: [-0.4, 0.7, 3.2],
      ram: [1.3, 0.4, 1.6], gpu: [-0.8, -0.25, 2.1], nvme: [0.3, 0.2, 1.8],
      psu: [-1.3, -0.1, 1.4], hdd: [1.5, -0.1, 1.1], 'rear-fan': [-1.5, 0.25, 0.1],
      'front-fans': [1.45, 0.1, 0], wifi: [-1.1, -0.5, 1.4], cmos: [-0.8, 0.4, 1.7]
    };
    return map[p.id] || [0.8, 0, 1.1];
  }

  function hardwareMissingDeps(state, id) {
    const p = state.parts.find((x) => x.id === id);
    return p ? p.deps.filter((dep) => !state.pairsDone.has(dep)) : [];
  }

  function hardwareRemovalBlockers(state, id) {
    return state.parts.filter((p) => state.pairsDone.has(p.id) && p.deps.includes(id)).map((p) => p.id);
  }

  function hardwareRemovalOrder(state, id) {
    const result = [];
    const seen = new Set();
    function visit(key) {
      if (seen.has(key)) return;
      seen.add(key);
      for (const dep of hardwareRemovalBlockers(state, key)) visit(dep);
      if (state.pairsDone.has(key)) result.push(key);
    }
    visit(id);
    return result;
  }

  function hardwareIconSVG(id, model) {
    const p = hardwarePart(id);
    const c = (model && model.color3d) ? model.color3d : (p ? p.color : '#86cebc');
    let art = `<rect x="9" y="9" width="38" height="36" rx="4" fill="${c}" stroke="#12212b" stroke-width="1.5"/><rect x="13" y="12" width="10" height="6" rx="1" fill="#475569"/><path d="M17 19h22v18H17z" fill="#1e293b"/><rect x="31" y="29" width="7" height="7" rx="1" fill="#e2e8f0" opacity="0.5"/>`;
    if (id === 'cpu') {
      const isAmd = model && String(model.brand || '').toUpperCase() === 'AMD';
      const pcb = model?.color3d || (isAmd ? '#15803d' : '#0284c7');
      const ihs = isAmd ? '#cbd5e1' : '#e2e8f0';
      art = `<rect x="11" y="10" width="34" height="34" rx="3" fill="${pcb}" stroke="#0f172a" stroke-width="1.5"/><rect x="17" y="16" width="22" height="22" rx="${isAmd ? '5' : '2'}" fill="${ihs}" stroke="#64748b" stroke-width="1.2"/><circle cx="15" cy="14" r="1.8" fill="#fbbf24"/><path d="M17 4v6m11-6v6m11-6v6M17 44v6m11-6v6m11-6v6M5 17h6m-6 10h6m-6 10h6m34-20h6m-6 10h6m-6 10h6" stroke="${pcb}" stroke-width="2.5"/>`;
    }
    if (id === 'ram' || id === 'nvme') {
      const rgbBar = model?.rgb ? `<rect x="7" y="15" width="42" height="3.5" rx="1.5" fill="#38bdf8"/>` : '';
      art = `<rect x="6" y="17" width="44" height="20" rx="3" fill="${c}" stroke="#0f172a" stroke-width="1.4"/>${rgbBar}<path d="M12 22h7v9h-7m11-9h7v9h-7m11-9h7v9h-7" fill="#1e293b"/><path d="M12 38h32" stroke="#f59e0b" stroke-width="3"/>`;
    }
    if (id === 'gpu') {
      const nFans = (model && model.fans) ? model.fans : 2;
      const fanSvg = nFans >= 3
        ? '<circle cx="15" cy="28" r="6.5"/><circle cx="28" cy="28" r="6.5"/><circle cx="41" cy="28" r="6.5"/>'
        : nFans === 1
          ? '<circle cx="28" cy="28" r="9.5"/>'
          : '<circle cx="18" cy="28" r="8.5"/><circle cx="38" cy="28" r="8.5"/>';
      const ledColor = model && /nvidia/i.test(model.brand || '') ? '#22c55e' : (model && /amd/i.test(model.brand || '') ? '#ef4444' : '#38bdf8');
      art = `<rect x="4" y="15" width="48" height="26" rx="4" fill="#1e293b" stroke="${c}" stroke-width="2"/><rect x="8" y="16" width="40" height="2.5" rx="1" fill="${ledColor}"/><g fill="#0f172a" stroke="#64748b" stroke-width="1.3">${fanSvg}</g>`;
    }
    if (['cooler', 'rear-fan', 'front-fans'].includes(id)) {
      if (id === 'cooler' && model?.coolerType === 'aio') {
        art = `<rect x="7" y="8" width="42" height="16" rx="3" fill="#1e293b" stroke="#64748b"/><circle cx="28" cy="36" r="11" fill="#0f172a" stroke="${c}" stroke-width="3"/><circle cx="28" cy="36" r="5" fill="${c}"/><path d="M18 22q2 10 4 12M38 22q-2 10-4 12" fill="none" stroke="#334155" stroke-width="3"/>`;
      } else {
        art = `<rect x="8" y="7" width="40" height="40" rx="5" fill="#1e293b" stroke="#475569" stroke-width="1.4"/><circle cx="28" cy="27" r="16" fill="none" stroke="${c}" stroke-width="3"/><path d="m18 17 20 20m-20 0 20-20" stroke="${c}" stroke-width="5"/><circle cx="28" cy="27" r="5" fill="#e2e8f0"/>`;
      }
    }
    if (id === 'hdd') {
      const isSsd = model && (model.storageType === 'ssd-25' || model.storageType === 'ssd-sat');
      art = isSsd
        ? `<rect x="10" y="8" width="36" height="39" rx="4" fill="${c}" stroke="#0f172a" stroke-width="1.5"/><rect x="15" y="14" width="26" height="16" rx="2" fill="#38bdf8" opacity="0.85"/><rect x="15" y="34" width="16" height="5" rx="1" fill="#0f172a"/>`
        : `<rect x="11" y="6" width="34" height="43" rx="5" fill="${c}" stroke="#1e293b"/><circle cx="28" cy="24" r="13" fill="#cbd5e1"/><circle cx="28" cy="24" r="4" fill="#334155"/><path d="M39 40 26 26" stroke="#d97706" stroke-width="3"/>`;
    }
    if (id === 'psu') art = `<path d="m6 17 10-8h33v30l-10 8H6z" fill="#1e293b" stroke="${c}" stroke-width="1.6"/><circle cx="23" cy="31" r="11" fill="#0f172a" stroke="${c}" stroke-width="2"/><path d="M14 25h18m-18 6h18m-18 6h18" stroke="#94a3b8" stroke-width="1.8"/><rect x="37" y="20" width="9" height="10" rx="1.5" fill="${c}"/>`;
    if (id === 'wifi') art = `<rect x="9" y="23" width="38" height="20" rx="3" fill="${c}" stroke="#0f172a"/><rect x="17" y="27" width="18" height="12" rx="2" fill="#cbd5e1"/><path d="M18 23V7M38 23V7" stroke="#334155" stroke-width="3.5" stroke-linecap="round"/>`;
    if (id === 'cmos') art = `<circle cx="28" cy="27" r="20" fill="${c}"/><circle cx="28" cy="27" r="15" fill="#94a3b8"/><path d="M18 27h20M28 17v20" stroke="#f8fafc" stroke-width="3"/>`;
    if (p && p.group === 'conexiones') art = `<path d="M10 9v20q0 16 18 16t18-16V17" fill="none" stroke="${c}" stroke-width="6"/><rect x="4" y="4" width="13" height="12" rx="3" fill="#93adb6"/><rect x="39" y="7" width="13" height="15" rx="3" fill="${c}"/><path d="M44 5v5m5-5v5" stroke="#d3dfce" stroke-width="2"/>`;
    return `<svg viewBox="0 0 56 54" aria-hidden="true">${art}</svg>`;
  }

  // =========================================================================
  // 4. CLASE BASE DE ESCENA 3D COMPARTIDA (WebGL + Fallback Canvas 2D)
  // =========================================================================
  class BaseScene3D {
    constructor(canvas, opts = {}) {
      this.canvas = canvas;
      this.yaw = opts.yaw ?? 0.52;
      this.pitch = opts.pitch ?? 0.18;
      this.zoom = opts.zoom ?? 1.0;
      this.defaultYaw = this.yaw;
      this.defaultPitch = this.pitch;
      this.defaultZoom = this.zoom;
      this.width = 700;
      this.height = 500;
      this.disposed = false;
      this.staticBuffers = [];
      this.dynamicBuffer = null;
      this.pending2D = [];

      this.gl = canvas.getContext('webgl', { alpha: true, antialias: true, preserveDrawingBuffer: true });
      if (this.gl) {
        try {
          this.initBaseGL();
        } catch (err) {
          console.warn('WebGL fallback a 2D:', err);
          this.gl = null;
        }
      }
      if (!this.gl) {
        this.ctx = canvas.getContext('2d');
      }
      canvas.dataset.renderer = this.gl ? 'webgl' : 'canvas2d';

      this.bindControls();
      this.resizeObserver = new ResizeObserver(() => this.resize());
      this.resizeObserver.observe(canvas);
      this.resize();
    }

    initBaseGL() {
      const gl = this.gl;
      const compile = (type, src) => {
        const s = gl.createShader(type);
        gl.shaderSource(s, src);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
          throw new Error(gl.getShaderInfoLog(s) || 'Shader error');
        }
        return s;
      };
      const vs = compile(
        gl.VERTEX_SHADER,
        'attribute vec3 aPosition;attribute vec3 aNormal;attribute vec3 aColor;attribute float aAlpha;uniform mat4 uVP;uniform vec3 uOffset;varying vec3 vNormal;varying vec3 vWorldPos;varying vec3 vBaseCol;varying float vAlpha;void main(){vec3 wp=aPosition+uOffset;vWorldPos=wp;vNormal=normalize(aNormal);vBaseCol=aColor;vAlpha=aAlpha;gl_Position=uVP*vec4(wp,1.0);}'
      );
      const fs = compile(
        gl.FRAGMENT_SHADER,
        'precision mediump float;uniform vec3 uEye;uniform float uHighlight;varying vec3 vNormal;varying vec3 vWorldPos;varying vec3 vBaseCol;varying float vAlpha;void main(){vec3 N=normalize(vNormal);vec3 V=normalize(uEye-vWorldPos);vec3 L1=normalize(vec3(-0.45,1.0,0.95));vec3 L2=normalize(vec3(0.85,0.45,-0.75));float hemi=0.34+0.12*(N.y*0.5+0.5);float diff1=0.52*max(dot(N,L1),0.0);float diff2=0.22*max(dot(N,L2),0.0);vec3 H1=normalize(L1+V);float spec=0.24*pow(max(dot(N,H1),0.0),28.0);float rim=0.10*pow(1.0-max(dot(N,V),0.0),3.0);vec3 lit=vBaseCol*(hemi+diff1+diff2)+vec3(spec+rim);vec3 hi=mix(lit,lit+vec3(0.14,0.28,0.28),uHighlight);gl_FragColor=vec4(hi,vAlpha);}'
      );
      this.program = gl.createProgram();
      gl.attachShader(this.program, vs);
      gl.attachShader(this.program, fs);
      gl.linkProgram(this.program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      if (!gl.getProgramParameter(this.program, gl.LINK_STATUS)) {
        throw new Error('Link program failed');
      }
      gl.useProgram(this.program);
      this.attrib = ['aPosition', 'aNormal', 'aColor', 'aAlpha'].map((n) => gl.getAttribLocation(this.program, n));
      this.uVP = gl.getUniformLocation(this.program, 'uVP');
      this.uOffset = gl.getUniformLocation(this.program, 'uOffset');
      this.uHighlight = gl.getUniformLocation(this.program, 'uHighlight');
      this.uEye = gl.getUniformLocation(this.program, 'uEye');
      this.dynamicBuffer = gl.createBuffer();
      gl.enable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    }

    uploadStaticMesh(mesh) {
      if (!this.gl || !mesh) return mesh;
      mesh.buffer = this.gl.createBuffer();
      this.gl.bindBuffer(this.gl.ARRAY_BUFFER, mesh.buffer);
      this.gl.bufferData(this.gl.ARRAY_BUFFER, new Float32Array(mesh.data), this.gl.STATIC_DRAW);
      this.staticBuffers.push(mesh.buffer);
      return mesh;
    }

    resize() {
      if (this.disposed) return;
      const r = this.canvas.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 1.8);
      this.width = Math.max(200, r.width || 700);
      this.height = Math.max(200, r.height || 460);
      this.canvas.width = Math.round(this.width * ratio);
      this.canvas.height = Math.round(this.height * ratio);
      if (this.gl) {
        this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
      }
    }

    bindControls() {
      let down = null;
      this.onWheelHandler = (e) => {
        e.preventDefault();
        this.zoom = Math.max(0.65, Math.min(1.85, this.zoom - e.deltaY * 0.0008));
      };
      this.canvas.addEventListener('wheel', this.onWheelHandler, { passive: false });

      this.canvas.onpointerdown = (e) => {
        if (e.button && e.button !== 0) return;
        down = { x: e.clientX, y: e.clientY, lastX: e.clientX, lastY: e.clientY, moved: 0 };
        try { this.canvas.setPointerCapture(e.pointerId); } catch (err) {}
      };
      this.canvas.onpointermove = (e) => {
        if (!down) return;
        const dx = e.clientX - down.lastX;
        const dy = e.clientY - down.lastY;
        down.moved += Math.abs(dx) + Math.abs(dy);
        this.yaw -= dx * 0.008;
        this.pitch = Math.max(-0.32, Math.min(1.12, this.pitch + dy * 0.006));
        down.lastX = e.clientX;
        down.lastY = e.clientY;
      };
      this.canvas.onpointerup = (e) => {
        if (!down) return;
        const r = this.canvas.getBoundingClientRect();
        if (down.moved < 7 && typeof this.handlePick === 'function') {
          this.handlePick(e.clientX - r.left, e.clientY - r.top);
        }
        down = null;
      };
      this.canvas.onpointercancel = () => { down = null; };
      this.canvas.onkeydown = (e) => {
        if (e.key === 'ArrowLeft') { this.yaw += 0.14; e.preventDefault(); }
        if (e.key === 'ArrowRight') { this.yaw -= 0.14; e.preventDefault(); }
        if (e.key === 'ArrowUp') { this.pitch = Math.min(1.05, this.pitch + 0.1); e.preventDefault(); }
        if (e.key === 'ArrowDown') { this.pitch = Math.max(-0.28, this.pitch - 0.1); e.preventDefault(); }
        if (e.key === '+' || e.key === '=') { this.zoom = Math.min(1.85, this.zoom + 0.1); }
        if (e.key === '-') { this.zoom = Math.max(0.65, this.zoom - 0.1); }
      };
    }

    project(p) {
      const m = this.vp;
      const x = p[0], y = p[1], z = p[2];
      const w = m[3] * x + m[7] * y + m[11] * z + m[15];
      if (w <= 0) return null;
      return {
        x: (((m[0] * x + m[4] * y + m[8] * z + m[12]) / w) * 0.5 + 0.5) * this.width,
        y: (0.5 - ((m[1] * x + m[5] * y + m[9] * z + m[13]) / w) * 0.5) * this.height
      };
    }

    rayFromScreen(x, y) {
      const f = norm(sub(this.target, this.eye));
      const right = norm(cross(f, [0, 1, 0]));
      const up = cross(right, f);
      const tan = Math.tan(0.35);
      return norm(
        add(
          f,
          add(
            scale(right, ((2 * x) / this.width - 1) * tan * (this.width / this.height)),
            scale(up, (1 - (2 * y) / this.height) * tan)
          )
        )
      );
    }

    drawStaticMesh(mesh, offset = [0, 0, 0], highlight = 0) {
      if (!mesh || !mesh.data.length) return;
      if (!this.gl) {
        this.pending2D.push({ data: mesh.data, offset, highlight });
        return;
      }
      const gl = this.gl;
      gl.bindBuffer(gl.ARRAY_BUFFER, mesh.buffer);
      const sizes = [3, 3, 3, 1];
      const byteOffsets = [0, 12, 24, 36];
      this.attrib.forEach((loc, i) => {
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, sizes[i], gl.FLOAT, false, 40, byteOffsets[i]);
      });
      gl.uniform3fv(this.uOffset, offset);
      gl.uniform1f(this.uHighlight, highlight);
      if (this.uEye && this.eye) gl.uniform3fv(this.uEye, this.eye);
      gl.drawArrays(gl.TRIANGLES, 0, mesh.data.length / 10);
    }

    drawDynamicMesh(mesh, offset = [0, 0, 0], highlight = 0) {
      if (!mesh || !mesh.data.length) return;
      if (!this.gl) {
        this.pending2D.push({ data: mesh.data, offset, highlight });
        return;
      }
      const gl = this.gl;
      gl.bindBuffer(gl.ARRAY_BUFFER, this.dynamicBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(mesh.data), gl.DYNAMIC_DRAW);
      const sizes = [3, 3, 3, 1];
      const byteOffsets = [0, 12, 24, 36];
      this.attrib.forEach((loc, i) => {
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, sizes[i], gl.FLOAT, false, 40, byteOffsets[i]);
      });
      gl.uniform3fv(this.uOffset, offset);
      gl.uniform1f(this.uHighlight, highlight);
      if (this.uEye && this.eye) gl.uniform3fv(this.uEye, this.eye);
      gl.drawArrays(gl.TRIANGLES, 0, mesh.data.length / 10);
    }

    flushFallback2D() {
      if (!this.ctx) return;
      const ctx = this.ctx;
      const ratio = this.canvas.width / this.width;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, this.width, this.height);
      const faces = [];
      for (const item of this.pending2D) {
        const d = item.data;
        for (let i = 0; i < d.length; i += 30) {
          const v0 = add([d[i], d[i + 1], d[i + 2]], item.offset);
          const v1 = add([d[i + 10], d[i + 11], d[i + 12]], item.offset);
          const v2 = add([d[i + 20], d[i + 21], d[i + 22]], item.offset);
          const p0 = this.project(v0);
          const p1 = this.project(v1);
          const p2 = this.project(v2);
          if (!p0 || !p1 || !p2) continue;
          const n = [d[i + 3], d[i + 4], d[i + 5]];
          const light = 0.42 + 0.52 * Math.max(dot(n, norm([-0.5, 1, 1])), 0);
          const r = Math.min(255, Math.round((d[i + 6] * light + item.highlight * 0.14) * 255));
          const g = Math.min(255, Math.round((d[i + 7] * light + item.highlight * 0.22) * 255));
          const b = Math.min(255, Math.round((d[i + 8] * light + item.highlight * 0.22) * 255));
          const a = d[i + 9];
          const depth =
            Math.hypot(...sub(v0, this.eye)) +
            Math.hypot(...sub(v1, this.eye)) +
            Math.hypot(...sub(v2, this.eye));
          faces.push({ p0, p1, p2, depth, color: `rgba(${r},${g},${b},${a})` });
        }
      }
      faces.sort((a, b) => b.depth - a.depth);
      for (const f of faces) {
        ctx.beginPath();
        ctx.moveTo(f.p0.x, f.p0.y);
        ctx.lineTo(f.p1.x, f.p1.y);
        ctx.lineTo(f.p2.x, f.p2.y);
        ctx.closePath();
        ctx.fillStyle = f.color;
        ctx.fill();
      }
    }

    resetView() {
      this.yaw = this.defaultYaw;
      this.pitch = this.defaultPitch;
      this.zoom = this.defaultZoom;
    }

    dispose() {
      if (this.disposed) return;
      this.disposed = true;
      if (this.frame) cancelAnimationFrame(this.frame);
      if (this.resizeObserver) this.resizeObserver.disconnect();
      if (this.onWheelHandler) this.canvas.removeEventListener('wheel', this.onWheelHandler);
      for (const k of ['onpointerdown', 'onpointermove', 'onpointerup', 'onpointercancel', 'onkeydown']) {
        this.canvas[k] = null;
      }
      if (this.gl) {
        for (const buf of this.staticBuffers) {
          if (buf) this.gl.deleteBuffer(buf);
        }
        if (this.dynamicBuffer) this.gl.deleteBuffer(this.dynamicBuffer);
        if (this.program) this.gl.deleteProgram(this.program);
      }
    }
  }

  // =========================================================================
  // 5. ESCENA 3D DE HARDWARE (TORRE ABIERTA + 20 COMPONENTES)
  // =========================================================================
  class HardwareScene3D extends BaseScene3D {
    constructor(canvas, state, onPick, onProject) {
      super(canvas, { yaw: 0.52, pitch: 0.16, zoom: 1.0 });
      this.state = state;
      this.onPick = onPick;
      this.onProject = onProject;
      this.ghostIds = [];
      this.offsets = {};

      const cat = window.TIQuest.hardwareCatalog;
      this.shell = this.uploadStaticMesh(buildCaseMesh(state.caseSize || 'atx', state.caseStyle || 'office-black'));
      this.shellGlass = this.uploadStaticMesh(buildCaseGlassMesh(state.caseSize || 'atx', state.caseStyle || 'office-black'));
      this.meshes = {};
      this.ghosts = {};
      for (const p of HARDWARE_PARTS) {
        const model = (cat && state.selectedModels && state.selectedModels[p.id])
          ? cat.getModelById(p.id, state.selectedModels[p.id])
          : null;
        this.meshes[p.id] = this.uploadStaticMesh(buildPartMesh(p, model));
        const gm = new Mesh();
        const [x, y, z] = p.pos;
        const [w, h, d] = p.size;
        const pts = [
          [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
          [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, -1 + 2, 1]
        ].map((v, idx) => {
          const vv = [[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]][idx];
          return [x + (vv[0] * w) / 2, y + (vv[1] * h) / 2, z + (vv[2] * d) / 2];
        });
        for (const [a, b] of [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]]) {
          gm.rod(pts[a], pts[b], 0.013, '#4492a6', 4, 0.72);
        }
        this.ghosts[p.id] = this.uploadStaticMesh(gm);
      }
      this.loop();
    }

    rebuildCase(caseSizeId, caseStyleId) {
      if (this.gl && this.shell && this.shell.buffer) {
        this.gl.deleteBuffer(this.shell.buffer);
      }
      if (this.gl && this.shellGlass && this.shellGlass.buffer) {
        this.gl.deleteBuffer(this.shellGlass.buffer);
      }
      this.shell = this.uploadStaticMesh(buildCaseMesh(caseSizeId || 'atx', caseStyleId || 'office-black'));
      this.shellGlass = this.uploadStaticMesh(buildCaseGlassMesh(caseSizeId || 'atx', caseStyleId || 'office-black'));
    }

    rebuildPart(partId, model) {
      const p = hardwarePart(partId);
      if (!p) return;
      if (this.gl && this.meshes[partId] && this.meshes[partId].buffer) {
        this.gl.deleteBuffer(this.meshes[partId].buffer);
      }
      this.meshes[partId] = this.uploadStaticMesh(buildPartMesh(p, model));
    }

    updateCamera() {
      const s = this.state;
      const p = hardwarePart(s.selected);
      const mesh = p && this.meshes[p.id];
      const isolated = Boolean(s.isolate && p && mesh);
      this.target = isolated ? [0, 0, 0] : [0, 2.9, 0];
      const radius = isolated
        ? Math.max(0.85, Math.hypot(...sub(mesh.max, mesh.min)) * 0.65)
        : s.explode ? 5.5 : 4.1;
      const dist = (radius * 3.05) / this.zoom;
      this.eye = add(this.target, [
        Math.sin(this.yaw) * Math.cos(this.pitch) * dist,
        Math.sin(this.pitch) * dist,
        Math.cos(this.yaw) * Math.cos(this.pitch) * dist
      ]);
      this.vp = multiply(perspective(0.7, this.width / this.height, 0.05, 100), lookAt(this.eye, this.target));
      return isolated;
    }

    handlePick(x, y) {
      if (this.state.isolate) return;
      const dir = this.rayFromScreen(x, y);
      let nearest = Infinity;
      let found = null;
      for (const p of this.state.parts) {
        const isInstalled = this.state.pairsDone.has(p.id);
        const isGhostVisible = this.ghostIds.includes(p.id);
        if (!isInstalled && !isGhostVisible) continue;
        const off = isInstalled ? (this.offsets[p.id] || [0, 0, 0]) : [0, 0, 0];
        const center = add(p.pos, off);
        const half = scale(p.size, 0.52);
        const d = intersectAABB(this.eye, dir, sub(center, half), add(center, half));
        if (d < nearest) {
          nearest = d;
          found = p.id;
        }
      }
      if (found && this.onPick) this.onPick(found);
    }

    loop() {
      if (this.disposed) return;
      const isolated = this.updateCamera();
      const s = this.state;

      if (this.gl) {
        this.gl.clearColor(0, 0, 0, 0);
        this.gl.clear(this.gl.COLOR_BUFFER_BIT | this.gl.DEPTH_BUFFER_BIT);
        this.gl.useProgram(this.program);
        this.gl.uniformMatrix4fv(this.uVP, false, new Float32Array(this.vp));
        this.gl.depthMask(true);
      } else {
        this.pending2D = [];
      }

      if (!isolated) {
        this.drawStaticMesh(this.shell, [0, 0, 0], 0);
      }

      for (const p of s.parts) {
        if (isolated && p.id !== s.selected) continue;
        if (!isolated && !s.pairsDone.has(p.id)) continue;
        let target;
        if (isolated) {
          const mesh = this.meshes[p.id];
          target = scale(add(mesh.min, mesh.max), -0.5);
        } else {
          target = s.explode ? explodedOffset(p) : [0, 0, 0];
        }
        const prev = this.offsets[p.id] || target;
        this.offsets[p.id] = [
          lerp(prev[0], target[0], 0.16),
          lerp(prev[1], target[1], 0.16),
          lerp(prev[2], target[2], 0.16)
        ];
        this.drawStaticMesh(this.meshes[p.id], this.offsets[p.id], p.id === s.selected ? 0.45 : 0);
      }

      if (!isolated) {
        if (this.gl) this.gl.depthMask(false);
        for (const id of this.ghostIds) {
          if (!s.pairsDone.has(id) && this.ghosts[id]) {
            this.drawStaticMesh(this.ghosts[id], [0, 0, 0], id === s.selected ? 0.35 : 0);
          }
        }
        if (this.shellGlass) {
          this.drawStaticMesh(this.shellGlass, [0, 0, 0], 0);
        }
        if (this.gl) this.gl.depthMask(true);
      }

      if (!this.gl) this.flushFallback2D();

      if (this.onProject) {
        if (isolated) {
          this.onProject(null);
        } else {
          this.onProject(
            this.ghostIds.map((id) => {
              const part = hardwarePart(id);
              const off = s.pairsDone.has(id) ? (this.offsets[id] || [0, 0, 0]) : [0, 0, 0];
              return { id, point: this.project(add(part.pos, off)) };
            })
          );
        }
      }

      this.frame = requestAnimationFrame(() => this.loop());
    }
  }

  // =========================================================================
  // 6. ESCENA 3D INTERACTIVA DE PONCHADO RJ45 Y TESTER DE 8 PINES
  // =========================================================================
  const RJ45_WIRES = {
    BN: { code: 'BN', name: 'Blanco-Naranja', main: '#f97316', stripe: '#f8fafc', css: 'repeating-linear-gradient(45deg,#ffffff 0 5px,#f97316 5px 10px)' },
    N:  { code: 'N',  name: 'Naranja',        main: '#ea580c', stripe: '#ea580c', css: '#ea580c' },
    BV: { code: 'BV', name: 'Blanco-Verde',   main: '#22c55e', stripe: '#f8fafc', css: 'repeating-linear-gradient(45deg,#ffffff 0 5px,#22c55e 5px 10px)' },
    A:  { code: 'A',  name: 'Azul',           main: '#2563eb', stripe: '#2563eb', css: '#2563eb' },
    BA: { code: 'BA', name: 'Blanco-Azul',    main: '#3b82f6', stripe: '#f8fafc', css: 'repeating-linear-gradient(45deg,#ffffff 0 5px,#3b82f6 5px 10px)' },
    V:  { code: 'V',  name: 'Verde',          main: '#15803d', stripe: '#15803d', css: '#15803d' },
    BM: { code: 'BM', name: 'Blanco-Marrón',  main: '#a16207', stripe: '#f8fafc', css: 'repeating-linear-gradient(45deg,#ffffff 0 5px,#a16207 5px 10px)' },
    M:  { code: 'M',  name: 'Marrón',         main: '#78350f', stripe: '#78350f', css: '#78350f' }
  };

  const T568B = ['BN', 'N', 'BV', 'A', 'BA', 'V', 'BM', 'M'];
  const T568A = ['BV', 'V', 'BN', 'A', 'BA', 'N', 'BM', 'M'];

  class RJ45Scene3D extends BaseScene3D {
    constructor(canvas, state, onPickPin, onProjectPins) {
      super(canvas, { yaw: 0.12, pitch: 0.56, zoom: 1.08 });
      this.state = state;
      this.onPickPin = onPickPin;
      this.onProjectPins = onProjectPins;

      // Interpolación suave de estados 3D
      this.anim = {
        stripX: -0.35,
        plugX: 2.55,
        crimpY: 1.65,
        bladeY: 1.55,
        wireZ: {} // code -> current Z
      };
      state.order.forEach((code, idx) => {
        this.anim.wireZ[code] = -0.84 + idx * 0.24;
      });

      this.buildStaticMeshes();
      this.loop();
    }

    buildStaticMeshes() {
      // Mesa técnica con retícula
      const bench = new Mesh();
      bench.box(0, -0.55, 0, 12, 0.08, 9, '#0e202c');
      for (let i = -5; i <= 5; i++) bench.box(i, -0.50, 0, 0.012, 0.008, 8.4, '#1c3643');
      for (let i = -4; i <= 4; i++) bench.box(0, -0.50, i, 11.4, 0.008, 0.012, '#1c3643');
      this.benchMesh = this.uploadStaticMesh(bench);

      // Carcasa translúcida del conector RJ45 (centrada en x=0..1.75 cuando plugX=0)
      const plug = new Mesh();
      // Cuerpo translúcido policarbonato
      plug.box(0.88, 0.04, 0, 1.82, 0.62, 2.22, '#bae6fd', 0.34);
      plug.box(0.32, 0.04, 0, 0.65, 0.72, 2.30, '#e0f2fe', 0.28);
      // Pestaña / clip inferior (vista contactos arriba, pestaña abajo)
      plug.box(0.75, -0.38, 0, 1.35, 0.14, 0.62, '#93c5fd', 0.42);
      // Paredes internas guía de los 8 canales
      for (let i = 0; i <= 8; i++) {
        const zz = -0.96 + i * 0.24;
        plug.box(1.18, 0.05, zz, 1.15, 0.36, 0.025, '#e0f2fe', 0.36);
      }
      this.plugMesh = this.uploadStaticMesh(plug);

      // Cuchilla / contacto dorado individual (se dibuja 8 veces con offset)
      const pinGold = new Mesh();
      pinGold.box(0, 0, 0, 0.44, 0.22, 0.08, '#fbbf24', 1);
      pinGold.box(0, 0.12, 0, 0.46, 0.04, 0.09, '#fde047', 1);
      this.goldPinMesh = this.uploadStaticMesh(pinGold);

      // Cuña prensaestopas del conector RJ45
      const wedge = new Mesh();
      wedge.box(0, 0, 0, 0.26, 0.18, 1.55, '#7dd3fc', 0.78);
      this.wedgeMesh = this.uploadStaticMesh(wedge);

      // Mordaza superior de la ponchadora 3D
      const jaw = new Mesh();
      jaw.box(0, 0.45, 0, 1.35, 0.55, 2.55, '#334155');
      jaw.box(0, 0.10, 0, 0.52, 0.22, 2.05, '#f59e0b');
      for (let i = 0; i < 8; i++) {
        jaw.box(0.32, -0.02, -0.84 + i * 0.24, 0.34, 0.10, 0.06, '#cbd5e1');
      }
      this.jawMesh = this.uploadStaticMesh(jaw);

      // Cuchilla de corte transversal
      const blade = new Mesh();
      blade.box(0, 0.22, 0, 0.06, 0.55, 2.35, '#cbd5e1');
      blade.box(0, 0.52, 0, 0.18, 0.14, 2.45, '#ef4444');
      this.bladeMesh = this.uploadStaticMesh(blade);

      // Tester 3D de continuidad (Módulo MASTER y Módulo REMOTO al fondo z = -2.25)
      const tester = new Mesh();
      // Unidad Master (izquierda) y Remota (derecha)
      tester.box(-1.35, -0.18, -2.25, 2.35, 0.56, 1.15, '#1e293b');
      tester.box(-1.35, 0.11, -2.25, 2.18, 0.04, 0.98, '#334155');
      tester.box(1.35, -0.18, -2.25, 2.35, 0.56, 1.15, '#1e293b');
      tester.box(1.35, 0.11, -2.25, 2.18, 0.04, 0.98, '#334155');
      // Puertos RJ45 hembra en el tester
      tester.box(-1.35, -0.05, -1.66, 0.46, 0.32, 0.08, '#0f172a');
      tester.box(1.35, -0.05, -1.66, 0.46, 0.32, 0.08, '#0f172a');
      this.testerMesh = this.uploadStaticMesh(tester);

      // Domos LED 3D (apagado, verde activo, rojo fallo)
      this.ledOff = this.uploadStaticMesh(new Mesh().box(0, 0, 0, 0.15, 0.10, 0.18, '#334155'));
      this.ledGreen = this.uploadStaticMesh(new Mesh().box(0, 0, 0, 0.16, 0.14, 0.20, '#4ade80'));
      this.ledRed = this.uploadStaticMesh(new Mesh().box(0, 0, 0, 0.16, 0.14, 0.20, '#f87171'));
    }

    wireTipX() {
      // Mapea trimMm (6..18 mm) a coordenada 3D de punta de los hilos:
      // < 10 mm queda corto (x < 1.32, antes de las cuchillas doradas en x = 1.48)
      // 12..14 mm llega exactamente hasta el tope frontal interno (x = 1.66)
      const mm = this.state.trimMm;
      return 0.62 + (mm / 13) * 1.04;
    }

    updateCamera() {
      this.target = this.state.closeUp ? [1.05, 0.05, 0] : [0.05, -0.05, -0.55];
      const baseDist = this.state.closeUp ? 3.55 : 5.75;
      const dist = baseDist / this.zoom;
      this.eye = add(this.target, [
        Math.sin(this.yaw) * Math.cos(this.pitch) * dist,
        Math.sin(this.pitch) * dist,
        Math.cos(this.yaw) * Math.cos(this.pitch) * dist
      ]);
      this.vp = multiply(perspective(0.68, this.width / this.height, 0.05, 80), lookAt(this.eye, this.target));
    }

    handlePick(x, y) {
      if (!this.state.stripped || this.state.inserted) return;
      const dir = this.rayFromScreen(x, y);
      const tipX = this.wireTipX();
      let bestDist = Infinity;
      let pickedIdx = -1;
      for (let i = 0; i < 8; i++) {
        const code = this.state.order[i];
        const z = this.anim.wireZ[code] ?? (-0.84 + i * 0.24);
        const min = [-1.8, -0.16, z - 0.11];
        const max = [tipX, 0.16, z + 0.11];
        const d = intersectAABB(this.eye, dir, min, max);
        if (d < bestDist) {
          bestDist = d;
          pickedIdx = i;
        }
      }
      if (pickedIdx >= 0 && this.onPickPin) {
        this.onPickPin(pickedIdx);
      }
    }

    loop() {
      if (this.disposed) return;
      this.updateCamera();
      const s = this.state;

      // Actualizar interpolaciones suaves (60 FPS)
      const targetStripX = s.stripped ? (s.trimMm > 15 ? -0.55 : -0.12) : 1.45;
      this.anim.stripX = lerp(this.anim.stripX, targetStripX, 0.15);

      const targetPlugX = s.inserted ? 0 : 2.35;
      this.anim.plugX = lerp(this.anim.plugX, targetPlugX, 0.14);

      const targetCrimpY = s.crimpPulse > 0 ? 0.14 : (s.crimped ? 0.95 : 1.75);
      if (s.crimpPulse > 0) s.crimpPulse = Math.max(0, s.crimpPulse - 0.04);
      this.anim.crimpY = lerp(this.anim.crimpY, targetCrimpY, 0.18);

      const targetBladeY = s.cutPulse > 0 ? -0.05 : 1.65;
      if (s.cutPulse > 0) s.cutPulse = Math.max(0, s.cutPulse - 0.05);
      this.anim.bladeY = lerp(this.anim.bladeY, targetBladeY, 0.22);

      for (let i = 0; i < 8; i++) {
        const code = s.order[i];
        const targetZ = -0.84 + i * 0.24;
        const prevZ = this.anim.wireZ[code] ?? targetZ;
        this.anim.wireZ[code] = lerp(prevZ, targetZ, 0.20);
      }

      if (this.gl) {
        this.gl.clearColor(0, 0, 0, 0);
        this.gl.clear(this.gl.COLOR_BUFFER_BIT | this.gl.DEPTH_BUFFER_BIT);
        this.gl.useProgram(this.program);
        this.gl.uniformMatrix4fv(this.uVP, false, new Float32Array(this.vp));
        this.gl.depthMask(true);
      } else {
        this.pending2D = [];
      }

      // 1. Mesa y Tester 3D
      this.drawStaticMesh(this.benchMesh, [0, 0, 0], 0);
      this.drawStaticMesh(this.testerMesh, [0, 0, 0], 0);

      // LEDs del Tester Master y Remoto (8 pines cada uno)
      for (let i = 0; i < 8; i++) {
        const mx = -2.22 + i * 0.25;
        const rx = 0.48 + i * 0.25;
        const mState = s.testerLeds ? s.testerLeds.master[i] : 'off';
        const rState = s.testerLeds ? s.testerLeds.remote[i] : 'off';
        const mMesh = mState === 'on' ? this.ledGreen : mState === 'fail' ? this.ledRed : this.ledOff;
        const rMesh = rState === 'on' ? this.ledGreen : rState === 'fail' ? this.ledRed : this.ledOff;
        this.drawStaticMesh(mMesh, [mx, 0.18, -2.25], mState === 'on' ? 0.55 : 0);
        this.drawStaticMesh(rMesh, [rx, 0.18, -2.25], rState === 'on' ? 0.55 : 0);
      }

      // 2. Geometría dinámica: Chaqueta UTP exterior + 8 conductores trenzados/peinados
      const dyn = new Mesh();
      // Chaqueta exterior azul UTP Cat6
      dyn.rod([-3.8, 0.02, 0], [this.anim.stripX, 0.02, 0], 0.38, '#2563eb', 14);
      dyn.rod([-3.81, 0.02, 0], [-3.4, 0.02, 0], 0.41, '#1d4ed8', 14);

      const tipX = this.wireTipX();
      if (s.stripped) {
        for (let i = 0; i < 8; i++) {
          const code = s.order[i];
          const wInfo = RJ45_WIRES[code];
          const z = this.anim.wireZ[code];
          const isSelected = s.selectedPin === i;
          const yLift = isSelected ? 0.09 : 0.02;
          const pts = [
            [Math.min(-0.25, this.anim.stripX - 0.15), 0.02, (i - 3.5) * 0.06],
            [0.18, yLift, z * 0.72],
            [0.62, yLift, z],
            [tipX, yLift, z]
          ];
          dyn.stripedCable(pts, isSelected ? 0.068 : 0.054, wInfo.main, wInfo.stripe);
        }
      }
      this.drawDynamicMesh(dyn, [0, 0, 0], 0);

      // 3. Cuchillas doradas de los 8 contactos dentro del RJ45
      const plugX = this.anim.plugX;
      const pinDropY = s.crimped ? 0.16 : 0.25;
      for (let i = 0; i < 8; i++) {
        const zz = -0.84 + i * 0.24;
        this.drawStaticMesh(this.goldPinMesh, [plugX + 1.48, pinDropY, zz], s.selectedPin === i ? 0.35 : 0);
      }

      // 4. Herramientas (Cuchilla de corte / Mordaza de ponchadora)
      if (s.stripped && !s.inserted) {
        this.drawStaticMesh(this.bladeMesh, [tipX, this.anim.bladeY, 0], 0);
      }
      if (s.inserted) {
        this.drawStaticMesh(this.jawMesh, [plugX + 0.92, this.anim.crimpY, 0], 0);
      }

      // 5. Pasada translúcida: Carcasa policarbonato RJ45 y cuña prensaestopas
      if (this.gl) this.gl.depthMask(false);
      const wedgeY = s.crimped ? -0.06 : -0.18;
      this.drawStaticMesh(this.wedgeMesh, [plugX + 0.22, wedgeY, 0], 0);
      this.drawStaticMesh(this.plugMesh, [plugX, 0, 0], s.crimped ? 0.12 : 0);
      if (this.gl) this.gl.depthMask(true);

      if (!this.gl) this.flushFallback2D();

      // Proyectar etiquetas Pin 1 y Pin 8 cuando está pelado
      if (this.onProjectPins) {
        if (s.stripped && s.showPinMarkers) {
          this.onProjectPins([
            { label: 'Pin 1', point: this.project([tipX, 0.24, -0.84]) },
            { label: 'Pin 8', point: this.project([tipX, 0.24, 0.84]) },
            { label: 'Tester Master', point: this.project([-1.35, 0.42, -2.25]) },
            { label: 'Tester Remoto', point: this.project([1.35, 0.42, -2.25]) }
          ]);
        } else {
          this.onProjectPins(null);
        }
      }

      this.frame = requestAnimationFrame(() => this.loop());
    }
  }

  // =========================================================================
  // 7. CONTROLADOR UI COMPLETO: TALLER 3D DE ENSAMBLAJE DE PC
  // =========================================================================
  function mountHardwareLab3D(container, options = {}) {
    disposeAll();
    if (!container) return () => {};

    const gam = window.TIQuest.gamification;
    let activeLevel = options.level || gam?.getPreferredLevel() || 'Novato';
    if (!HW_LEVEL_CONFIG[activeLevel]) activeLevel = 'Novato';
    let mode = options.mode === 'challenge' ? 'challenge' : 'explore'; // 'explore' | 'challenge'
    const linkedModuleId = options.moduleId || window.TIQuest._pendingModulePractice || null;
    const onBack = options.onBack || null;

    let scene = null;
    let timerId = null;
    let timeLeft = HW_LEVEL_CONFIG[activeLevel].time;
    let showVerifyQuestion = false;
    let challengeCompleted = false;

    const cat = window.TIQuest.hardwareCatalog;
    const defaultPreset = cat ? cat.PRESETS[1] : null; // Gaming 1080p equilibrado como punto de partida de modelos

    const createExploreState = (keepConfig = null) => ({
      parts: HARDWARE_PARTS,
      pairsDone: keepConfig?.pairsDone ? new Set(keepConfig.pairsDone) : new Set(), // Armar desde 0 por defecto
      failed: new Set(),
      credited: new Set(),
      correct: 0,
      selected: keepConfig?.selected || 'motherboard',
      category: keepConfig?.category || 'todos',
      brandFilter: 'Todas',
      caseSize: keepConfig?.caseSize || 'atx',
      caseStyle: keepConfig?.caseStyle || 'gaming-rgb',
      selectedModels: keepConfig?.selectedModels ? { ...keepConfig.selectedModels } : (defaultPreset ? { ...defaultPreset.models } : {}),
      explode: false,
      isolate: false,
      labels: true,
      slotLabels: true,
      history: ['Constructor 3D desde 0 listo. Personaliza el gabinete, elige marca/modelo (20+ por pieza) y monta tu PC.'],
      message: 'Modo Constructor desde 0: elige tamaño/estilo del gabinete, selecciona marcas y modelos (Intel, AMD, NVIDIA...) y arma tu equipo.',
      messageKind: 'info'
    });

    const createChallengeState = (lvl) => {
      const cfg = HW_LEVEL_CONFIG[lvl] || HW_LEVEL_CONFIG.Novato;
      return {
        parts: HARDWARE_PARTS.slice(0, cfg.count),
        pairsDone: new Set(),
        failed: new Set(),
        credited: new Set(),
        correct: 0,
        selected: 'motherboard',
        category: 'todos',
        brandFilter: 'Todas',
        caseSize: 'atx',
        caseStyle: 'office-black',
        selectedModels: defaultPreset ? { ...defaultPreset.models } : {},
        explode: false,
        isolate: false,
        labels: true,
        slotLabels: cfg.labels,
        history: [`Desafío ${lvl}: monta las ${cfg.count} piezas respetando el orden técnico.`],
        message: `Desafío ${lvl}: instala las ${cfg.count} piezas antes de que termine el tiempo. Comienza por la Placa base y la Fuente.`,
        messageKind: 'info'
      };
    };

    let state = mode === 'challenge' ? createChallengeState(activeLevel) : createExploreState();

    const clearChallengeTimer = () => {
      if (timerId) {
        clearInterval(timerId);
        timerId = null;
      }
    };

    const cleanupInstance = registerDisposer(() => {
      clearChallengeTimer();
      document.body.classList.remove('hw-expanded');
      if (scene) {
        scene.dispose();
        scene = null;
      }
    });

    const logMsg = (txt, kind = 'info') => {
      state.message = txt;
      state.messageKind = kind;
      state.history.unshift(txt);
      state.history = state.history.slice(0, 6);
    };

    const startTimerIfNeeded = () => {
      clearChallengeTimer();
      if (mode !== 'challenge' || challengeCompleted) return;
      timeLeft = HW_LEVEL_CONFIG[activeLevel].time;
      timerId = setInterval(() => {
        timeLeft--;
        const badge = container.querySelector('#hw-timer-chip');
        if (badge) {
          badge.textContent = `⏱ ${timeLeft}s`;
          badge.classList.toggle('urgent', timeLeft <= 25);
        }
        if (timeLeft <= 0) {
          clearChallengeTimer();
          logMsg('Se agotó el tiempo del desafío. Pulsa Reiniciar desafío para intentarlo de nuevo.', 'error');
          playFeedbackSound(false);
          refreshPanels();
        }
      }, 1000);
    };

    const renderOuterShell = () => {
      const cfg = HW_LEVEL_CONFIG[activeLevel];
      const rec = gam?.getActivityRecord('lab-hardware');
      const isChallenge = mode === 'challenge';
      const isPresets = mode === 'presets';

      container.innerHTML = `
        <div class="lab3d-lobby fade-in">
          <div class="lab3d-hero-bar">
            <div class="lab3d-hero-copy">
              <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                ${onBack ? `<button type="button" class="btn btn-secondary btn-sm" id="hw3d-back-btn">← Volver</button>` : ''}
                <span class="module-badge" style="margin:0;">MOTOR 3D INTERACTIVO · HARDWARE & MARCAS</span>
              </div>
              <h1>Constructor y Taller 3D de PC</h1>
              <p>Arma tu PC desde 0 eligiendo gabinete (Mini-ITX a Full Tower Gaming), comparando 20 modelos por componente (Intel, AMD, NVIDIA, DDR4/DDR5), verificando compatibilidad real o probando los 5 presets.</p>
            </div>
            <div class="lab3d-hero-actions">
              ${rec && rec.passed ? `<span class="level-status-pill status-approved">Mejor marca: ${rec.bestScore} pts</span>` : `<span class="level-status-pill status-available">Hasta +150 pts</span>`}
            </div>
          </div>

          <div class="lab3d-mode-strip">
            <div class="lab3d-mode-tabs" role="tablist" aria-label="Modo del taller 3D">
              <button type="button" class="lab3d-mode-btn ${mode === 'explore' ? 'active' : ''}" data-hw-mode="explore">🛠️ Constructor Libre (Desde 0)</button>
              <button type="button" class="lab3d-mode-btn ${isPresets ? 'active' : ''}" data-hw-mode="presets">🧩 5 Presets de PC</button>
              <button type="button" class="lab3d-mode-btn ${isChallenge ? 'active' : ''}" data-hw-mode="challenge">🏆 Desafío Evaluado (${cfg.count} piezas)</button>
            </div>
            <div class="lab3d-level-pills" aria-label="Nivel de dificultad">
              ${['Novato', 'Intermedio', 'Avanzado', 'Experto'].map((lvl) => `
                <button type="button" class="lab3d-level-btn ${activeLevel === lvl ? 'active' : ''}" data-hw-lvl="${lvl}">${lvl} (${HW_LEVEL_CONFIG[lvl].count})</button>
              `).join('')}
            </div>
          </div>

          ${isPresets && cat ? `
            <div class="hw-presets-view fade-in">
              <div class="hw-presets-header">
                <div>
                  <h2>🧩 5 Configuraciones de PC Ensambladas (Presets)</h2>
                  <p>Explora cómo cambian los componentes, tamaños de gabinete, consumo en Watts y marcas según el propósito real de cada equipo. Carga cualquiera directo en el taller 3D.</p>
                </div>
              </div>
              <div class="hw-presets-grid">
                ${cat.PRESETS.map((pr) => {
                  const cs = cat.getCaseSize(pr.caseSize);
                  const cst = cat.getCaseStyle(pr.caseStyle);
                  const cpuM = cat.getModelById('cpu', pr.models.cpu);
                  const mbM = cat.getModelById('motherboard', pr.models.motherboard);
                  const ramM = cat.getModelById('ram', pr.models.ram);
                  const gpuM = cat.getModelById('gpu', pr.models.gpu);
                  const psuM = cat.getModelById('psu', pr.models.psu);
                  const clrM = cat.getModelById('cooler', pr.models.cooler);
                  const comp = cat.evaluateBuildCompatibility(pr.models, pr.caseSize);
                  return `
                    <article class="hw-preset-card">
                      <div class="hw-preset-top">
                        <span class="hw-preset-icon" aria-hidden="true">${pr.icon}</span>
                        <div>
                          <span class="hw-preset-tag">${escapeHtml(pr.tag)}</span>
                          <h3>${escapeHtml(pr.name)}</h3>
                        </div>
                      </div>
                      <p class="hw-preset-summary">${escapeHtml(pr.summary)}</p>
                      <ul class="hw-preset-specs">
                        <li><strong>Gabinete:</strong> ${escapeHtml(cs.short)} · ${escapeHtml(cst.name)}</li>
                        <li><strong>CPU:</strong> ${escapeHtml(cpuM.brand)} ${escapeHtml(cpuM.name)}</li>
                        <li><strong>Placa:</strong> ${escapeHtml(mbM.brand)} ${escapeHtml(mbM.name)} (${escapeHtml(mbM.socket)})</li>
                        <li><strong>RAM:</strong> ${escapeHtml(ramM.brand)} ${escapeHtml(ramM.name)}</li>
                        <li><strong>GPU:</strong> ${escapeHtml(gpuM.brand)} ${escapeHtml(gpuM.name)}</li>
                        <li><strong>Cooler / PSU:</strong> ${escapeHtml(clrM.name)} · ${escapeHtml(psuM.watts + 'W')}</li>
                      </ul>
                      <div class="hw-preset-footer">
                        <span class="hw-preset-watts">⚡ ~${comp.estWatts}W · ✅ Compatible</span>
                        <button type="button" class="btn btn-encarta-green btn-sm" data-load-preset="${pr.id}">Cargar en 3D →</button>
                      </div>
                    </article>
                  `;
                }).join('')}
              </div>
            </div>
          ` : `
            ${mode === 'explore' && cat ? `
              <div class="hw-customizer-bar">
                <div class="hw-customizer-group">
                  <label for="hw-case-size">📦 Tamaño de Case:</label>
                  <select id="hw-case-size">
                    ${cat.CASE_SIZES.map((sz) => `<option value="${sz.id}" ${state.caseSize === sz.id ? 'selected' : ''}>${escapeHtml(sz.name)}</option>`).join('')}
                  </select>
                </div>
                <div class="hw-customizer-group">
                  <label for="hw-case-style">🎨 Estilo de Case:</label>
                  <select id="hw-case-style">
                    ${cat.CASE_STYLES.map((st) => `<option value="${st.id}" ${state.caseStyle === st.id ? 'selected' : ''}>${escapeHtml(st.name)}</option>`).join('')}
                  </select>
                </div>
                <div id="hw-compat-pill" class="hw-compat-pill"></div>
              </div>
              <div id="hw-compat-alerts" class="hw-compat-alerts"></div>
            ` : ''}

            <div class="hw-workspace" id="taller-hardware-3d">
              <aside class="hw-inventory">
                <div class="hw-panel-title">
                  <span>01 · COMPONENTES</span>
                  <b id="hw-part-count">0 / ${state.parts.length}</b>
                </div>
                <label class="sr-only" for="hw-category">Filtrar por subsistema</label>
                <select id="hw-category" aria-label="Filtrar por subsistema">
                  <option value="todos">Todos los subsistemas</option>
                  ${Object.entries(HW_GROUPS).map(([id, label]) => `<option value="${id}">${label}</option>`).join('')}
                </select>
                <div id="hw-parts-list" class="hw-parts-scroll"></div>
                <p class="hw-inventory-note">
                  ${isChallenge
                    ? 'Elige una pieza y pulsa su conector en la torre 3D (también admite arrastrar o botón accesible).'
                    : 'Elige marca y modelo en el panel derecho (20 opciones por pieza) y móntala desde 0 en la torre 3D.'}
                </p>
              </aside>

              <section class="hw-center">
                <div class="hw-scene-heading">
                  <span id="hw-scene-mode" class="hw-scene-mode-tag">TORRE ABIERTA · VISTA 3D</span>
                  <div class="hw-status-cluster">
                    ${isChallenge ? `<span id="hw-timer-chip" class="hw-timer-badge">⏱ ${timeLeft}s</span>` : ''}
                    <span class="hw-power-state"><i></i> Sin tensión AC</span>
                  </div>
                </div>

                <div class="hw-canvas-wrap">
                  <canvas id="hw-canvas" class="hw-canvas-3d" tabindex="0" aria-label="Torre de PC en 3D interactiva. Arrastra o usa flechas para girar, rueda o más/menos para zoom."></canvas>
                  <div id="hw-markers" class="hw-markers-layer"></div>
                  <span class="hw-scene-brand">TI QUEST<span>3D HARDWARE ENGINE</span></span>
                  <div class="hw-scene-help">↔ Arrastra para orbitar <span>·</span> Rueda para zoom <span>·</span> Clic en pieza 3D</div>
                </div>

                <div class="hw-scene-controls">
                  <button type="button" id="hw-rot-l" title="Girar a la izquierda">↶ Girar</button>
                  <button type="button" id="hw-rot-r" title="Girar a la derecha">↷ Girar</button>
                  <button type="button" id="hw-zoom-out" title="Alejar">− Zoom</button>
                  <button type="button" id="hw-zoom-in" title="Acercar">＋ Zoom</button>
                  <button type="button" id="hw-reset-cam">Centrar</button>
                  <button type="button" id="hw-explode-btn" aria-pressed="false">Vista explotada</button>
                  <button type="button" id="hw-labels-btn" aria-pressed="${String(state.labels)}">Conectores</button>
                  <button type="button" id="hw-expand-btn" class="hw-expand-btn" aria-pressed="false">⛶ Ampliar</button>
                </div>

                <div id="hw-message" class="hw-message" role="status" aria-live="polite"></div>

                <div class="hw-bottom-actions">
                  ${isChallenge ? `
                    <button type="button" id="hw-restart-challenge">↻ Reiniciar desafío</button>
                    <span id="hw-assembled-count">0 / ${state.parts.length} montadas</span>
                    <button type="button" id="hw-check-btn" class="hw-primary" disabled>Validar ensamblaje 3D ✓</button>
                  ` : `
                    <button type="button" id="hw-mount-all">Montar las 20 piezas</button>
                    <button type="button" id="hw-unmount-all">Vaciar gabinete (desde 0)</button>
                    <button type="button" id="hw-open-presets-inline">🧩 Ver 5 Presets</button>
                  `}
                </div>
              </section>

              <aside class="hw-details">
                <div id="hw-part-detail"></div>
                <div class="hw-history">
                  <div class="hw-panel-title"><span>BITÁCORA TÉCNICA</span><b>↺</b></div>
                  <ol id="hw-history-list"></ol>
                </div>
              </aside>
            </div>

            <div id="hw-verify-slot"></div>
          `}
        </div>
      `;

      bindShellEvents();
      if (!isPresets) {
        mount3DCanvas();
        startTimerIfNeeded();
        refreshPanels();
      }
    };

    const mount3DCanvas = () => {
      if (scene) {
        scene.dispose();
        scene = null;
      }
      const canvas = container.querySelector('#hw-canvas');
      if (!canvas) return;
      scene = new HardwareScene3D(
        canvas,
        state,
        (pickedId) => {
          if (mode === 'challenge' && state.selected && !state.pairsDone.has(state.selected)) {
            attemptInstall(state.selected, pickedId);
          } else {
            state.selected = pickedId;
            state.isolate = false;
            refreshPanels();
          }
        },
        (markers) => {
          const layer = container.querySelector('#hw-markers');
          if (!layer) return;
          if (!markers) {
            layer.hidden = true;
            return;
          }
          layer.hidden = false;
          for (const { id, point } of markers) {
            const el = layer.querySelector(`[data-hw-slot="${id}"]`);
            if (!el || !point) continue;
            const delta = HW_MARKER_OFFSETS[id] || [0, 0];
            const x = Math.max(36, Math.min(layer.clientWidth - 36, point.x + delta[0]));
            const y = Math.max(28, Math.min(layer.clientHeight - 30, point.y + delta[1]));
            el.style.left = `${x}px`;
            el.style.top = `${y}px`;
          }
        }
      );
    };

    const attemptInstall = (partId, slotId) => {
      if (mode === 'challenge' && timeLeft <= 0) return;
      const p = state.parts.find((x) => x.id === partId);
      if (!p) {
        logMsg('Selecciona primero una pieza del inventario izquierdo.', 'warning');
        refreshPanels();
        return;
      }
      if (state.pairsDone.has(partId)) {
        logMsg(`${p.name} ya se encuentra instalada en el equipo.`, 'info');
        refreshPanels();
        return;
      }
      if (partId !== slotId) {
        state.failed.add(partId);
        logMsg(`Conector incorrecto para ${p.name}. Pista: ${p.hint}`, 'error');
        playFeedbackSound(false);
        refreshPanels();
        return;
      }
      const missing = hardwareMissingDeps(state, partId);
      if (missing.length > 0) {
        logMsg(`Dependencia previa requerida: instala primero ${missing.map((k) => hardwarePart(k).name).join(', ')}.`, 'warning');
        playFeedbackSound(false);
        refreshPanels();
        return;
      }

      state.pairsDone.add(partId);
      state.isolate = false;
      if (!state.credited.has(partId)) {
        state.credited.add(partId);
        if (!state.failed.has(partId)) state.correct++;
      }
      logMsg(`✓ ${p.name} instalada correctamente en ${p.slot}.`, 'success');
      playFeedbackSound(true);

      // Seleccionar automáticamente la siguiente pieza disponible en modo desafío
      if (mode === 'challenge') {
        const nextAvailable = state.parts.find((item) => !state.pairsDone.has(item.id) && hardwareMissingDeps(state, item.id).length === 0)
          || state.parts.find((item) => !state.pairsDone.has(item.id));
        if (nextAvailable) state.selected = nextAvailable.id;
      }
      refreshPanels();
    };

    const attemptRemove = (id, cascade = false) => {
      if (!state.pairsDone.has(id)) return;
      const blockers = hardwareRemovalBlockers(state, id);
      if (blockers.length > 0 && !cascade) {
        logMsg(`No puedes retirar ${hardwarePart(id).name} todavía. Desconecta antes: ${blockers.map((k) => hardwarePart(k).name).join(', ')}.`, 'warning');
        refreshPanels();
        return;
      }
      const removed = cascade ? hardwareRemovalOrder(state, id) : [id];
      removed.forEach((k) => state.pairsDone.delete(k));
      if (mode === 'explore') {
        state.isolate = true;
        scene?.resetView();
      }
      logMsg(`Retirado: ${removed.map((k) => hardwarePart(k).name).join(', ')}.`, 'info');
      refreshPanels();
    };

    const refreshPanels = () => {
      const isChallenge = mode === 'challenge';
      const filtered = state.parts.filter((p) => state.category === 'todos' || p.group === state.category);
      const listEl = container.querySelector('#hw-parts-list');
      if (listEl) {
        listEl.innerHTML = filtered.map((p) => {
          const mounted = state.pairsDone.has(p.id);
          const sel = state.selected === p.id;
          const mObj = (cat && state.selectedModels && state.selectedModels[p.id]) ? cat.getModelById(p.id, state.selectedModels[p.id]) : null;
          return `
            <button type="button" class="hw-component ${sel ? 'selected' : ''} ${mounted ? 'installed' : 'available'}" data-hw-part="${p.id}" draggable="${!mounted}">
              ${hardwareIconSVG(p.id, !isChallenge ? mObj : null)}
              <span>
                <b>${escapeHtml(p.name)}</b>
                <small>${mounted ? '✓ Montado' : '＋ Por montar'}${(!isChallenge && mObj) ? ` · ${escapeHtml(mObj.brand)}` : ''}</small>
              </span>
            </button>
          `;
        }).join('');

        listEl.querySelectorAll('[data-hw-part]').forEach((btn) => {
          btn.onclick = () => {
            const id = btn.getAttribute('data-hw-part');
            if (state.selected !== id) state.brandFilter = 'Todas';
            state.selected = id;
            if (!isChallenge && !state.pairsDone.has(id)) state.isolate = true;
            else state.isolate = false;
            refreshPanels();
          };
          btn.ondragstart = (e) => {
            const id = btn.getAttribute('data-hw-part');
            state.selected = id;
            state.isolate = false;
            e.dataTransfer.setData('text/plain', id);
          };
        });
      }

      // Actualizar compatibilidad en vivo en Constructor Libre
      if (mode === 'explore' && cat) {
        const comp = cat.evaluateBuildCompatibility(state.selectedModels || {}, state.caseSize || 'atx');
        const pill = container.querySelector('#hw-compat-pill');
        if (pill) {
          pill.className = `hw-compat-pill is-${comp.status}`;
          pill.innerHTML = `${comp.status === 'compatible' ? '✅' : comp.status === 'warning' ? '⚠️' : '❌'} ${escapeHtml(comp.summary)}`;
        }
        const alertsEl = container.querySelector('#hw-compat-alerts');
        if (alertsEl) {
          if (comp.issues.length === 0) {
            alertsEl.innerHTML = '';
            alertsEl.style.display = 'none';
          } else {
            alertsEl.style.display = 'flex';
            alertsEl.innerHTML = comp.issues.map((iss) => `
              <div class="hw-compat-issue is-${iss.level}">
                <strong>${iss.level === 'error' ? '❌ Incompatibilidad:' : '⚠️ Advertencia:'}</strong> ${escapeHtml(iss.msg)}
              </div>
            `).join('');
          }
        }
      }

      const countEl = container.querySelector('#hw-part-count');
      if (countEl) countEl.textContent = `${state.pairsDone.size} / ${state.parts.length}`;

      const msgEl = container.querySelector('#hw-message');
      if (msgEl) {
        msgEl.textContent = state.message;
        msgEl.className = `hw-message ${state.messageKind || ''}`;
      }

      const histEl = container.querySelector('#hw-history-list');
      if (histEl) {
        histEl.innerHTML = state.history.map((h) => `<li>${escapeHtml(h)}</li>`).join('');
      }

      const modeTag = container.querySelector('#hw-scene-mode');
      if (modeTag) {
        modeTag.textContent = state.isolate
          ? 'PIEZA AISLADA EN 3D · GIRA PARA INSPECCIONAR'
          : state.explode
            ? 'VISTA EXPLOTADA 3D · SUBSISTEMAS SEPARADOS'
            : 'TORRE ABIERTA · VISTA INTERACTIVA 3D';
      }

      container.querySelector('#hw-explode-btn')?.setAttribute('aria-pressed', String(state.explode));
      container.querySelector('#hw-labels-btn')?.setAttribute('aria-pressed', String(state.labels));

      // Inspector derecho (con Selector de 20 Modelos + Diferencias de Marca)
      const detailEl = container.querySelector('#hw-part-detail');
      const p = state.parts.find((item) => item.id === state.selected) || state.parts[0];
      if (detailEl && p) {
        const mounted = state.pairsDone.has(p.id);
        const missing = hardwareMissingDeps(state, p.id);
        const blockers = hardwareRemovalBlockers(state, p.id);
        const catalogList = (cat && !isChallenge) ? (cat.MODELS[p.id] || null) : null;
        const activeModel = catalogList ? cat.getModelById(p.id, state.selectedModels[p.id]) : null;
        const brands = catalogList ? ['Todas', ...Array.from(new Set(catalogList.map((m) => m.brand)))] : [];
        const filteredModels = catalogList
          ? catalogList.filter((m) => state.brandFilter === 'Todas' || m.brand === state.brandFilter)
          : [];
        const brandGuide = (cat && !isChallenge) ? cat.BRAND_GUIDES[p.id] : null;

        detailEl.innerHTML = `
          <div class="hw-detail-card">
            <div class="hw-detail-art">
              ${hardwareIconSVG(p.id, activeModel)}
              <span class="${mounted ? 'mounted' : 'removed'}">${mounted ? 'EN LA TORRE' : 'POR MONTAR'}</span>
            </div>
            <span class="hw-detail-group">${escapeHtml(HW_GROUPS[p.group])}</span>
            <h3>${escapeHtml(p.name)}</h3>
            <p>${escapeHtml(p.description)}</p>

            ${catalogList && activeModel ? `
              <div class="hw-model-picker-box">
                <div class="hw-model-picker-head">
                  <span>MARCA Y MODELO (${catalogList.length} OPCIONES)</span>
                  <b class="hw-brand-chip">${escapeHtml(activeModel.brand)}</b>
                </div>
                <div class="hw-brand-filters">
                  ${brands.map((br) => `
                    <button type="button" class="hw-brand-filter-btn ${state.brandFilter === br ? 'active' : ''}" data-hw-brand="${escapeHtml(br)}">${escapeHtml(br)}</button>
                  `).join('')}
                </div>
                <select id="hw-model-select" aria-label="Elegir modelo de ${escapeHtml(p.name)}">
                  ${filteredModels.map((mod) => `
                    <option value="${escapeHtml(mod.id)}" ${activeModel.id === mod.id ? 'selected' : ''}>
                      ${escapeHtml(mod.brand)} ${escapeHtml(mod.name)} (${escapeHtml(mod.gen)})
                    </option>
                  `).join('')}
                </select>
                <div class="hw-model-specs">
                  <div><strong>Especificaciones:</strong> ${escapeHtml(activeModel.specs)}</div>
                  ${activeModel.notes ? `<div style="margin-top:4px; color:#A8D5CA;">${escapeHtml(activeModel.notes)}</div>` : ''}
                </div>
              </div>
            ` : ''}

            ${brandGuide ? `
              <details class="hw-brand-guide-box">
                <summary>⚖️ ${escapeHtml(brandGuide.title)}</summary>
                <div class="hw-brand-guide-body">
                  ${brandGuide.items.map((it) => `
                    <div class="hw-guide-item">
                      <strong>${escapeHtml(it.brand)}:</strong>
                      <span>${escapeHtml(it.summary)}</span>
                    </div>
                  `).join('')}
                </div>
              </details>
            ` : ''}

            <div class="hw-connection-note">
              <span>CONECTOR DESTINO</span>
              <b>${escapeHtml(p.slot)}</b>
              <p>${escapeHtml(p.connection)}</p>
            </div>
            ${missing.length ? `
              <div class="hw-prerequisites">
                <b>Requisito previo</b>
                <p>Instala primero: ${missing.map((k) => escapeHtml(hardwarePart(k).name)).join(', ')}.</p>
              </div>
            ` : ''}
            <div class="hw-piece-actions">
              <button type="button" id="hw-isolate-piece">${state.isolate ? '↩ Volver a la torre completa' : '◎ Aislar pieza en 3D'}</button>
              ${!isChallenge ? `
                <button type="button" id="hw-toggle-mount" class="${mounted ? 'hw-remove' : 'hw-mount'}">
                  ${mounted ? 'Desconectar / Retirar pieza' : 'Montar en su ranura 3D'}
                </button>
              ` : (!mounted ? `
                <select id="hw-accessible-slot" aria-label="Seleccionar ranura destino accesible" style="background:#122633; color:#E2F1F7; border:1.5px solid #3A6070; border-radius:8px; padding:8px; font-size:12px;">
                  <option value="">Elegir conector destino (accesible por teclado)...</option>
                  ${state.parts.filter((sp) => !state.pairsDone.has(sp.id)).map((sp) => `
                    <option value="${sp.id}">${escapeHtml(sp.slot)}</option>
                  `).join('')}
                </select>
                <button type="button" id="hw-install-accessible" class="hw-mount">Instalar en conector elegido →</button>
              ` : '')}
            </div>
            ${mounted && blockers.length ? `
              <div class="hw-blockers">
                <span>Para desmontarla libera antes:</span>
                ${blockers.map((bid) => `<button type="button" data-focus-blocker="${bid}">→ ${escapeHtml(hardwarePart(bid).name)}</button>`).join('')}
                ${!isChallenge ? `<button type="button" id="hw-cascade-remove" style="color:#FDE68A; margin-top:4px;">Retirar en cascada (${hardwareRemovalOrder(state, p.id).length} piezas)</button>` : ''}
              </div>
            ` : ''}
          </div>
        `;

        detailEl.querySelectorAll('[data-hw-brand]').forEach((b) => {
          b.onclick = () => {
            state.brandFilter = b.getAttribute('data-hw-brand');
            const firstMatch = catalogList.find((m) => state.brandFilter === 'Todas' || m.brand === state.brandFilter);
            if (firstMatch && state.brandFilter !== 'Todas' && activeModel.brand !== state.brandFilter) {
              state.selectedModels[p.id] = firstMatch.id;
              scene?.rebuildPart(p.id, firstMatch);
            }
            window.TIQuest.audio?.playEffect?.('select');
            refreshPanels();
          };
        });

        const modelSel = detailEl.querySelector('#hw-model-select');
        if (modelSel && cat) {
          modelSel.onchange = () => {
            const chosen = cat.getModelById(p.id, modelSel.value);
            if (!chosen) return;
            state.selectedModels[p.id] = chosen.id;
            scene?.rebuildPart(p.id, chosen);
            window.TIQuest.audio?.playEffect?.('select');
            logMsg(`Modelo seleccionado para ${p.name}: ${chosen.brand} ${chosen.name} (${chosen.specs}).`, 'info');
            refreshPanels();
          };
        }

        detailEl.querySelector('#hw-isolate-piece')?.addEventListener('click', () => {
          state.isolate = !state.isolate;
          scene?.resetView();
          refreshPanels();
        });
        detailEl.querySelector('#hw-toggle-mount')?.addEventListener('click', () => {
          if (mounted) attemptRemove(p.id, false);
          else attemptInstall(p.id, p.id);
        });
        detailEl.querySelector('#hw-install-accessible')?.addEventListener('click', () => {
          const selVal = detailEl.querySelector('#hw-accessible-slot')?.value;
          if (!selVal) {
            logMsg('Elige un conector destino de la lista desplegable o haz clic en un marcador 3D.', 'warning');
            refreshPanels();
            return;
          }
          attemptInstall(p.id, selVal);
        });
        detailEl.querySelectorAll('[data-focus-blocker]').forEach((b) => {
          b.onclick = () => {
            state.selected = b.getAttribute('data-focus-blocker');
            state.brandFilter = 'Todas';
            state.isolate = false;
            refreshPanels();
          };
        });
        detailEl.querySelector('#hw-cascade-remove')?.addEventListener('click', () => attemptRemove(p.id, true));
      }

      // Marcadores proyectados 3D
      const selectedObj = hardwarePart(state.selected);
      const markerParts = state.parts.filter((item) => {
        if (!state.labels || state.isolate) return false;
        if (state.pairsDone.has(item.id) && isChallenge) return false;
        if (!isChallenge && state.pairsDone.has(item.id)) return false;
        if (selectedObj && isChallenge) return item.group === selectedObj.group || hardwareMissingDeps(state, item.id).length === 0;
        if (selectedObj) return item.group === selectedObj.group;
        return true;
      });

      const markersLayer = container.querySelector('#hw-markers');
      if (markersLayer) {
        markersLayer.innerHTML = markerParts.map((mp) => {
          const notReady = hardwareMissingDeps(state, mp.id).length > 0;
          const idxNum = String(HARDWARE_PARTS.findIndex((x) => x.id === mp.id) + 1).padStart(2, '0');
          return `
            <button type="button" class="hw-slot-marker ${notReady ? 'not-ready' : ''}" data-hw-slot="${mp.id}" aria-label="Conector ${escapeHtml(mp.slot)}">
              <span>${idxNum}</span>
              ${(!isChallenge || state.slotLabels) ? `<b>${escapeHtml(mp.slot)}</b>` : ''}
            </button>
          `;
        }).join('');

        markersLayer.querySelectorAll('[data-hw-slot]').forEach((btn) => {
          const sid = btn.getAttribute('data-hw-slot');
          btn.onclick = () => {
            if (isChallenge) attemptInstall(state.selected, sid);
            else if (!state.pairsDone.has(sid)) attemptInstall(state.selected || sid, sid);
            else {
              state.selected = sid;
              state.isolate = false;
              refreshPanels();
            }
          };
          btn.ondragover = (e) => e.preventDefault();
          btn.ondrop = (e) => {
            e.preventDefault();
            const dragged = e.dataTransfer.getData('text/plain');
            attemptInstall(dragged || state.selected, sid);
          };
        });
      }

      if (scene) {
        scene.ghostIds = markerParts.map((mp) => mp.id);
      }

      if (isChallenge) {
        const allDone = state.parts.every((item) => state.pairsDone.has(item.id));
        const assEl = container.querySelector('#hw-assembled-count');
        if (assEl) assEl.textContent = `${state.pairsDone.size} / ${state.parts.length} montadas`;
        const chkBtn = container.querySelector('#hw-check-btn');
        if (chkBtn) chkBtn.disabled = !allDone || challengeCompleted;
      }

      renderVerificationBanner();
    };

    const renderVerificationBanner = () => {
      const slot = container.querySelector('#hw-verify-slot');
      if (!slot) return;
      if (!showVerifyQuestion) {
        slot.innerHTML = '';
        return;
      }
      slot.innerHTML = `
        <div class="lab3d-verify-banner fade-in">
          <strong style="font-size:15px; display:block; margin-bottom:6px;">✓ Montaje 3D completado · Verificación diagnóstica final:</strong>
          <p style="font-size:13.5px; margin-bottom:10px;">
            Si al encender un equipo recién ensamblado los ventiladores giran pero no hay vídeo y la placa marca error de DRAM/alimentación CPU, ¿qué conexión o asiento debes revisar primero?
          </p>
          <div style="display:flex; flex-direction:column; gap:8px;">
            <button type="button" class="btn btn-secondary" style="justify-content:flex-start; text-align:left;" data-hw-q="wrong1">Formatear el disco duro SATA desde otro computador.</button>
            <button type="button" class="btn btn-secondary" style="justify-content:flex-start; text-align:left;" data-hw-q="ok">Comprobar el conector EPS de 8 pines de la CPU y el encaje firme de los módulos RAM en las ranuras DIMM.</button>
            <button type="button" class="btn btn-secondary" style="justify-content:flex-start; text-align:left;" data-hw-q="wrong2">Retirar la pila CMOS para aumentar la potencia de la fuente.</button>
          </div>
          <div id="hw-verify-feedback" style="margin-top:10px; font-size:13px; font-weight:800;"></div>
        </div>
      `;

      slot.querySelectorAll('[data-hw-q]').forEach((btn) => {
        btn.onclick = () => {
          const ans = btn.getAttribute('data-hw-q');
          const fb = slot.querySelector('#hw-verify-feedback');
          if (ans === 'ok') {
            challengeCompleted = true;
            clearChallengeTimer();
            const cleanRatio = state.parts.length > 0 ? state.correct / state.parts.length : 1;
            const finalScore = Math.max(85, Math.round(70 + cleanRatio * 30));
            const res = gam?.recordActivityResult({
              id: 'lab-hardware',
              type: 'lab',
              score: finalScore,
              maxScore: 100,
              xpCap: 150,
              passed: true,
              isPractice: false,
              title: `Ensamblaje 3D PC (${activeLevel})`
            });
            if (linkedModuleId && gam) {
              gam.markModulePracticePassed(linkedModuleId, finalScore);
              window.TIQuest._pendingModulePractice = null;
            }
            playFeedbackSound(true);
            if (fb) {
              fb.style.color = '#15803d';
              fb.innerHTML = `¡Excelente diagnóstico! Puntuación registrada: <strong>${finalScore}/100</strong> ${res && res.xpAwarded ? `(<strong>+${res.xpAwarded} pts</strong>)` : '(mejor marca actualizada sin duplicar XP)'}.`;
            }
          } else {
            playFeedbackSound(false);
            if (fb) {
              fb.style.color = '#b91c1c';
              fb.textContent = 'No corresponde: sin inicialización de CPU (EPS 12V) ni memoria RAM bien asentada, el equipo no supera el POST.';
            }
          }
        };
      });
    };

    const bindShellEvents = () => {
      container.querySelector('#hw3d-back-btn')?.addEventListener('click', () => {
        cleanupInstance();
        onBack?.();
      });

      container.querySelectorAll('[data-hw-mode]').forEach((btn) => {
        btn.onclick = () => {
          const nextMode = btn.getAttribute('data-hw-mode');
          mode = nextMode;
          showVerifyQuestion = false;
          challengeCompleted = false;
          if (mode === 'challenge') {
            state = createChallengeState(activeLevel);
          } else if (mode === 'explore') {
            state = createExploreState({
              pairsDone: state.pairsDone,
              caseSize: state.caseSize,
              caseStyle: state.caseStyle,
              selectedModels: state.selectedModels,
              selected: state.selected,
              category: state.category
            });
          }
          renderOuterShell();
        };
      });

      container.querySelectorAll('[data-load-preset]').forEach((btn) => {
        btn.onclick = () => {
          if (!cat) return;
          const presetId = btn.getAttribute('data-load-preset');
          const pr = cat.PRESETS.find((item) => item.id === presetId);
          if (!pr) return;
          mode = 'explore';
          state = createExploreState({
            pairsDone: new Set(HARDWARE_PARTS.map((p) => p.id)),
            caseSize: pr.caseSize,
            caseStyle: pr.caseStyle,
            selectedModels: { ...pr.models },
            selected: 'cpu'
          });
          logMsg(`Preset cargado: ${pr.icon} ${pr.name}. Gira la torre, usa Vista explotada o cambia componentes.`, 'success');
          window.TIQuest.audio?.playEffect?.('correct');
          renderOuterShell();
        };
      });

      container.querySelector('#hw-open-presets-inline')?.addEventListener('click', () => {
        mode = 'presets';
        renderOuterShell();
      });

      const caseSizeSel = container.querySelector('#hw-case-size');
      if (caseSizeSel) {
        caseSizeSel.onchange = () => {
          state.caseSize = caseSizeSel.value;
          scene?.rebuildCase(state.caseSize, state.caseStyle);
          window.TIQuest.audio?.playEffect?.('select');
          logMsg(`Tamaño de gabinete cambiado a ${cat?.getCaseSize(state.caseSize)?.name || state.caseSize}.`, 'info');
          refreshPanels();
        };
      }

      const caseStyleSel = container.querySelector('#hw-case-style');
      if (caseStyleSel) {
        caseStyleSel.onchange = () => {
          state.caseStyle = caseStyleSel.value;
          scene?.rebuildCase(state.caseSize, state.caseStyle);
          window.TIQuest.audio?.playEffect?.('select');
          logMsg(`Estilo de gabinete aplicado: ${cat?.getCaseStyle(state.caseStyle)?.name || state.caseStyle}.`, 'info');
          refreshPanels();
        };
      }

      container.querySelectorAll('[data-hw-lvl]').forEach((btn) => {
        btn.onclick = () => {
          activeLevel = btn.getAttribute('data-hw-lvl');
          gam?.setPreferredLevel(activeLevel);
          showVerifyQuestion = false;
          challengeCompleted = false;
          mode = 'challenge';
          state = createChallengeState(activeLevel);
          renderOuterShell();
        };
      });

      const catSel = container.querySelector('#hw-category');
      if (catSel) {
        catSel.value = state.category;
        catSel.onchange = (e) => {
          state.category = e.target.value;
          refreshPanels();
        };
      }

      container.querySelector('#hw-rot-l')?.addEventListener('click', () => { if (scene) scene.yaw += 0.32; });
      container.querySelector('#hw-rot-r')?.addEventListener('click', () => { if (scene) scene.yaw -= 0.32; });
      container.querySelector('#hw-zoom-in')?.addEventListener('click', () => { if (scene) scene.zoom = Math.min(1.85, scene.zoom + 0.14); });
      container.querySelector('#hw-zoom-out')?.addEventListener('click', () => { if (scene) scene.zoom = Math.max(0.65, scene.zoom - 0.14); });
      container.querySelector('#hw-reset-cam')?.addEventListener('click', () => {
        scene?.resetView();
        state.isolate = false;
        refreshPanels();
      });
      container.querySelector('#hw-explode-btn')?.addEventListener('click', () => {
        state.explode = !state.explode;
        state.isolate = false;
        refreshPanels();
      });
      container.querySelector('#hw-labels-btn')?.addEventListener('click', () => {
        state.labels = !state.labels;
        refreshPanels();
      });
      container.querySelector('#hw-expand-btn')?.addEventListener('click', (e) => {
        const ws = container.querySelector('#taller-hardware-3d');
        if (!ws) return;
        const expanded = ws.classList.toggle('is-expanded');
        document.body.classList.toggle('hw-expanded', expanded);
        e.currentTarget.setAttribute('aria-pressed', String(expanded));
        e.currentTarget.textContent = expanded ? '↙ Reducir' : '⛶ Ampliar';
        setTimeout(() => scene?.resize(), 40);
      });

      container.querySelector('#hw-mount-all')?.addEventListener('click', () => {
        state.pairsDone = new Set(state.parts.map((p) => p.id));
        state.isolate = false;
        logMsg('Las 20 piezas y conexiones se han montado en la torre 3D.', 'success');
        refreshPanels();
      });
      container.querySelector('#hw-unmount-all')?.addEventListener('click', () => {
        state.pairsDone.clear();
        state.isolate = false;
        logMsg('Gabinete vacío. Elige cualquier pieza para verla aislada o ensamblar desde cero.', 'info');
        refreshPanels();
      });
      container.querySelector('#hw-restart-challenge')?.addEventListener('click', () => {
        showVerifyQuestion = false;
        challengeCompleted = false;
        state = createChallengeState(activeLevel);
        renderOuterShell();
      });
      container.querySelector('#hw-check-btn')?.addEventListener('click', () => {
        if (state.parts.every((p) => state.pairsDone.has(p.id))) {
          showVerifyQuestion = true;
          logMsg('¡Todas las piezas encajaron en orden válido! Responde la pregunta diagnóstica inferior para registrar tu marca.', 'success');
          refreshPanels();
          container.querySelector('#hw-verify-slot')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      });
    };

    renderOuterShell();
    return cleanupInstance;
  }

  // =========================================================================
  // 8. CONTROLADOR UI COMPLETO: TALLER 3D DE PONCHADO RJ45 Y TESTER 8 PINES
  // =========================================================================
  function mountRJ45Lab3D(container, options = {}) {
    disposeAll();
    if (!container) return () => {};

    const gam = window.TIQuest.gamification;
    let activeLevel = options.level || gam?.getPreferredLevel() || 'Novato';
    const linkedModuleId = options.moduleId || window.TIQuest._pendingModulePractice || null;
    const onBack = options.onBack || null;

    let scene = null;
    let scanTimer = null;

    const createInitialRJ45State = (lvl) => {
      const targetType = lvl === 'Experto' || lvl === 'Avanzado' ? 'crossover' : 'T568B';
      return {
        targetType, // 'T568B' | 'T568A' | 'crossover'
        farEndNorm: targetType === 'T568A' ? 'T568A' : 'T568B', // En cruce, extremo remoto es T568B y local debe armarse T568A
        order: ['N', 'BN', 'A', 'BV', 'V', 'BA', 'M', 'BM'],
        selectedPin: null,
        stripped: false,
        trimmed: false,
        trimMm: 13,
        damagedCut: false,
        inserted: false,
        crimped: false,
        testedOk: false,
        closeUp: false,
        showPinMarkers: true,
        cutPulse: 0,
        crimpPulse: 0,
        testerLeds: { master: Array(8).fill('off'), remote: Array(8).fill('off') },
        history: ['Cable UTP Cat6 listo en mesa 3D. Paso 1: pela la cubierta exterior.'],
        message: 'Paso 1: Pela la cubierta UTP exterior para descubrir los 4 pares trenzados en 3D.',
        messageKind: 'info'
      };
    };

    let state = createInitialRJ45State(activeLevel);

    const stopScanTimer = () => {
      if (scanTimer) {
        clearInterval(scanTimer);
        scanTimer = null;
      }
    };

    const cleanupInstance = registerDisposer(() => {
      stopScanTimer();
      document.body.classList.remove('hw-expanded');
      if (scene) {
        scene.dispose();
        scene = null;
      }
    });

    const logMsg = (txt, kind = 'info') => {
      state.message = txt;
      state.messageKind = kind;
      state.history.unshift(txt);
      state.history = state.history.slice(0, 6);
    };

    const expectedLocalNorm = () => {
      if (state.targetType === 'T568B') return T568B;
      if (state.targetType === 'T568A') return T568A;
      // En crossover, si el extremo remoto fijo es T568B, el extremo local debe poncharse T568A
      return state.farEndNorm === 'T568B' ? T568A : T568B;
    };

    const swapPins = (i, j) => {
      if (!state.stripped || state.inserted) return;
      const tmp = state.order[i];
      state.order[i] = state.order[j];
      state.order[j] = tmp;
      state.selectedPin = null;
      state.crimped = false;
      state.testedOk = false;
      logMsg(`Hilos intercambiados en 3D: Pin ${i + 1} (${state.order[i]}) ↔ Pin ${j + 1} (${state.order[j]}).`, 'info');
      refreshUI();
    };

    const handlePinClick = (idx) => {
      if (!state.stripped) {
        logMsg('Primero pela la cubierta exterior UTP (Paso 1).', 'warning');
        refreshUI();
        return;
      }
      if (state.inserted) {
        logMsg('Los hilos ya están dentro del conector RJ45. Si necesitas reordenar, jala un tramo nuevo.', 'warning');
        refreshUI();
        return;
      }
      if (state.selectedPin === null) {
        state.selectedPin = idx;
        logMsg(`Pin ${idx + 1} (${RJ45_WIRES[state.order[idx]].name}) seleccionado. Haz clic en otro hilo en 3D o abajo para intercambiarlos.`, 'info');
      } else if (state.selectedPin === idx) {
        state.selectedPin = null;
      } else {
        swapPins(state.selectedPin, idx);
        return;
      }
      refreshUI();
    };

    const runTester3DAnimation = () => {
      if (!state.crimped) {
        logMsg('Debes ponchar el conector RJ45 antes de ejecutar el tester de continuidad.', 'warning');
        refreshUI();
        return;
      }
      stopScanTimer();

      if (state.damagedCut) {
        state.testerLeds = { master: Array(8).fill('fail'), remote: Array(8).fill('off') };
        playFeedbackSound(false);
        logMsg(`Fallo físico (Circuito abierto): cortaste a ${state.trimMm} mm (<10 mm) y los hilos no alcanzaron los contactos dorados. Pulsa "Jalar tramo nuevo".`, 'error');
        refreshUI();
        return;
      }

      const targetArr = expectedLocalNorm();
      const remoteArr = state.farEndNorm === 'T568B' ? T568B : T568A;
      let step = 0;

      logMsg('Escaneando continuidad pin por pin en el Tester 3D (Master → Remoto)...', 'info');
      refreshUI();

      scanTimer = setInterval(() => {
        if (step >= 8) {
          stopScanTimer();
          const exactMatch = state.order.every((code, idx) => code === targetArr[idx]);
          const mechPenalty = state.trimMm > 15 ? 10 : 0;

          if (exactMatch) {
            state.testedOk = true;
            state.testerLeds = { master: Array(8).fill('on'), remote: Array(8).fill('on') };
            const score = Math.max(85, 100 - mechPenalty);
            const res = gam?.recordActivityResult({
              id: 'lab-rj45',
              type: 'lab',
              score,
              maxScore: 100,
              xpCap: 150,
              passed: true,
              isPractice: false,
              title: `Taller 3D RJ45 (${state.targetType})`
            });
            if (linkedModuleId && gam) {
              gam.markModulePracticePassed(linkedModuleId, score);
              window.TIQuest._pendingModulePractice = null;
            }
            playFeedbackSound(true);
            logMsg(
              `✓ ¡Continuidad 8/8 aprobada (${state.targetType === 'crossover' ? 'Cable Cruzado 1↔3 y 2↔6' : 'Cable Directo ' + state.targetType})! Marca: ${score}/100 ${mechPenalty ? '(aviso: chaqueta >15 mm fuera de prensaestopas)' : '(prensaestopas perfecto)'}${res && res.xpAwarded ? ` · +${res.xpAwarded} pts` : ''}.`,
              'success'
            );
          } else {
            const masterRes = [];
            const remoteRes = [];
            for (let i = 0; i < 8; i++) {
              const okPin = state.order[i] === targetArr[i];
              masterRes.push(okPin ? 'on' : 'fail');
              remoteRes.push(okPin ? 'on' : 'fail');
            }
            state.testerLeds = { master: masterRes, remote: remoteRes };
            playFeedbackSound(false);
            const wrongPins = state.order
              .map((c, idx) => (c !== targetArr[idx] ? `Pin ${idx + 1}` : null))
              .filter(Boolean)
              .join(', ');
            logMsg(`Mapa de hilos incorrecto en ${wrongPins}. Revisa la norma solicitada y jala un tramo nuevo para corregir.`, 'error');
          }
          refreshUI();
          return;
        }

        const mLeds = Array(8).fill('off');
        const rLeds = Array(8).fill('off');
        const wireCode = state.order[step];
        const okThisPin = wireCode === targetArr[step];
        const remoteIdx = remoteArr.indexOf(wireCode);

        mLeds[step] = okThisPin ? 'on' : 'fail';
        if (remoteIdx >= 0) rLeds[remoteIdx] = okThisPin ? 'on' : 'fail';
        state.testerLeds = { master: mLeds, remote: rLeds };
        refreshUI(true);
        step++;
      }, 210);
    };

    const renderShell = () => {
      const rec = gam?.getActivityRecord('lab-rj45');
      const guided = activeLevel === 'Novato' || activeLevel === 'Intermedio';

      container.innerHTML = `
        <div class="lab3d-lobby fade-in">
          <div class="lab3d-hero-bar">
            <div class="lab3d-hero-copy">
              <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                ${onBack ? `<button type="button" class="btn btn-secondary btn-sm" id="rj3d-back-btn">← Volver</button>` : ''}
                <span class="module-badge" style="margin:0;">MOTOR 3D INTERACTIVO · REDES UTP</span>
              </div>
              <h1>Taller 3D de Ponchado RJ45 · T568A / T568B</h1>
              <p>Pela la chaqueta UTP en 3D, peina e intercambia los 8 hilos con clic directo en el modelo, calibra el corte en milímetros, poncha el conector translúcido y valida con el Tester 3D.</p>
            </div>
            <div class="lab3d-hero-actions">
              ${rec && rec.passed ? `<span class="level-status-pill status-approved">Mejor marca: ${rec.bestScore} pts</span>` : `<span class="level-status-pill status-available">Hasta +150 pts</span>`}
            </div>
          </div>

          <div class="lab3d-mode-strip">
            <div class="lab3d-mode-tabs" role="tablist" aria-label="Tipo de cable objetivo">
              <button type="button" class="lab3d-mode-btn ${state.targetType === 'T568B' ? 'active' : ''}" data-rj-target="T568B">Directo T568B (B ↔ B)</button>
              <button type="button" class="lab3d-mode-btn ${state.targetType === 'T568A' ? 'active' : ''}" data-rj-target="T568A">Directo T568A (A ↔ A)</button>
              <button type="button" class="lab3d-mode-btn ${state.targetType === 'crossover' ? 'active' : ''}" data-rj-target="crossover">Cruzado (T568A ↔ T568B)</button>
            </div>
            <div class="lab3d-level-pills">
              ${['Novato', 'Intermedio', 'Avanzado', 'Experto'].map((lvl) => `
                <button type="button" class="lab3d-level-btn ${activeLevel === lvl ? 'active' : ''}" data-rj-lvl="${lvl}">${lvl}</button>
              `).join('')}
            </div>
          </div>

          <div class="hw-workspace" id="taller-rj45-3d">
            <!-- Columna Izquierda: Estación de Herramientas paso a paso -->
            <aside class="hw-inventory">
              <div class="hw-panel-title">
                <span>ESTACIÓN DE PONCHADO</span>
                <b id="rj-step-counter">5 pasos</b>
              </div>

              <button type="button" class="rj45-step-btn" id="btn-rj-strip">
                <span>1. Pelar cubierta UTP</span>
                <span id="ico-rj-strip">○</span>
              </button>

              <div class="rj45-trim-box">
                <label for="rj-trim-slider">
                  <span>2. Corte parejo:</span>
                  <strong id="rj-trim-val">${state.trimMm} mm</strong>
                </label>
                <input type="range" id="rj-trim-slider" min="6" max="18" step="1" value="${state.trimMm}">
                <small style="display:block; font-size:10.5px; color:#9AB5C2; margin-top:4px;">Óptimo: 12–14 mm (&lt;10 mm no hace contacto).</small>
              </div>

              <button type="button" class="rj45-step-btn" id="btn-rj-cut">
                <span>Aplicar corte transversal</span>
                <span id="ico-rj-cut">✂</span>
              </button>

              <button type="button" class="rj45-step-btn" id="btn-rj-insert">
                <span>3. Insertar en RJ45 3D</span>
                <span id="ico-rj-insert">○</span>
              </button>

              <button type="button" class="rj45-step-btn" id="btn-rj-crimp">
                <span>4. Ponchar conector</span>
                <span id="ico-rj-crimp">○</span>
              </button>

              <button type="button" class="rj45-step-btn" id="btn-rj-test" style="border-color:#539E8A;">
                <span>5. Probar en Tester 3D</span>
                <span>⚡</span>
              </button>

              <div style="margin-top:auto; padding-top:10px; border-top:1px solid #294654; display:flex; flex-direction:column; gap:6px;">
                ${guided ? `<button type="button" class="rj45-step-btn" id="btn-rj-autoguide" style="margin:0; font-size:11.5px;">✦ Alinear según guía (${guided ? activeLevel : ''})</button>` : ''}
                <button type="button" class="rj45-step-btn" id="btn-rj-reset" style="margin:0; border-color:#9A744C; color:#FDE68A;">↻ Jalar tramo de cable nuevo</button>
              </div>
            </aside>

            <!-- Columna Central: Mesa 3D + Peine Accesible Pin 1..8 -->
            <section class="hw-center">
              <div class="hw-scene-heading">
                <span class="hw-scene-mode-tag" id="rj-mode-tag">CONECTOR RJ45 TRANSLÚCIDO · CONTACTOS ARRIBA (PIN 1 → 8)</span>
                <div class="hw-status-cluster">
                  <span class="hw-power-state"><i></i> Pestaña hacia abajo</span>
                </div>
              </div>

              <div class="hw-canvas-wrap" style="min-height:350px; height:430px;">
                <canvas id="rj45-canvas" class="hw-canvas-3d" tabindex="0" aria-label="Taller 3D de ponchado RJ45. Haz clic en dos hilos para intercambiarlos, arrastra para girar y usa la rueda para acercar."></canvas>
                <div id="rj-markers" class="hw-markers-layer"></div>
                <span class="hw-scene-brand">TI QUEST<span>3D RJ45 CRIMP LAB</span></span>
                <div class="hw-scene-help">Clic en 2 hilos 3D para intercambiar <span>·</span> Arrastra para orbitar <span>·</span> Rueda zoom</div>
              </div>

              <!-- Peine interactivo de los 8 pines sincronizado en vivo con los cilindros 3D -->
              <div id="rj-pin-rack" class="rj45-pin-rack" aria-label="Orden de los 8 pines RJ45"></div>

              <div class="hw-scene-controls">
                <button type="button" id="rj-rot-l">↶ Girar</button>
                <button type="button" id="rj-rot-r">↷ Girar</button>
                <button type="button" id="rj-zoom-out">− Zoom</button>
                <button type="button" id="rj-zoom-in">＋ Zoom</button>
                <button type="button" id="rj-reset-cam">Centrar</button>
                <button type="button" id="rj-closeup-btn" aria-pressed="false">🔍 Macro conector</button>
                <button type="button" id="rj-markers-btn" aria-pressed="true">Etiquetas 3D</button>
                <button type="button" id="rj-expand-btn" class="hw-expand-btn" aria-pressed="false">⛶ Ampliar</button>
              </div>

              <div id="rj-message" class="hw-message" role="status" aria-live="polite"></div>
            </section>

            <!-- Columna Derecha: Norma, Diagnóstico y Tester 8 Pines -->
            <aside class="hw-details">
              <div class="hw-detail-card">
                <span class="hw-detail-group">ESPECIFICACIÓN TIA/EIA-568</span>
                <h3 id="rj-target-title">Cable Directo T568B</h3>
                <p id="rj-target-desc">Ambos extremos siguen T568B (1:1). Usado para conectar PC a Switch o Router.</p>

                <div class="hw-connection-note" id="rj-norm-guide-box"></div>

                <div class="rj45-tester-card">
                  <span style="font-size:10.5px; font-weight:800; letter-spacing:0.8px; color:#86CEBC; display:block;">TESTER DE CONTINUIDAD (8 PINES)</span>
                  <small style="font-size:11px; color:#9AB5C2;">Unidad Master (Extremo local):</small>
                  <div id="rj-leds-master" class="rj45-led-grid"></div>
                  <small style="font-size:11px; color:#9AB5C2; display:block; margin-top:8px;">Unidad Remota (${state.farEndNorm}):</small>
                  <div id="rj-leds-remote" class="rj45-led-grid"></div>
                </div>
              </div>

              <div class="hw-history">
                <div class="hw-panel-title"><span>REGISTRO DE RED</span><b>↺</b></div>
                <ol id="rj-history-list"></ol>
              </div>
            </aside>
          </div>
        </div>
      `;

      bindRJ45Events();
      mountRJ45Canvas();
      refreshUI();
    };

    const mountRJ45Canvas = () => {
      if (scene) {
        scene.dispose();
        scene = null;
      }
      const canvas = container.querySelector('#rj45-canvas');
      if (!canvas) return;
      scene = new RJ45Scene3D(
        canvas,
        state,
        (pinIdx) => handlePinClick(pinIdx),
        (pts) => {
          const layer = container.querySelector('#rj-markers');
          if (!layer) return;
          if (!pts) {
            layer.hidden = true;
            return;
          }
          layer.hidden = false;
          layer.innerHTML = pts.map((item) => {
            if (!item.point) return '';
            const x = Math.max(36, Math.min(layer.clientWidth - 36, item.point.x));
            const y = Math.max(20, Math.min(layer.clientHeight - 20, item.point.y));
            return `<span class="hw-slot-marker" style="left:${x}px; top:${y}px; pointer-events:none;"><b>${escapeHtml(item.label)}</b></span>`;
          }).join('');
        }
      );
    };

    const refreshUI = (ledsOnly = false) => {
      const mGrid = container.querySelector('#rj-leds-master');
      const rGrid = container.querySelector('#rj-leds-remote');
      if (mGrid) {
        mGrid.innerHTML = state.testerLeds.master
          .map((st, i) => `<span class="rj45-led-pill ${st === 'on' ? 'on' : st === 'fail' ? 'fail' : ''}">${i + 1}</span>`)
          .join('');
      }
      if (rGrid) {
        rGrid.innerHTML = state.testerLeds.remote
          .map((st, i) => `<span class="rj45-led-pill ${st === 'on' ? 'on' : st === 'fail' ? 'fail' : ''}">${i + 1}</span>`)
          .join('');
      }
      if (ledsOnly) return;

      const msgEl = container.querySelector('#rj-message');
      if (msgEl) {
        msgEl.textContent = state.message;
        msgEl.className = `hw-message ${state.messageKind || ''}`;
      }

      const histEl = container.querySelector('#rj-history-list');
      if (histEl) {
        histEl.innerHTML = state.history.map((h) => `<li>${escapeHtml(h)}</li>`).join('');
      }

      // Estado botones paso a paso
      const bStrip = container.querySelector('#btn-rj-strip');
      const bCut = container.querySelector('#btn-rj-cut');
      const bIns = container.querySelector('#btn-rj-insert');
      const bCrimp = container.querySelector('#btn-rj-crimp');
      const bTest = container.querySelector('#btn-rj-test');

      if (bStrip) {
        bStrip.classList.toggle('done', state.stripped);
        container.querySelector('#ico-rj-strip').textContent = state.stripped ? '✓' : '○';
      }
      if (bCut) {
        bCut.disabled = !state.stripped || state.inserted;
        bCut.classList.toggle('done', state.trimmed);
      }
      if (bIns) {
        bIns.disabled = !state.stripped || state.inserted;
        bIns.classList.toggle('done', state.inserted);
        container.querySelector('#ico-rj-insert').textContent = state.inserted ? '✓' : '○';
      }
      if (bCrimp) {
        bCrimp.disabled = !state.inserted || state.crimped;
        bCrimp.classList.toggle('done', state.crimped);
        container.querySelector('#ico-rj-crimp').textContent = state.crimped ? '✓' : '○';
      }
      if (bTest) {
        bTest.disabled = !state.crimped;
      }

      const slider = container.querySelector('#rj-trim-slider');
      if (slider) slider.disabled = !state.stripped || state.inserted;

      // Peine de 8 pines
      const rack = container.querySelector('#rj-pin-rack');
      if (rack) {
        rack.innerHTML = state.order.map((code, idx) => {
          const w = RJ45_WIRES[code];
          const sel = state.selectedPin === idx;
          return `
            <div class="rj45-pin-slot ${sel ? 'selected' : ''}" data-pin-card="${idx}" role="button" tabindex="0" aria-label="Pin ${idx + 1}: ${w.name}">
              <span class="rj45-pin-num">PIN ${idx + 1}</span>
              <span class="rj45-wire-swatch" style="background:${w.css};"></span>
              <span class="rj45-pin-code">${w.code}</span>
              <div class="rj45-pin-arrows">
                <button type="button" data-pin-move="${idx}:-1" aria-label="Mover Pin ${idx + 1} a la izquierda" ${!state.stripped || state.inserted || idx === 0 ? 'disabled' : ''}>◀</button>
                <button type="button" data-pin-move="${idx}:1" aria-label="Mover Pin ${idx + 1} a la derecha" ${!state.stripped || state.inserted || idx === 7 ? 'disabled' : ''}>▶</button>
              </div>
            </div>
          `;
        }).join('');

        rack.querySelectorAll('[data-pin-card]').forEach((el) => {
          el.onclick = (e) => {
            if (e.target.closest('[data-pin-move]')) return;
            handlePinClick(parseInt(el.getAttribute('data-pin-card'), 10));
          };
          el.onkeydown = (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handlePinClick(parseInt(el.getAttribute('data-pin-card'), 10));
            }
          };
        });

        rack.querySelectorAll('[data-pin-move]').forEach((btn) => {
          btn.onclick = (e) => {
            e.stopPropagation();
            const [idxStr, dirStr] = btn.getAttribute('data-pin-move').split(':');
            const i = parseInt(idxStr, 10);
            const j = i + parseInt(dirStr, 10);
            if (j >= 0 && j < 8) swapPins(i, j);
          };
        });
      }

      // Guía derecha según nivel
      const titleEl = container.querySelector('#rj-target-title');
      const descEl = container.querySelector('#rj-target-desc');
      const guideBox = container.querySelector('#rj-norm-guide-box');
      if (titleEl && descEl && guideBox) {
        if (state.targetType === 'T568B') {
          titleEl.textContent = 'Cable Directo · Norma T568B';
          descEl.textContent = 'Ambos extremos usan T568B. Conecta equipos distintos (ej. PC → Switch).';
        } else if (state.targetType === 'T568A') {
          titleEl.textContent = 'Cable Directo · Norma T568A';
          descEl.textContent = 'Ambos extremos usan T568A manteniendo correspondencia directa 1 a 1.';
        } else {
          titleEl.textContent = 'Cable Cruzado · T568A ↔ T568B';
          descEl.textContent = 'El extremo remoto es T568B; debes armar este extremo local en T568A para cruzar pares TX/RX (1↔3 y 2↔6).';
        }

        const guided = activeLevel === 'Novato' || activeLevel === 'Intermedio';
        const targetArr = expectedLocalNorm();
        guideBox.innerHTML = guided ? `
          <span>REFERENCIA DE COLORES (${state.targetType === 'crossover' ? 'EXTREMO LOCAL T568A' : state.targetType})</span>
          <b>1→8: ${targetArr.join(' · ')}</b>
          <p>BN=Blanco-Naranja, N=Naranja, BV=Blanco-Verde, A=Azul, BA=Blanco-Azul, V=Verde, BM=Blanco-Marrón, M=Marrón.</p>
        ` : `
          <span>MODO ${activeLevel.toUpperCase()} SIN PISTA DE COLOR</span>
          <b>Aplica de memoria el código ${state.targetType === 'crossover' ? 'T568A frente a remoto T568B' : state.targetType}</b>
          <p>Recuerda que los pines 4-5 (par azul) y 7-8 (par marrón) conservan su posición entre T568A y T568B.</p>
        `;
      }
    };

    const bindRJ45Events = () => {
      container.querySelector('#rj3d-back-btn')?.addEventListener('click', () => {
        cleanupInstance();
        onBack?.();
      });

      container.querySelectorAll('[data-rj-target]').forEach((btn) => {
        btn.onclick = () => {
          stopScanTimer();
          const t = btn.getAttribute('data-rj-target');
          state = createInitialRJ45State(activeLevel);
          state.targetType = t;
          state.farEndNorm = t === 'T568A' ? 'T568A' : 'T568B';
          renderShell();
        };
      });

      container.querySelectorAll('[data-rj-lvl]').forEach((btn) => {
        btn.onclick = () => {
          stopScanTimer();
          activeLevel = btn.getAttribute('data-rj-lvl');
          gam?.setPreferredLevel(activeLevel);
          state = createInitialRJ45State(activeLevel);
          renderShell();
        };
      });

      container.querySelector('#btn-rj-strip')?.addEventListener('click', () => {
        if (state.stripped) return;
        state.stripped = true;
        logMsg('Cubierta UTP retirada en 3D. Ahora ordena los 8 conductores (clic en 3D o flechas) y ajusta el corte.', 'info');
        refreshUI();
      });

      const slider = container.querySelector('#rj-trim-slider');
      if (slider) {
        slider.oninput = (e) => {
          state.trimMm = parseInt(e.target.value, 10);
          const lbl = container.querySelector('#rj-trim-val');
          if (lbl) lbl.textContent = `${state.trimMm} mm`;
        };
      }

      container.querySelector('#btn-rj-cut')?.addEventListener('click', () => {
        if (!state.stripped || state.inserted) return;
        state.trimmed = true;
        state.cutPulse = 1;
        state.damagedCut = state.trimMm < 10;
        if (state.damagedCut) {
          logMsg(`Corte aplicado a ${state.trimMm} mm: observa en 3D que las puntas quedan demasiado cortas (<10 mm).`, 'warning');
        } else if (state.trimMm > 15) {
          logMsg(`Corte aplicado a ${state.trimMm} mm: llegará a los pines, pero parte de los hilos quedará fuera del prensaestopas (>15 mm).`, 'warning');
        } else {
          logMsg(`Corte limpio a ${state.trimMm} mm (rango óptimo 12–14 mm). Ahora inserta los hilos en el conector RJ45.`, 'success');
        }
        refreshUI();
      });

      container.querySelector('#btn-rj-insert')?.addEventListener('click', () => {
        if (!state.stripped || state.inserted) return;
        state.inserted = true;
        state.selectedPin = null;
        state.damagedCut = state.trimMm < 10;
        logMsg('Conector RJ45 translúcido deslizado sobre los 8 canales. Gira la cámara 3D para verificar que lleguen a los contactos dorados y pulsa Ponchar.', 'info');
        refreshUI();
      });

      container.querySelector('#btn-rj-crimp')?.addEventListener('click', () => {
        if (!state.inserted || state.crimped) return;
        state.crimped = true;
        state.crimpPulse = 1;
        playFeedbackSound(true);
        logMsg('Ponchadora accionada: las 8 cuchillas doradas perforaron el aislante y la cuña sujetó el cable. ¡Ejecuta el Tester 3D!', 'info');
        refreshUI();
      });

      container.querySelector('#btn-rj-test')?.addEventListener('click', runTester3DAnimation);

      container.querySelector('#btn-rj-autoguide')?.addEventListener('click', () => {
        if (state.inserted) {
          logMsg('No puedes reordenar con el conector ya insertado. Jala un tramo nuevo primero.', 'warning');
          refreshUI();
          return;
        }
        state.stripped = true;
        state.order = [...expectedLocalNorm()];
        logMsg('Los 8 conductores se han peinado en 3D según la norma objetivo. Verifica el corte, inserta y poncha.', 'success');
        refreshUI();
      });

      container.querySelector('#btn-rj-reset')?.addEventListener('click', () => {
        stopScanTimer();
        const keepTarget = state.targetType;
        state = createInitialRJ45State(activeLevel);
        state.targetType = keepTarget;
        state.farEndNorm = keepTarget === 'T568A' ? 'T568A' : 'T568B';
        logMsg('Tramo nuevo de cable UTP preparado sin daños.', 'info');
        renderShell();
      });

      container.querySelector('#rj-rot-l')?.addEventListener('click', () => { if (scene) scene.yaw += 0.3; });
      container.querySelector('#rj-rot-r')?.addEventListener('click', () => { if (scene) scene.yaw -= 0.3; });
      container.querySelector('#rj-zoom-in')?.addEventListener('click', () => { if (scene) scene.zoom = Math.min(1.85, scene.zoom + 0.15); });
      container.querySelector('#rj-zoom-out')?.addEventListener('click', () => { if (scene) scene.zoom = Math.max(0.65, scene.zoom - 0.15); });
      container.querySelector('#rj-reset-cam')?.addEventListener('click', () => {
        scene?.resetView();
        state.closeUp = false;
        container.querySelector('#rj-closeup-btn')?.setAttribute('aria-pressed', 'false');
      });
      container.querySelector('#rj-closeup-btn')?.addEventListener('click', (e) => {
        state.closeUp = !state.closeUp;
        e.currentTarget.setAttribute('aria-pressed', String(state.closeUp));
      });
      container.querySelector('#rj-markers-btn')?.addEventListener('click', (e) => {
        state.showPinMarkers = !state.showPinMarkers;
        e.currentTarget.setAttribute('aria-pressed', String(state.showPinMarkers));
      });
      container.querySelector('#rj-expand-btn')?.addEventListener('click', (e) => {
        const ws = container.querySelector('#taller-rj45-3d');
        if (!ws) return;
        const expanded = ws.classList.toggle('is-expanded');
        document.body.classList.toggle('hw-expanded', expanded);
        e.currentTarget.setAttribute('aria-pressed', String(expanded));
        e.currentTarget.textContent = expanded ? '↙ Reducir' : '⛶ Ampliar';
        setTimeout(() => scene?.resize(), 40);
      });
    };

    renderShell();
    return cleanupInstance;
  }

  window.TIQuest.engine3d = {
    HARDWARE_PARTS,
    HW_GROUPS,
    mountHardwareLab3D,
    mountRJ45Lab3D,
    disposeAll
  };
})();
