/**
 * TI Quest - Sistema de Gamificación, Perfiles Locales, 10 Avatares y Marcos Cosméticos
 * Cumple con:
 * - RF01 / RNF04: Perfiles aislados en localStorage y derivación criptográfica con sal (Web Crypto API)
 * - RF05 / RF14: Esquema versionado (v2), migración de niveles y archivo de juegos retirados
 * - RF12 / RF13: Recompensas idempotentes, mejores marcas y marcos cosméticos por dominio
 */

(function () {
  'use strict';

  window.TIQuest = window.TIQuest || {};

  const SCHEMA_VERSION = 2;
  const STORAGE_KEY_PROFILES = 'tiquest_profiles';
  const STORAGE_KEY_ACTIVE = 'tiquest_active';
  const STORAGE_KEY_SCHEMA = 'tiquest_schema_version';
  const STORAGE_KEY_JONATHAN_SEEDED = 'tiquest_jonathan_master_v6';

  // Niveles migrados (Sec 9.7 & 15.2)
  const LEVEL_MIGRATION_MAP = {
    'Fácil': 'Novato',
    'Facil': 'Novato',
    'Mediano': 'Intermedio',
    'Difícil': 'Avanzado',
    'Dificil': 'Avanzado',
    'Profesional': 'Experto'
  };

  // Juegos retirados del catálogo objetivo (Sec 6 & RF05)
  const RETIRED_GAME_IDS = ['game-2', 'game-3', 'game-4', 'minigame-2', 'minigame-3', 'minigame-4'];

  // Rangos por XP (8 niveles RPG acordes con el puntaje total real de TI Quest)
  const RANKS = [
    { min: 0, max: 299, name: 'Explorador Novato', icon: '🌱', next: 300 },
    { min: 300, max: 799, name: 'Técnico Binario', icon: '⚙️', next: 800 },
    { min: 800, max: 1499, name: 'Especialista de Sistemas', icon: '💻', next: 1500 },
    { min: 1500, max: 2499, name: 'Arquitecto de Redes', icon: '🔌', next: 2500 },
    { min: 2500, max: 3799, name: 'Maestro de Algoritmos', icon: '🧩', next: 3800 },
    { min: 3800, max: 5199, name: 'Guardián Cibernético', icon: '🛡️', next: 5200 },
    { min: 5200, max: 6799, name: 'Ingeniero Integral TI', icon: '🚀', next: 6800 },
    { min: 6800, max: Infinity, name: 'Leyenda del Campus FIE', icon: '👑', next: 6800 }
  ];

  const MAX_REPLAY_BONUSES = 2;
  const REPLAY_BONUS_XP = 10;
  const MODULE_QUIZ_XP_BY_LEVEL = { novato: 70, intermedio: 95, avanzado: 125, experto: 160 };
  const MODULE_PRACTICE_XP_BY_LEVEL = { novato: 40, intermedio: 55, avanzado: 75, experto: 100 };

  // 16 Avatares de Informática y Tecnología de Alta Resolución (256x256 SVG)
  const AVATARS = [
    { id: 'cipher', name: 'Cipher', role: 'Hacker ético', motto: 'La curiosidad abre caminos. La ética marca el rumbo.', bg: '#091b22', accent: '#22c55e', asset: 'assets/avatars/cipher.svg?v=8' },
    { id: 'ada', name: 'Ada', role: 'Programadora', motto: 'Una idea, unas líneas de código y un mundo de posibilidades.', bg: '#221c47', accent: '#7c3aed', asset: 'assets/avatars/ada.svg?v=8' },
    { id: 'nodo', name: 'Nodo', role: 'Arquitecto de redes', motto: 'Cada conexión cuenta. Construye el siguiente enlace.', bg: '#0a233d', accent: '#0ea5e9', asset: 'assets/avatars/nodo.svg?v=8' },
    { id: 'pixel', name: 'Pixel', role: 'Gamer Ninja', motto: 'Imagina las reglas. Diseña tu próxima aventura.', bg: '#2e1065', accent: '#ec4899', asset: 'assets/avatars/pixel.svg?v=8' },
    { id: 'byte', name: 'Byte', role: 'Técnico de hardware', motto: 'Pieza a pieza, convierte las ideas en algo que funciona.', bg: '#f59e0b', accent: '#ea580c', asset: 'assets/avatars/byte.svg?v=8' },
    { id: 'nova', name: 'Nova', role: 'Exploradora cloud', motto: 'Tu próximo descubrimiento está más allá del escritorio.', bg: '#dbeafe', accent: '#4285F4', asset: 'assets/avatars/nova.svg?v=8' },
    { id: 'kernel', name: 'Kernel', role: 'Admin Arch Linux', motto: 'Conoce el sistema, entiende sus piezas y toma el control.', bg: '#0d1b26', accent: '#38bdf8', asset: 'assets/avatars/kernel.svg?v=8' },
    { id: 'iris', name: 'Iris', role: 'Diseñadora UI/UX', motto: 'Haz que la tecnología sea clara, útil y fácil de explorar.', bg: '#f5d0fe', accent: '#ec4899', asset: 'assets/avatars/iris.svg?v=8' },
    { id: 'atlas', name: 'Atlas', role: 'Guardián digital', motto: 'Protege lo que importa. Piensa antes de hacer clic.', bg: '#072c27', accent: '#10b981', asset: 'assets/avatars/atlas.svg?v=8' },
    { id: 'neura', name: 'Neura', role: 'Especialista en IA', motto: 'Haz preguntas, descubre patrones y aprende algo nuevo.', bg: '#1e1b4b', accent: '#6366f1', asset: 'assets/avatars/neura.svg?v=8', isBot: true },
    { id: 'tuxy', name: 'Tuxy', role: 'DevOps & Contenedores', motto: 'Empaqueta, despliega y escala sin romper producción.', bg: '#0a243d', accent: '#38bdf8', asset: 'assets/avatars/tuxy.svg?v=1' },
    { id: 'kubo', name: 'Kubo', role: 'Robótica y Arduino', motto: 'Sensores, cables y lógica que cobran vida física.', bg: '#06292d', accent: '#2dd4bf', asset: 'assets/avatars/kubo.svg?v=1' },
    { id: 'cloud', name: 'Nube', role: 'Arquitecta Cloud', motto: 'Alta disponibilidad global con infraestructura como código.', bg: '#0f2447', accent: '#0ea5e9', asset: 'assets/avatars/cloud.svg?v=1' },
    { id: 'quantum', name: 'Qubit', role: 'Computación Cuántica', motto: 'Entre 0 y 1 existe todo un universo en superposición.', bg: '#1c0d42', accent: '#a855f7', asset: 'assets/avatars/quantum.svg?v=1' },
    { id: 'retro', name: 'Retro', role: 'Pionero 8-Bit & DOS', motto: 'De disquetes de 1.44 MB nació la cultura digital moderna.', bg: '#2b1a09', accent: '#f59e0b', asset: 'assets/avatars/retro.svg?v=1' },
    { id: 'vrhero', name: 'Vértice', role: 'Explorador RA / RV', motto: 'Recorre aulas, placas y servidores dentro del Campus 3D.', bg: '#0a332b', accent: '#84cc16', asset: 'assets/avatars/vrhero.svg?v=1' }
  ];

  // Marcos Cosméticos Animados de Avatar estilo Discord (Temáticos + Hitos de XP y Completado)
  const AVATAR_FRAMES = [
    {
      id: 'frame-none',
      name: 'Sin marco',
      topicId: null,
      cssClass: 'frame-none',
      category: 'base',
      ruleText: 'Disponible por defecto para todos los exploradores.'
    },
    {
      id: 'frame-linea',
      name: 'Línea de tiempo',
      topicId: 'historia',
      cssClass: 'frame-linea',
      category: 'area',
      ruleText: 'Completar los 4 niveles de Historia de la Computación.'
    },
    {
      id: 'frame-circuitos',
      name: 'Circuitos',
      topicId: 'hardware',
      cssClass: 'frame-circuitos',
      category: 'area',
      ruleText: 'Aprobar los 4 módulos de Hardware y el Taller de Ensamblaje 3D.'
    },
    {
      id: 'frame-ventanas',
      name: 'Ventanas y terminal',
      topicId: 'sistemas-operativos',
      cssClass: 'frame-ventanas',
      category: 'area',
      ruleText: 'Aprobar todos los módulos de Sistemas Operativos.'
    },
    {
      id: 'frame-trama',
      name: 'Trama de enlaces',
      topicId: 'redes',
      cssClass: 'frame-trama',
      category: 'area',
      ruleText: 'Aprobar los 4 módulos de Redes junto al Simulador Cisco y Taller RJ45.'
    },
    {
      id: 'frame-terminal',
      name: 'Terminal de código',
      topicId: 'programacion',
      cssClass: 'frame-terminal',
      category: 'area',
      ruleText: 'Completar Programación junto a PSeInt/Python y Caza de Bugs.'
    },
    {
      id: 'frame-escudo',
      name: 'Escudo binario',
      topicId: 'ciberseguridad',
      cssClass: 'frame-escudo',
      category: 'area',
      ruleText: 'Aprobar los 4 módulos de Ciberseguridad y Fortaleza Digital.'
    },
    {
      id: 'frame-frutiger',
      name: 'Burbuja Aero',
      topicId: null,
      targetSection: 'section-gallery',
      actionLabel: 'Ir al Museo HD TI →',
      cssClass: 'frame-frutiger',
      category: 'hito',
      ruleText: 'Alcanzar 2,500 puntos XP o inspeccionar 15 piezas del Museo HD TI.'
    },
    {
      id: 'frame-xp5k',
      name: 'Pulso Energía 5K',
      topicId: null,
      targetSection: 'section-quizzes',
      actionLabel: 'Ganar XP en Quizzes →',
      cssClass: 'frame-xp5k',
      category: 'hito',
      ruleText: 'Alcanzar los 5,000 puntos XP en cualquier combinación de módulos, talleres y juegos.'
    },
    {
      id: 'frame-arcade',
      name: 'Arcade Neón',
      topicId: null,
      targetSection: 'section-minigames',
      actionLabel: 'Ir al Arcade →',
      cssClass: 'frame-arcade',
      category: 'hito',
      ruleText: 'Completar 5 o más desafíos distintos del Arcade de Minijuegos.'
    },
    {
      id: 'frame-campus',
      name: 'Horizonte Campus 3D',
      topicId: null,
      targetSection: 'section-vr',
      actionLabel: 'Explorar RA / RV 3D →',
      cssClass: 'frame-campus',
      category: 'hito',
      ruleText: 'Recorrer las 6 aulas del Campus FIE 3D (o completar los recorridos RA 3D y RV 360°).'
    },
    {
      id: 'frame-all-modules',
      name: 'Códice 24/24 Módulos',
      topicId: 'historia',
      targetSection: 'section-course',
      actionLabel: 'Ver progreso de módulos →',
      cssClass: 'frame-all-modules',
      category: 'hito',
      ruleText: 'Aprobar los 24 módulos completos de teoría (todos los niveles de las 6 áreas).'
    },
    {
      id: 'frame-xp10k',
      name: 'Corona Legendaria 10K',
      topicId: null,
      targetSection: 'section-quests',
      actionLabel: 'Ir a Misiones →',
      cssClass: 'frame-xp10k',
      category: 'hito',
      ruleText: 'Alcanzar la marca maestra de 10,000 puntos XP acumulados.'
    }
  ];

  // Medallas y logros oficiales
  const BADGES = {
    'quest1-master': {
      id: 'quest1-master',
      name: 'Maestro de Arquitectura y SO',
      icon: '🏅',
      description: 'Aprobaste la Misión de Hardware y Sistemas Operativos'
    },
    'quest2-guardian': {
      id: 'quest2-guardian',
      name: 'Guardián de Redes y Seguridad',
      icon: '🛡️',
      description: 'Aprobaste la Misión de Redes y Precaución Digital'
    },
    'quest-history-master': {
      id: 'quest-history-master',
      name: 'Crononauta de la Computación',
      icon: '⏳',
      description: 'Aprobaste la Misión Integradora de Historia TI'
    },
    'quest-code-master': {
      id: 'quest-code-master',
      name: 'Arquitecto de Algoritmos',
      icon: '🧩',
      description: 'Aprobaste la Misión Integradora de Programación PSeInt y Python'
    },
    'vr-explorer': {
      id: 'vr-explorer',
      name: 'Explorador del Data Center 360°',
      icon: '🌐',
      description: 'Completaste los 5 puntos de interés y preguntas en RV 360°'
    },
    'ar-architect': {
      id: 'ar-architect',
      name: 'Inspector 3D en Realidad Aumentada',
      icon: '🔎',
      description: 'Inspeccionaste los 3 modelos 3D (Placa base, Router y Servidor) y sus retos en RA'
    },
    'arcade-champion': {
      id: 'arcade-champion',
      name: 'Campeón del Laboratorio Lúdico',
      icon: '🕹️',
      description: 'Completaste todos los desafíos activos de la Zona de Juego'
    },
    'curriculum-scholar': {
      id: 'curriculum-scholar',
      name: 'Explorador de las 6 Áreas',
      icon: '🎓',
      description: 'Aprobaste al menos un módulo en cada una de las 6 áreas temáticas'
    },
    'fie-campus': {
      id: 'fie-campus',
      name: 'Graduado del Campus FIE 3D',
      icon: '🏛️',
      description: 'Exploraste las 6 aulas físicas de la Facultad de Informática y Electrónica (FIE) en 3D'
    },
    'museum-curator': {
      id: 'museum-curator',
      name: 'Curador del Museo TI',
      icon: '🖼️',
      description: 'Inspeccionaste en alta definición 8 o más piezas del Museo y Colección TI Quest'
    },
    'runner-ace': {
      id: 'runner-ace',
      name: 'As del Byte Runner',
      icon: '🦖',
      description: 'Superaste los retos del Dinosaurio Tech y entraste al Modo Infinito'
    },
    'space-defender': {
      id: 'space-defender',
      name: 'Defensor Galáctico 3 Carriles',
      icon: '🛸',
      description: 'Completaste Cortafuegos Galáctico defendiendo la autopista contra oleadas malware'
    }
  };

  function buildFallbackAvatarDataUrl(av) {
    const bg = av.bg || '#E6F4EA';
    const acc = av.accent || '#2B8A4E';
    const ini = (av.name || 'TI').slice(0, 2).toUpperCase();
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><rect width="128" height="128" rx="64" fill="${bg}"/><circle cx="64" cy="48" r="22" fill="${acc}" opacity="0.88"/><path d="M26 114c4-24 22-36 38-36s34 12 38 36" fill="${acc}"/><text x="64" y="56" text-anchor="middle" font-family="Segoe UI,sans-serif" font-size="18" font-weight="800" fill="#FFFFFF">${ini}</text></svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  }

  function getAvatarSVG(avatarOrId, size = 46, customPhotoUrl = null) {
    const isProfileObj = avatarOrId && typeof avatarOrId === 'object' && ('avatarId' in avatarOrId || 'customAvatarDataUrl' in avatarOrId);
    const resolvedPhoto = customPhotoUrl || (isProfileObj ? avatarOrId.customAvatarDataUrl : null);
    const av = isProfileObj
      ? (AVATARS.find((a) => a.id === avatarOrId.avatarId) || AVATARS[8])
      : typeof avatarOrId === 'string'
        ? (AVATARS.find((a) => a.id === avatarOrId) || AVATARS[8])
        : (avatarOrId || AVATARS[8]);

    if (resolvedPhoto && typeof resolvedPhoto === 'string' && resolvedPhoto.startsWith('data:image/')) {
      const safeName = String((isProfileObj ? avatarOrId.name : av.name) || 'Perfil').replace(/"/g, '&quot;');
      return `<img class="avatar-portrait-img avatar-custom-photo" src="${resolvedPhoto}" alt="Foto de ${safeName}" width="${size}" height="${size}" style="width:${size}px; height:${size}px; background:${av.bg || '#F4F8EC'};" loading="eager">`;
    }

    const src = av.asset || `assets/avatars/${av.id}.svg`;
    const fallback = buildFallbackAvatarDataUrl(av);
    return `<img class="avatar-portrait-img" src="${src}" onerror="this.onerror=null;this.src='${fallback}';" alt="Avatar ${av.name}" width="${size}" height="${size}" style="width:${size}px; height:${size}px; background:${av.bg || '#F4F8EC'};" loading="eager">`;
  }

  function getFrameOverlaySVG(frameOrId) {
    const id = typeof frameOrId === 'string'
      ? frameOrId
      : (frameOrId && (frameOrId.id || frameOrId.cssClass)) || 'frame-none';

    let art = '';
    if (id === 'frame-linea') {
      const ticks = Array.from({ length: 12 }, (_, idx) => {
        const deg = idx * 30;
        const major = idx % 3 === 0;
        return `<line x1="70" y1="${major ? 12 : 16}" x2="70" y2="23" stroke="${major ? '#FEF3C7' : '#78350F'}" stroke-width="${major ? 3.2 : 2}" stroke-linecap="round" transform="rotate(${deg} 70 70)"/>`;
      }).join('');
      art = `
        <circle class="fr-spin-slow fr-dash-flow" cx="70" cy="70" r="59.5" fill="none" stroke="#FDE68A" stroke-width="1.6" stroke-dasharray="10 8"/>
        <circle cx="70" cy="70" r="53.5" fill="none" stroke="#78350F" stroke-width="10"/>
        <circle cx="70" cy="70" r="53.5" fill="none" stroke="#F59E0B" stroke-width="6"/>
        <circle cx="70" cy="70" r="46.8" fill="none" stroke="#FEF3C7" stroke-width="2.4"/>
        <g class="fr-spin-slow">${ticks}</g>
        <g class="fr-pulse">
          <polygon points="4,70 16,64 16,76" fill="#F59E0B" stroke="#78350F" stroke-width="1.6"/>
          <polygon points="136,70 124,64 124,76" fill="#F59E0B" stroke="#78350F" stroke-width="1.6"/>
        </g>
        <g class="fr-float">
          <circle cx="70" cy="11" r="8" fill="none" stroke="#B45309" stroke-width="3.5"/>
          <circle cx="70" cy="11" r="8" fill="none" stroke="#FDE68A" stroke-width="1.5"/>
          <rect x="61" y="13" width="18" height="12" rx="4" fill="#92400E" stroke="#FDE68A" stroke-width="1.5"/>
          <polygon points="65,15 75,15 70,19 75,23 65,23 70,19" fill="#FEF3C7"/>
        </g>
        <path d="M40 112 Q70 125 100 112 L96 123 Q70 135 44 123 Z" fill="#92400E" stroke="#FDE68A" stroke-width="1.6"/>
        <path d="M46 116 Q70 126 94 116" fill="none" stroke="#FBBF24" stroke-width="2.2" stroke-linecap="round"/>
      `;
    } else if (id === 'frame-circuitos') {
      const nodes = [32, 108].map((nx) => `
        <circle cx="${nx}" cy="32" r="4.5" fill="#0F3D39" stroke="#F59E0B" stroke-width="2.2"/>
        <circle class="fr-blink" cx="${nx}" cy="32" r="1.9" fill="#5EEAD4"/>
        <circle cx="${nx}" cy="108" r="4.5" fill="#0F3D39" stroke="#F59E0B" stroke-width="2.2"/>
        <circle class="fr-blink fr-spark-d2" cx="${nx}" cy="108" r="1.9" fill="#FDE68A"/>
      `).join('');
      art = `
        <circle cx="70" cy="70" r="53.5" fill="none" stroke="#0F3D39" stroke-width="11"/>
        <circle class="fr-spin-slow fr-dash-flow" cx="70" cy="70" r="57.8" fill="none" stroke="#14B8A6" stroke-width="2.2" stroke-dasharray="14 6"/>
        <circle cx="70" cy="70" r="46.5" fill="none" stroke="#2DD4BF" stroke-width="2.8"/>
        <path d="M18 52 H9 V88 H18 M122 52 H131 V88 H122" fill="none" stroke="#F59E0B" stroke-width="2.8" stroke-linejoin="round"/>
        <path class="fr-dash-flow" d="M9 62 H17 M9 70 H16 M9 78 H17 M123 62 H131 M124 70 H131 M123 78 H131" stroke="#FDE68A" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M36 27 L27 18 H47 M104 27 L113 18 H93 M36 113 L27 122 H49 M104 113 L113 122 H91" fill="none" stroke="#F59E0B" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
        ${nodes}
        <circle class="fr-pulse" cx="9" cy="70" r="4" fill="#2DD4BF" stroke="#0F3D39" stroke-width="1.8"/>
        <circle class="fr-pulse" cx="131" cy="70" r="4" fill="#2DD4BF" stroke="#0F3D39" stroke-width="1.8"/>
        <g class="fr-float">
          <rect x="55" y="6" width="30" height="20" rx="4" fill="#0F3D39" stroke="#F59E0B" stroke-width="2"/>
          <rect x="61" y="10" width="18" height="12" rx="2" fill="#14B8A6" stroke="#CCFBF1" stroke-width="1.2"/>
          <path d="M51 11 H55 M51 16 H55 M51 21 H55 M85 11 H89 M85 16 H89 M85 21 H89" stroke="#FDE68A" stroke-width="2" stroke-linecap="round"/>
        </g>
        <rect x="52" y="117" width="36" height="12" rx="4" fill="#0F3D39" stroke="#2DD4BF" stroke-width="1.8"/>
        <path class="fr-dash-flow" d="M59 123 H81" stroke="#F59E0B" stroke-width="2.5" stroke-dasharray="4 3" stroke-linecap="round"/>
      `;
    } else if (id === 'frame-ventanas') {
      const cogs = Array.from({ length: 12 }, (_, idx) => (
        `<rect x="64" y="6" width="12" height="11" rx="2.5" fill="#6D28D9" stroke="#C4B5FD" stroke-width="1.4" transform="rotate(${idx * 30 + 15} 70 70)"/>`
      )).join('');
      art = `
        <g class="fr-spin-slow">${cogs}</g>
        <circle cx="70" cy="70" r="52.5" fill="none" stroke="#2E1065" stroke-width="10"/>
        <circle cx="70" cy="70" r="52.5" fill="none" stroke="#8B5CF6" stroke-width="5"/>
        <circle cx="70" cy="70" r="46.5" fill="none" stroke="#38BDF8" stroke-width="2.4"/>
        <path class="fr-pulse" d="M16 54 L8 60 V80 L16 86 M124 54 L132 60 V80 L124 86" fill="none" stroke="#38BDF8" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
        <g class="fr-float">
          <rect x="43" y="5" width="54" height="19" rx="6" fill="#1E1B4B" stroke="#C4B5FD" stroke-width="2"/>
          <circle class="fr-blink" cx="53" cy="14.5" r="2.8" fill="#FB7185"/>
          <circle class="fr-blink fr-spark-d2" cx="62" cy="14.5" r="2.8" fill="#FBBF24"/>
          <circle class="fr-blink fr-spark-d3" cx="71" cy="14.5" r="2.8" fill="#34D399"/>
          <rect x="78" y="12.5" width="12" height="4" rx="1.5" fill="#38BDF8"/>
        </g>
        <rect x="48" y="116" width="44" height="15" rx="5" fill="#1E1B4B" stroke="#A78BFA" stroke-width="1.8"/>
        <rect x="55" y="120" width="7" height="7" rx="1.5" fill="#38BDF8"/>
        <rect x="66" y="120" width="7" height="7" rx="1.5" fill="#A78BFA"/>
        <rect x="77" y="120" width="7" height="7" rx="1.5" fill="#34D399"/>
      `;
    } else if (id === 'frame-trama') {
      const pts = [[70, 12], [111, 29], [128, 70], [111, 111], [70, 128], [29, 111], [12, 70], [29, 29]];
      const nodes = pts.map(([px, py], i) => `
        <circle cx="${px}" cy="${py}" r="5.2" fill="#1E3A8A" stroke="#38BDF8" stroke-width="2.2"/>
        <circle class="fr-spark ${i % 2 ? 'fr-spark-d2' : ''}" cx="${px}" cy="${py}" r="2.1" fill="#E0F2FE"/>
      `).join('');
      art = `
        <circle class="fr-spin-fast fr-dash-flow" cx="70" cy="70" r="58.5" fill="none" stroke="#38BDF8" stroke-width="2.2" stroke-dasharray="12 6"/>
        <circle cx="70" cy="70" r="52" fill="none" stroke="#1D4ED8" stroke-width="9"/>
        <circle cx="70" cy="70" r="52" fill="none" stroke="#60A5FA" stroke-width="3.5"/>
        <circle cx="70" cy="70" r="46.5" fill="none" stroke="#38BDF8" stroke-width="2.2"/>
        <g class="fr-spin-slow">
          <ellipse cx="70" cy="70" rx="64" ry="48" fill="none" stroke="#93C5FD" stroke-width="1.5" opacity="0.72" transform="rotate(-24 70 70)"/>
          <circle cx="129" cy="48" r="3.4" fill="#38BDF8"/>
        </g>
        <g class="fr-spin-rev">
          <ellipse cx="70" cy="70" rx="64" ry="48" fill="none" stroke="#38BDF8" stroke-width="1.5" opacity="0.72" transform="rotate(24 70 70)"/>
          <circle cx="11" cy="92" r="3.4" fill="#7DD3FC"/>
        </g>
        ${nodes}
        <g class="fr-float">
          <rect x="52" y="5" width="36" height="16" rx="8" fill="#1E3A8A" stroke="#60A5FA" stroke-width="1.8"/>
          <path d="M62 15 Q70 9 78 15 M65 17.5 Q70 13.5 75 17.5" fill="none" stroke="#38BDF8" stroke-width="2" stroke-linecap="round"/>
        </g>
        <rect x="54" y="120" width="32" height="14" rx="4" fill="#1E3A8A" stroke="#38BDF8" stroke-width="1.8"/>
        <circle class="fr-blink" cx="62" cy="127" r="2.2" fill="#34D399"/>
        <circle class="fr-blink fr-spark-d2" cx="78" cy="127" r="2.2" fill="#FBBF24"/>
        <rect x="66" y="125.5" width="8" height="3" rx="1" fill="#93C5FD"/>
      `;
    } else if (id === 'frame-terminal') {
      art = `
        <circle class="fr-spin-slow fr-dash-flow" cx="70" cy="70" r="58" fill="none" stroke="#4ADE80" stroke-width="2" stroke-dasharray="7 5"/>
        <circle cx="70" cy="70" r="52" fill="none" stroke="#0F172A" stroke-width="10"/>
        <circle cx="70" cy="70" r="52" fill="none" stroke="#16A34A" stroke-width="3.8"/>
        <circle cx="70" cy="70" r="46.5" fill="none" stroke="#4ADE80" stroke-width="2.4"/>
        <g class="fr-pulse">
          <polygon points="5,70 21,46 28,51 16,70 28,89 21,94" fill="#0F172A" stroke="#22C55E" stroke-width="2.6" stroke-linejoin="round"/>
          <polygon points="135,70 119,46 112,51 124,70 112,89 119,94" fill="#0F172A" stroke="#22C55E" stroke-width="2.6" stroke-linejoin="round"/>
        </g>
        <g class="fr-float">
          <rect x="46" y="5" width="48" height="19" rx="6" fill="#0F172A" stroke="#22C55E" stroke-width="2.2"/>
          <path d="M58 10.5 L53 14.5 L58 18.5 M82 10.5 L87 14.5 L82 18.5 M73 9.5 L67 19.5" fill="none" stroke="#4ADE80" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>
        </g>
        <rect x="52" y="117" width="36" height="16" rx="5" fill="#0F172A" stroke="#22C55E" stroke-width="2"/>
        <path d="M60 121.5 L66 125 L60 128.5" fill="none" stroke="#86EFAC" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>
        <path class="fr-blink" d="M69 128.5 H79" fill="none" stroke="#4ADE80" stroke-width="2.5" stroke-linecap="round"/>
      `;
    } else if (id === 'frame-escudo') {
      art = `
        <circle class="fr-spin-slow fr-dash-flow" cx="70" cy="70" r="59.5" fill="none" stroke="#FDE047" stroke-width="1.6" stroke-dasharray="10 7"/>
        <g class="fr-pulse">
          <path d="M24 48 L5 38 L13 55 L4 62 L15 71 L6 80 L21 86 Z" fill="#F59E0B" stroke="#78350F" stroke-width="1.8" stroke-linejoin="round"/>
          <path d="M22 54 L10 47 L16 61 L11 69 L22 79 Z" fill="#FEF3C7" opacity="0.85"/>
          <path d="M116 48 L135 38 L127 55 L136 62 L125 71 L134 80 L119 86 Z" fill="#F59E0B" stroke="#78350F" stroke-width="1.8" stroke-linejoin="round"/>
          <path d="M118 54 L130 47 L124 61 L129 69 L118 79 Z" fill="#FEF3C7" opacity="0.85"/>
        </g>
        <circle cx="70" cy="70" r="53" fill="none" stroke="#78350F" stroke-width="10"/>
        <circle cx="70" cy="70" r="52" fill="none" stroke="#F59E0B" stroke-width="6"/>
        <circle cx="70" cy="70" r="46.5" fill="none" stroke="#FEF3C7" stroke-width="2.4"/>
        <path d="M40 107 L70 133 L100 107 L92 100 L70 119 L48 100 Z" fill="#D97706" stroke="#78350F" stroke-width="1.8" stroke-linejoin="round"/>
        <polygon class="fr-spark" points="70,117 76,123 70,130 64,123" fill="#FEF3C7" stroke="#92400E" stroke-width="1.4"/>
        <g class="fr-float">
          <path d="M56 8 H84 V17 C84 24 70 29 70 29 C70 29 56 24 56 17 Z" fill="#B45309" stroke="#FEF3C7" stroke-width="2" stroke-linejoin="round"/>
          <rect x="65" y="15" width="10" height="8" rx="2" fill="#FEF3C7"/>
          <path d="M67 15 V12.5 A3 3 0 0 1 73 12.5 V15" fill="none" stroke="#FEF3C7" stroke-width="1.8"/>
        </g>
      `;
    } else if (id === 'frame-frutiger') {
      art = `
        <circle class="fr-spin-slow" cx="70" cy="70" r="58.5" fill="none" stroke="#7DD3FC" stroke-width="2.2" stroke-dasharray="16 8"/>
        <circle cx="70" cy="70" r="52.5" fill="none" stroke="#0284C7" stroke-width="9"/>
        <circle cx="70" cy="70" r="52.5" fill="none" stroke="#38BDF8" stroke-width="4.2"/>
        <circle cx="70" cy="70" r="46.8" fill="none" stroke="#E0F2FE" stroke-width="2.6"/>
        <!-- Burbujas brillantes estilo Frutiger Aero -->
        <g class="fr-spin-rev">
          <circle cx="18" cy="36" r="7.5" fill="rgba(224,242,254,0.6)" stroke="#FFFFFF" stroke-width="1.8"/>
          <circle cx="16" cy="33.5" r="2.2" fill="#FFFFFF"/>
          <circle cx="122" cy="40" r="6" fill="rgba(186,230,253,0.65)" stroke="#FFFFFF" stroke-width="1.6"/>
          <circle cx="122" cy="106" r="8" fill="rgba(56,189,248,0.55)" stroke="#E0F2FE" stroke-width="1.8"/>
          <circle cx="18" cy="102" r="5.5" fill="rgba(134,239,172,0.65)" stroke="#FFFFFF" stroke-width="1.5"/>
        </g>
        <g class="fr-float">
          <ellipse cx="70" cy="14" rx="20" ry="9" fill="#0EA5E9" stroke="#E0F2FE" stroke-width="2"/>
          <path d="M56 12 Q70 7 84 12" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round"/>
          <circle cx="70" cy="14" r="3.2" fill="#FEF08A"/>
        </g>
        <circle class="fr-spark" cx="30" cy="17" r="2.5" fill="#FFFFFF"/>
        <circle class="fr-spark fr-spark-d2" cx="112" cy="122" r="2.5" fill="#BEF264"/>
      `;
    } else if (id === 'frame-xp5k') {
      art = `
        <g class="fr-spin-fast">
          <circle cx="70" cy="70" r="60" fill="none" stroke="#22D3EE" stroke-width="2.4" stroke-dasharray="18 10 6 10"/>
          <circle cx="70" cy="10" r="4" fill="#FACC15" stroke="#FFFFFF" stroke-width="1.4"/>
          <circle cx="130" cy="70" r="4" fill="#22D3EE" stroke="#FFFFFF" stroke-width="1.4"/>
          <circle cx="70" cy="130" r="4" fill="#FACC15" stroke="#FFFFFF" stroke-width="1.4"/>
          <circle cx="10" cy="70" r="4" fill="#22D3EE" stroke="#FFFFFF" stroke-width="1.4"/>
        </g>
        <circle cx="70" cy="70" r="52.5" fill="none" stroke="#0E7490" stroke-width="10"/>
        <circle cx="70" cy="70" r="52.5" fill="none" stroke="#06B6D4" stroke-width="5"/>
        <circle cx="70" cy="70" r="46.5" fill="none" stroke="#FEF08A" stroke-width="2.2"/>
        <!-- Arcos eléctricos laterales -->
        <g class="fr-pulse">
          <path d="M16 48 L7 62 L14 66 L6 82 L17 88" fill="none" stroke="#FACC15" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M124 48 L133 62 L126 66 L134 82 L123 88" fill="none" stroke="#FACC15" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
        </g>
        <g class="fr-float">
          <polygon points="74,4 61,18 70,18 66,30 81,15 71,15" fill="#FACC15" stroke="#083344" stroke-width="1.8" stroke-linejoin="round"/>
        </g>
        <rect x="49" y="117" width="42" height="15" rx="7.5" fill="#083344" stroke="#22D3EE" stroke-width="2"/>
        <text x="70" y="128" text-anchor="middle" font-family="Segoe UI,sans-serif" font-size="9" font-weight="900" fill="#FEF08A">5K XP</text>
      `;
    } else if (id === 'frame-arcade') {
      art = `
        <circle class="fr-spin-fast fr-dash-flow" cx="70" cy="70" r="59.5" fill="none" stroke="#F472B6" stroke-width="2.6" stroke-dasharray="10 6"/>
        <circle class="fr-spin-rev" cx="70" cy="70" r="56.5" fill="none" stroke="#22D3EE" stroke-width="2" stroke-dasharray="6 12"/>
        <circle cx="70" cy="70" r="52" fill="none" stroke="#4A044E" stroke-width="9.5"/>
        <circle cx="70" cy="70" r="52" fill="none" stroke="#EC4899" stroke-width="4.5"/>
        <circle cx="70" cy="70" r="46.5" fill="none" stroke="#67E8F9" stroke-width="2.2"/>
        <!-- Estrellas pixel en esquinas -->
        <rect class="fr-spark" x="19" y="21" width="7" height="7" rx="1.5" fill="#22D3EE" transform="rotate(45 22.5 24.5)"/>
        <rect class="fr-spark fr-spark-d2" x="114" y="21" width="7" height="7" rx="1.5" fill="#FACC15" transform="rotate(45 117.5 24.5)"/>
        <rect class="fr-spark fr-spark-d3" x="19" y="112" width="7" height="7" rx="1.5" fill="#FACC15" transform="rotate(45 22.5 115.5)"/>
        <rect class="fr-spark" x="114" y="112" width="7" height="7" rx="1.5" fill="#22D3EE" transform="rotate(45 117.5 115.5)"/>
        <!-- Control Arcade superior -->
        <g class="fr-float">
          <rect x="46" y="5" width="48" height="20" rx="8" fill="#1E1B4B" stroke="#22D3EE" stroke-width="2"/>
          <path d="M56 15 H64 M60 11 V19" stroke="#F472B6" stroke-width="2.6" stroke-linecap="round"/>
          <circle cx="78" cy="13" r="2.4" fill="#FACC15"/>
          <circle cx="84" cy="17" r="2.4" fill="#22D3EE"/>
        </g>
        <rect x="47" y="117" width="46" height="14" rx="5" fill="#1E1B4B" stroke="#EC4899" stroke-width="1.8"/>
        <text x="70" y="127" text-anchor="middle" font-family="monospace" font-size="8.5" font-weight="900" fill="#67E8F9">1UP PRO</text>
      `;
    } else if (id === 'frame-campus') {
      art = `
        <g class="fr-spin-slow">
          <ellipse cx="70" cy="70" rx="64" ry="50" fill="none" stroke="#34D399" stroke-width="2" transform="rotate(-32 70 70)"/>
          <circle cx="126" cy="40" r="3.6" fill="#A7F3D0"/>
        </g>
        <g class="fr-spin-rev">
          <ellipse cx="70" cy="70" rx="64" ry="50" fill="none" stroke="#38BDF8" stroke-width="2" transform="rotate(32 70 70)"/>
          <circle cx="14" cy="100" r="3.6" fill="#BAE6FD"/>
        </g>
        <circle cx="70" cy="70" r="52.5" fill="none" stroke="#064E3B" stroke-width="9.5"/>
        <circle cx="70" cy="70" r="52.5" fill="none" stroke="#10B981" stroke-width="4.5"/>
        <circle cx="70" cy="70" r="46.5" fill="none" stroke="#7DD3FC" stroke-width="2.4"/>
        <!-- Cubo 3D e insignia FIE arriba -->
        <g class="fr-float">
          <polygon points="70,4 85,12 85,25 70,32 55,25 55,12" fill="#065F46" stroke="#A7F3D0" stroke-width="2"/>
          <path d="M55 12 L70 19 L85 12 M70 19 V32" fill="none" stroke="#38BDF8" stroke-width="1.8"/>
        </g>
        <rect x="46" y="117" width="48" height="14" rx="7" fill="#064E3B" stroke="#34D399" stroke-width="1.8"/>
        <text x="70" y="127" text-anchor="middle" font-family="Segoe UI,sans-serif" font-size="8.5" font-weight="900" fill="#E0F2FE">FIE 3D</text>
      `;
    } else if (id === 'frame-all-modules') {
      const gems = [
        ['#F59E0B', 0], ['#14B8A6', 60], ['#8B5CF6', 120],
        ['#3B82F6', 180], ['#22C55E', 240], ['#F43F5E', 300]
      ].map(([col, deg]) => (
        `<circle cx="70" cy="12" r="4.8" fill="${col}" stroke="#FFFFFF" stroke-width="1.6" transform="rotate(${deg} 70 70)"/>`
      )).join('');
      art = `
        <circle class="fr-spin-slow fr-dash-flow" cx="70" cy="70" r="59.5" fill="none" stroke="#A3E635" stroke-width="2.2" stroke-dasharray="14 6"/>
        <circle cx="70" cy="70" r="52.5" fill="none" stroke="#14532D" stroke-width="10"/>
        <circle cx="70" cy="70" r="52.5" fill="none" stroke="#64B816" stroke-width="5"/>
        <circle cx="70" cy="70" r="46.5" fill="none" stroke="#FDE047" stroke-width="2.4"/>
        <g class="fr-spin-slow">${gems}</g>
        <g class="fr-float">
          <polygon points="70,3 92,12 70,21 48,12" fill="#166534" stroke="#FDE047" stroke-width="2" stroke-linejoin="round"/>
          <path d="M57 16 V23 Q70 28 83 23 V16" fill="#15803D" stroke="#FDE047" stroke-width="1.6"/>
        </g>
        <rect x="44" y="117" width="52" height="15" rx="7.5" fill="#14532D" stroke="#FDE047" stroke-width="2"/>
        <text x="70" y="128" text-anchor="middle" font-family="Segoe UI,sans-serif" font-size="8.5" font-weight="900" fill="#FEF08A">24/24</text>
      `;
    } else if (id === 'frame-xp10k') {
      art = `
        <circle class="fr-spin-fast" cx="70" cy="70" r="61" fill="none" stroke="#FDE047" stroke-width="2.4" stroke-dasharray="16 8 4 8"/>
        <circle class="fr-spin-rev" cx="70" cy="70" r="57.5" fill="none" stroke="#C084FC" stroke-width="2.2" stroke-dasharray="10 10"/>
        <circle cx="70" cy="70" r="52.5" fill="none" stroke="#78350F" stroke-width="10"/>
        <circle cx="70" cy="70" r="52.5" fill="none" stroke="#F59E0B" stroke-width="5.5"/>
        <circle cx="70" cy="70" r="46.5" fill="none" stroke="#FEF08A" stroke-width="2.6"/>
        <!-- Alas de energía prismáticas -->
        <g class="fr-pulse">
          <path d="M21 42 L3 30 L12 52 L2 63 L14 73 L4 87 L21 93 Z" fill="#C084FC" stroke="#FEF08A" stroke-width="1.6" stroke-linejoin="round"/>
          <path d="M119 42 L137 30 L128 52 L138 63 L126 73 L136 87 L119 93 Z" fill="#C084FC" stroke="#FEF08A" stroke-width="1.6" stroke-linejoin="round"/>
        </g>
        <!-- Corona real 10K animada -->
        <g class="fr-float">
          <path d="M48 22 L52 6 L63 14 L70 3 L77 14 L88 6 L92 22 Z" fill="#FACC15" stroke="#78350F" stroke-width="2" stroke-linejoin="round"/>
          <circle cx="70" cy="15" r="2.8" fill="#A855F7"/>
          <circle cx="57" cy="16" r="2.2" fill="#38BDF8"/>
          <circle cx="83" cy="16" r="2.2" fill="#38BDF8"/>
        </g>
        <!-- Estrellas destellantes -->
        <circle class="fr-spark" cx="28" cy="20" r="3" fill="#FEF08A"/>
        <circle class="fr-spark fr-spark-d2" cx="112" cy="20" r="3" fill="#E879F9"/>
        <circle class="fr-spark fr-spark-d3" cx="28" cy="120" r="3" fill="#38BDF8"/>
        <circle class="fr-spark" cx="112" cy="120" r="3" fill="#FEF08A"/>
        <rect x="44" y="116" width="52" height="16" rx="8" fill="#451A03" stroke="#FACC15" stroke-width="2"/>
        <text x="70" y="127.5" text-anchor="middle" font-family="Segoe UI,sans-serif" font-size="9" font-weight="900" fill="#FEF08A">10K PRO</text>
      `;
    } else {
      art = `
        <circle cx="70" cy="70" r="48.5" fill="none" stroke="#C5D4BE" stroke-width="3.6"/>
        <circle cx="70" cy="70" r="50.8" fill="none" stroke="#EFF5EC" stroke-width="1.4"/>
      `;
    }

    return `<svg class="avatar-frame-svg" viewBox="0 0 140 140" aria-hidden="true">${art}</svg>`;
  }

  function renderFramedAvatar(avatarOrId, avatarSize = 46, frameOrId = 'frame-none', customPhotoUrl = null, extraClass = '') {
    const fr = typeof frameOrId === 'string'
      ? (AVATAR_FRAMES.find((f) => f.id === frameOrId) || AVATAR_FRAMES[0])
      : (frameOrId || AVATAR_FRAMES[0]);
    const frameSize = Math.round(avatarSize * 1.54);
    const portraitHtml = getAvatarSVG(avatarOrId, avatarSize, customPhotoUrl);
    return `<span class="avatar-frame-wrap ${fr.cssClass} ${extraClass}" style="--avatar-size:${avatarSize}px; --frame-size:${frameSize}px; width:${frameSize}px; height:${frameSize}px;"><span class="avatar-frame-inner" style="width:${avatarSize}px; height:${avatarSize}px;">${portraitHtml}</span>${getFrameOverlaySVG(fr)}</span>`;
  }

  // Derivación criptográfica local con sal (Web Crypto API) - RNF04
  const SECURITY_QUESTIONS = [
    '¿Cómo se llamaba tu primera mascota?',
    '¿En qué ciudad o cantón naciste?',
    '¿Cuál es tu videojuego o película favorita?',
    '¿Cuál era el apodo de tu mejor amigo/a de infancia?',
    '¿Cuál es tu materia tecnológica favorita?'
  ];

  const COMMON_WEAK_PASSWORDS = new Set([
    '1234', '12345', '123456', '1234567', '12345678', '123456789', '1234567890',
    'password', 'contraseña', 'contrasena', 'clave', 'admin', 'qwerty', 'asdfgh',
    'zxcvbn', '000000', '111111', 'tiquest', 'explorador', 'abc123', 'abcdef'
  ]);

  function normalizeRecoveryAnswer(ans) {
    return String(ans || '').trim().toLowerCase().replace(/\s+/g, ' ');
  }

  function evaluatePasswordStrength(password) {
    const pw = String(password || '');
    if (!pw.length) {
      return {
        level: 'Sin clave',
        key: 'empty',
        tier: 0,
        percent: 0,
        color: '#94A3B8',
        validMin: true,
        checks: { min6: false, min8: false, min12: false, upperLower: false, number: false, symbol: false, notCommon: true },
        feedback: 'Si creas clave, te mostraremos su nivel de seguridad (Leve a Fuerte).'
      };
    }

    const lower = pw.toLowerCase();
    const hasLower = /[a-zñáéíóúü]/.test(pw);
    const hasUpper = /[A-ZÑÁÉÍÓÚÜ]/.test(pw);
    const hasUpperLower = hasLower && hasUpper;
    const hasNumber = /\d/.test(pw);
    const hasSymbol = /[^A-Za-z0-9ñÑáéíóúÁÉÍÓÚüÜ\s]/.test(pw);
    const notCommon = !COMMON_WEAK_PASSWORDS.has(lower) && !/^(.)\1+$/.test(pw);
    const min6 = pw.length >= 6;
    const min8 = pw.length >= 8;
    const min12 = pw.length >= 12;
    const classes = [hasLower, hasUpper, hasNumber, hasSymbol].filter(Boolean).length;

    let tier = 1;
    let level = 'Leve';
    let key = 'leve';
    let percent = 20;
    let color = '#DC2626';
    let feedback = 'Nivel Leve: muy fácil de adivinar. Usa al menos 6-8 caracteres y combina letras con números.';

    if (!min6 || !notCommon || (pw.length < 8 && classes <= 1)) {
      tier = 1;
    } else if (pw.length < 8 || classes === 1 || (pw.length < 9 && classes === 2 && !hasSymbol)) {
      tier = 2;
      level = 'Bajo';
      key = 'bajo';
      percent = 40;
      color = '#EA580C';
      feedback = 'Nivel Bajo: llega a 8+ caracteres y mezcla mayúsculas, números o símbolos.';
    } else if ((pw.length < 10 && classes < 4) || (pw.length >= 10 && classes === 2)) {
      tier = 3;
      level = 'Alto';
      key = 'alto';
      percent = 60;
      color = '#D97706';
      feedback = 'Nivel Alto: buena base. Agrega un símbolo (!@#$) o hazla de 10+ caracteres para pasar a Elevado.';
    } else if (pw.length < 12 || classes < 4) {
      tier = 4;
      level = 'Elevado';
      key = 'elevado';
      percent = 82;
      color = '#0D9488';
      feedback = 'Nivel Elevado: ¡muy segura! Con 12+ caracteres y los 4 tipos llegará a Fuerte.';
    } else {
      tier = 5;
      level = 'Fuerte';
      key = 'fuerte';
      percent = 100;
      color = '#16A34A';
      feedback = 'Nivel Fuerte: protección máxima frente a intentos de adivinado o fuerza bruta.';
    }

    return {
      level,
      key,
      tier,
      percent,
      color,
      validMin: min6,
      checks: { min6, min8, min12, upperLower: hasUpperLower, number: hasNumber, symbol: hasSymbol, notCommon },
      feedback
    };
  }

  async function hashPasswordWithSalt(password, saltHex) {
    const salt = saltHex || generateSaltHex();
    const input = `${salt}::${password}`;
    try {
      if (window.crypto && window.crypto.subtle) {
        const enc = new TextEncoder();
        const keyMat = await window.crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
        const saltBytes = hexToBytes(salt);
        const derived = await window.crypto.subtle.deriveBits(
          { name: 'PBKDF2', salt: saltBytes, iterations: 12000, hash: 'SHA-256' },
          keyMat,
          256
        );
        return { salt, hash: bytesToHex(new Uint8Array(derived)), alg: 'PBKDF2-SHA256' };
      }
    } catch (e) {
      // Fallback determinístico con sal si crypto.subtle no está disponible en file:// sin origen seguro
    }
    let h1 = 0x811c9dc5;
    for (let i = 0; i < input.length; i++) {
      h1 ^= input.charCodeAt(i);
      h1 = Math.imul(h1, 0x01000193);
    }
    return { salt, hash: (h1 >>> 0).toString(16).padStart(8, '0'), alg: 'FNV1a-Salted' };
  }

  function generateSaltHex() {
    const bytes = new Uint8Array(16);
    if (window.crypto && window.crypto.getRandomValues) {
      window.crypto.getRandomValues(bytes);
    } else {
      for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
    }
    return bytesToHex(bytes);
  }

  function bytesToHex(bytes) {
    return Array.from(bytes).map((b) => b.toString(16).padStart(2, '0')).join('');
  }

  function hexToBytes(hex) {
    const out = new Uint8Array(hex.length / 2);
    for (let i = 0; i < out.length; i++) {
      out[i] = parseInt(hex.substr(i * 2, 2), 16) || 0;
    }
    return out;
  }

  class Gamification {
    constructor() {
      this.profiles = {};
      this.activeProfileName = null;

      this._suppressEvents = false;
      this._loadAllData();
      this._seedDataIfEmpty();
      this.migrateAllProfiles();

      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
          this.ensureJonathanMasterProfileOnce();
          this.updateHeaderUI();
        });
      } else {
        this.ensureJonathanMasterProfileOnce();
        this.updateHeaderUI();
      }
    }

    _dispatch(eventName, detail) {
      if (this._suppressEvents) return;
      try {
        document.dispatchEvent(new CustomEvent(eventName, { detail, bubbles: true }));
      } catch (e) {
        console.warn(`Error al disparar evento ${eventName}:`, e);
      }
    }

    _loadAllData() {
      try {
        const rawProfiles = localStorage.getItem(STORAGE_KEY_PROFILES);
        this.profiles = rawProfiles ? JSON.parse(rawProfiles) : {};
      } catch (e) {
        this.profiles = {};
      }
      try {
        this.activeProfileName = localStorage.getItem(STORAGE_KEY_ACTIVE) || null;
      } catch (e) {
        this.activeProfileName = null;
      }
    }

    _saveAllData() {
      try {
        localStorage.setItem(STORAGE_KEY_SCHEMA, String(SCHEMA_VERSION));
        localStorage.setItem(STORAGE_KEY_PROFILES, JSON.stringify(this.profiles));
        if (this.activeProfileName) {
          localStorage.setItem(STORAGE_KEY_ACTIVE, this.activeProfileName);
        } else {
          localStorage.removeItem(STORAGE_KEY_ACTIVE);
        }
      } catch (e) {
        console.error('Error guardando datos de gamificación:', e);
      }
    }

    _createEmptyProfileShape(name, avatarId = 'atlas', isGuest = false) {
      const now = new Date().toISOString();
      return {
        name,
        avatarId,
        customAvatarDataUrl: null,
        equippedFrame: 'frame-none',
        unlockedFrames: ['frame-none'],
        isGuest,
        auth: null, // { salt, hash, alg } - nunca contraseña en texto plano
        recovery: null, // { question, salt, hash, alg } - pregunta opcional de recuperación
        xp: 0,
        preferredLevel: 'Novato',
        badges: [],
        completedMinigames: [],
        completedQuests: [],
        exploredAR: [],
        exploredVR: [],
        exploredMuseum: [],
        activities: {}, // { [id]: { bestScore, maxScore, xpEarned, passed, attempts, lastAttemptAt, evidence } }
        moduleProgress: {}, // { [moduleId]: { lessonsRead: [], quizBestPct: 0, quizPassed: false, practicePassed: false, status: 'available', attempts: [] } }
        legacyHistory: [], // marcas de juegos retirados conservadas sin duplicar ni contar como módulos nuevos
        schemaVersion: SCHEMA_VERSION,
        createdAt: now,
        lastPlayed: now
      };
    }

    _seedDataIfEmpty() {
      if (Object.keys(this.profiles).length === 0) {
        const now = new Date().toISOString();
        const explorer = this._createEmptyProfileShape('Explorador', 'atlas', true);
        explorer.xp = 0;

        const adaSeed = this._createEmptyProfileShape('Ada L.', 'ada', false);
        adaSeed.xp = 940;
        adaSeed.badges = ['quest1-master'];
        adaSeed.unlockedFrames = ['frame-none', 'frame-terminal'];
        adaSeed.equippedFrame = 'frame-terminal';
        adaSeed.completedQuests = ['quest-1'];
        adaSeed.exploredAR = ['model-1-hotspot-1', 'model-2-hotspot-1'];
        adaSeed.lastPlayed = now;

        const alanSeed = this._createEmptyProfileShape('Alan T.', 'cipher', false);
        alanSeed.xp = 720;
        alanSeed.badges = ['ar-architect'];
        alanSeed.unlockedFrames = ['frame-none', 'frame-escudo'];
        alanSeed.equippedFrame = 'frame-escudo';
        alanSeed.exploredAR = ['model-1-hotspot-1', 'model-2-hotspot-1', 'model-3-hotspot-1'];
        alanSeed.lastPlayed = now;

        const graceSeed = this._createEmptyProfileShape('Grace H.', 'kernel', false);
        graceSeed.xp = 560;
        graceSeed.badges = ['vr-explorer'];
        graceSeed.unlockedFrames = ['frame-none', 'frame-circuitos'];
        graceSeed.equippedFrame = 'frame-circuitos';
        graceSeed.exploredVR = ['hotspot-1', 'hotspot-2', 'hotspot-3', 'hotspot-4', 'hotspot-5'];
        graceSeed.lastPlayed = now;

        this.profiles = {
          'Explorador': explorer,
          'Ada L.': adaSeed,
          'Alan T.': alanSeed,
          'Grace H.': graceSeed
        };
        this.activeProfileName = 'Explorador';
        this._saveAllData();
      }

      if (!this.activeProfileName || !this.profiles[this.activeProfileName]) {
        const names = Object.keys(this.profiles);
        if (names.length > 0) {
          this.activeProfileName = names[0];
          this._saveAllData();
        }
      }
    }

    /**
     * Migración repetible e idempotente (RF14, RNF06, Sec 15.2)
     */
    migrateAllProfiles() {
      let changed = false;
      Object.keys(this.profiles).forEach((key) => {
        const p = this.profiles[key];
        if (!p) return;

        if (!p.avatarId) {
          p.avatarId = 'atlas';
          changed = true;
        }
        if (p.customAvatarDataUrl === undefined) {
          p.customAvatarDataUrl = null;
          changed = true;
        }
        if (p.recovery === undefined) {
          p.recovery = null;
          changed = true;
        }
        if (!Array.isArray(p.unlockedFrames)) {
          p.unlockedFrames = ['frame-none'];
          changed = true;
        }
        if (!p.equippedFrame || !p.unlockedFrames.includes(p.equippedFrame)) {
          p.equippedFrame = 'frame-none';
          changed = true;
        }
        if (!p.activities || typeof p.activities !== 'object') {
          p.activities = {};
          changed = true;
        }
        if (!p.moduleProgress || typeof p.moduleProgress !== 'object') {
          p.moduleProgress = {};
          changed = true;
        }
        if (!Array.isArray(p.exploredMuseum)) {
          p.exploredMuseum = [];
          changed = true;
        }
        if (!Array.isArray(p.legacyHistory)) {
          p.legacyHistory = [];
          changed = true;
        }

        // Migrar nivel antiguo (Fácil/Mediano/Difícil/Profesional -> Novato/Intermedio/Avanzado/Experto)
        if (p.preferredLevel && LEVEL_MIGRATION_MAP[p.preferredLevel]) {
          p.preferredLevel = LEVEL_MIGRATION_MAP[p.preferredLevel];
          changed = true;
        } else if (!p.preferredLevel) {
          p.preferredLevel = 'Novato';
          changed = true;
        }

        // Archivar juegos retirados sin perder XP previo ni contarlos como módulos nuevos
        if (Array.isArray(p.completedMinigames)) {
          const retained = [];
          p.completedMinigames.forEach((gid) => {
            if (RETIRED_GAME_IDS.includes(gid)) {
              const alreadyArchived = p.legacyHistory.some((item) => item.id === gid);
              if (!alreadyArchived) {
                p.legacyHistory.push({
                  id: gid,
                  title: gid === 'game-2' || gid === 'minigame-2'
                    ? 'Melodía Binaria (retirado)'
                    : gid === 'game-3' || gid === 'minigame-3'
                      ? 'Une Hardware y Función (retirado)'
                      : 'Tejiendo la Red (sustituido por Mini Simulador Cisco)',
                  archivedAt: new Date().toISOString()
                });
              }
              changed = true;
            } else if (!retained.includes(gid)) {
              retained.push(gid);
            }
          });
          p.completedMinigames = retained;
        }

        // Eliminar cualquier clave insegura heredada si existiera
        if (Object.prototype.hasOwnProperty.call(p, 'password')) {
          delete p.password;
          changed = true;
        }

        if (p.schemaVersion !== SCHEMA_VERSION) {
          p.schemaVersion = SCHEMA_VERSION;
          changed = true;
        }
      });

      if (changed) this._saveAllData();
    }

    /* =========================================================================
       CATÁLOGOS DE AVATARES Y MARCOS
       ========================================================================= */
    getAvatars() { return AVATARS; }
    getAvatarById(id) { return AVATARS.find((a) => a.id === id) || AVATARS[8]; }
    getAvatarSVG(avatarOrId, size = 46, customPhotoUrl = null) { return getAvatarSVG(avatarOrId, size, customPhotoUrl); }
    getFrameOverlaySVG(frameOrId) { return getFrameOverlaySVG(frameOrId); }
    renderFramedAvatar(avatarOrId, avatarSize = 46, frameOrId = 'frame-none', customPhotoUrl = null, extraClass = '') {
      return renderFramedAvatar(avatarOrId, avatarSize, frameOrId, customPhotoUrl, extraClass);
    }
    getFrameDefinitions() { return AVATAR_FRAMES; }
    getFrameById(id) { return AVATAR_FRAMES.find((f) => f.id === id) || AVATAR_FRAMES[0]; }

    /* =========================================================================
       GESTIÓN DE CUENTAS, CONTRASEÑAS SEGURAS Y RECUPERACIÓN LOCAL
       ========================================================================= */
    getSecurityQuestions() { return SECURITY_QUESTIONS; }
    evaluatePasswordStrength(password) { return evaluatePasswordStrength(password); }

    async createAccount({ name, avatarId = 'atlas', password = '', customAvatarDataUrl = null, securityQuestion = '', securityAnswer = '' }) {
      const cleanName = (name || '').trim();
      if (!cleanName) throw new Error('Ingresa un nombre de usuario.');
      if (this.profiles[cleanName]) {
        throw new Error('Ya existe un perfil local con ese nombre. Usa la pestaña "Entrar".');
      }

      const cleanPass = String(password || '').trim();
      const profile = this._createEmptyProfileShape(cleanName, avatarId, !cleanPass);
      if (customAvatarDataUrl && typeof customAvatarDataUrl === 'string' && customAvatarDataUrl.startsWith('data:image/')) {
        profile.customAvatarDataUrl = customAvatarDataUrl;
      }
      if (cleanPass.length > 0) {
        const evalRes = evaluatePasswordStrength(cleanPass);
        if (!evalRes.validMin) {
          throw new Error('La contraseña debe tener al menos 6 caracteres para proteger tu cuenta.');
        }
        profile.auth = await hashPasswordWithSalt(cleanPass);
        profile.isGuest = false;
      }

      const cleanQ = String(securityQuestion || '').trim();
      const cleanA = normalizeRecoveryAnswer(securityAnswer);
      if (cleanQ || cleanA) {
        if (!cleanQ || cleanQ.length < 5) {
          throw new Error('Escribe o elige una pregunta de recuperación válida.');
        }
        if (!cleanA || cleanA.length < 2) {
          throw new Error('Ingresa una respuesta secreta de al menos 2 caracteres para tu pregunta de recuperación.');
        }
        const hashedAns = await hashPasswordWithSalt(cleanA);
        profile.recovery = {
          question: cleanQ,
          salt: hashedAns.salt,
          hash: hashedAns.hash,
          alg: hashedAns.alg
        };
      }

      this.profiles[cleanName] = profile;
      this.activeProfileName = cleanName;
      this._saveAllData();
      this._dispatch('tiquest:profile-changed', { profile });
      this.updateHeaderUI();
      return profile;
    }

    async authenticate(name, password = '') {
      const cleanName = (name || '').trim();
      const profile = this.profiles[cleanName];
      if (!profile) {
        return { ok: false, reason: 'No existe ese perfil en este navegador.' };
      }

      if (profile.auth && profile.auth.hash) {
        if (!password || !password.trim()) {
          return { ok: false, reason: 'Este perfil requiere su contraseña.' };
        }
        const check = await hashPasswordWithSalt(password.trim(), profile.auth.salt);
        if (check.hash !== profile.auth.hash) {
          return { ok: false, reason: 'Contraseña incorrecta. Verifica o usa tu pregunta de recuperación.' };
        }
      }

      this.setActiveProfile(cleanName);
      return { ok: true, profile };
    }

    getRecoveryInfo(name) {
      const cleanName = (name || '').trim();
      const profile = this.profiles[cleanName];
      if (!profile) {
        return { exists: false, hasAuth: false, hasRecovery: false, question: '' };
      }
      return {
        exists: true,
        hasAuth: Boolean(profile.auth && profile.auth.hash),
        hasRecovery: Boolean(profile.recovery && profile.recovery.hash && profile.recovery.question),
        question: profile.recovery ? profile.recovery.question : ''
      };
    }

    async recoverPasswordWithAnswer(name, answer, newPassword) {
      const cleanName = (name || '').trim();
      const profile = this.profiles[cleanName];
      if (!profile) throw new Error('No se encontró ese usuario en este navegador.');
      if (!profile.recovery || !profile.recovery.hash) {
        throw new Error('Esta cuenta no registró una pregunta de recuperación opcional.');
      }
      const normAns = normalizeRecoveryAnswer(answer);
      if (!normAns) throw new Error('Ingresa la respuesta a tu pregunta de recuperación.');

      const check = await hashPasswordWithSalt(normAns, profile.recovery.salt);
      if (check.hash !== profile.recovery.hash) {
        throw new Error('La respuesta de recuperación no coincide.');
      }

      const cleanNew = String(newPassword || '').trim();
      const evalRes = evaluatePasswordStrength(cleanNew);
      if (!evalRes.validMin) {
        throw new Error('La nueva contraseña debe tener al menos 6 caracteres.');
      }

      profile.auth = await hashPasswordWithSalt(cleanNew);
      profile.isGuest = false;
      profile.lastPlayed = new Date().toISOString();
      this.activeProfileName = cleanName;
      this._saveAllData();
      this._dispatch('tiquest:profile-changed', { profile });
      this.updateHeaderUI();
      return profile;
    }

    async updateAccountSecurity({ currentPassword = '', newPassword = '', securityQuestion = '', securityAnswer = '', removeRecovery = false }) {
      const profile = this.getProfile();
      if (profile.auth && profile.auth.hash) {
        if (!currentPassword || !currentPassword.trim()) {
          throw new Error('Ingresa tu contraseña actual para autorizar el cambio.');
        }
        const check = await hashPasswordWithSalt(currentPassword.trim(), profile.auth.salt);
        if (check.hash !== profile.auth.hash) {
          throw new Error('La contraseña actual no es correcta.');
        }
      }

      const cleanNew = String(newPassword || '').trim();
      let changedPassword = false;
      let changedRecovery = false;

      if (cleanNew.length > 0) {
        const evalRes = evaluatePasswordStrength(cleanNew);
        if (!evalRes.validMin) {
          throw new Error('La nueva contraseña debe tener al menos 6 caracteres.');
        }
        profile.auth = await hashPasswordWithSalt(cleanNew);
        profile.isGuest = false;
        changedPassword = true;
      }

      if (removeRecovery) {
        profile.recovery = null;
        changedRecovery = true;
      } else {
        const cleanQ = String(securityQuestion || '').trim();
        const cleanA = normalizeRecoveryAnswer(securityAnswer);
        if (cleanQ || cleanA) {
          if (!cleanQ || cleanQ.length < 5) {
            throw new Error('Selecciona o escribe una pregunta de recuperación válida.');
          }
          if (!cleanA || cleanA.length < 2) {
            throw new Error('Escribe una respuesta secreta de al menos 2 caracteres.');
          }
          const hashedAns = await hashPasswordWithSalt(cleanA);
          profile.recovery = {
            question: cleanQ,
            salt: hashedAns.salt,
            hash: hashedAns.hash,
            alg: hashedAns.alg
          };
          changedRecovery = true;
        }
      }

      if (!changedPassword && !changedRecovery) {
        throw new Error('No ingresaste una nueva contraseña ni cambios en la pregunta de recuperación.');
      }

      profile.lastPlayed = new Date().toISOString();
      this._saveAllData();
      this._dispatch('tiquest:profile-changed', { profile });
      this.updateHeaderUI();
      return { profile, changedPassword, changedRecovery };
    }

    createProfile(name, avatarId = 'atlas') {
      const cleanName = (name || '').trim();
      if (!cleanName) throw new Error('El nombre de perfil no puede estar vacío');
      if (this.profiles[cleanName]) {
        this.setActiveProfile(cleanName);
        return this.profiles[cleanName];
      }
      const newProfile = this._createEmptyProfileShape(cleanName, avatarId, true);
      this.profiles[cleanName] = newProfile;
      this.activeProfileName = cleanName;
      this._saveAllData();
      this._dispatch('tiquest:profile-changed', { profile: newProfile });
      this.updateHeaderUI();
      return newProfile;
    }

    loadProfile(name) {
      if (this.profiles[name]) {
        this.setActiveProfile(name);
        return this.profiles[name];
      }
      return null;
    }

    getProfile() {
      if (!this.activeProfileName || !this.profiles[this.activeProfileName]) {
        const names = Object.keys(this.profiles);
        if (names.length > 0) {
          this.activeProfileName = names[0];
        } else {
          return this.createProfile('Explorador', 'atlas');
        }
      }
      return this.profiles[this.activeProfileName];
    }

    getProfileNames() {
      return Object.keys(this.profiles);
    }

    setActiveProfile(name) {
      if (this.profiles[name]) {
        this.activeProfileName = name;
        this.profiles[name].lastPlayed = new Date().toISOString();
        this._saveAllData();
        this._dispatch('tiquest:profile-changed', { profile: this.profiles[name] });
        this.updateHeaderUI();
        return true;
      }
      return false;
    }

    setPreferredLevel(level) {
      const normalized = LEVEL_MIGRATION_MAP[level] || level;
      if (['Novato', 'Intermedio', 'Avanzado', 'Experto'].includes(normalized)) {
        const p = this.getProfile();
        p.preferredLevel = normalized;
        this._saveAllData();
      }
    }

    getPreferredLevel() {
      const p = this.getProfile();
      return LEVEL_MIGRATION_MAP[p.preferredLevel] || p.preferredLevel || 'Novato';
    }

    setAvatar(avatarId) {
      const p = this.getProfile();
      if (AVATARS.some((a) => a.id === avatarId)) {
        p.avatarId = avatarId;
        p.customAvatarDataUrl = null;
        this._saveAllData();
        this._dispatch('tiquest:profile-changed', { profile: p });
        this.updateHeaderUI();
      }
    }

    setCustomAvatarPhoto(dataUrl) {
      if (!dataUrl || typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/')) return false;
      const p = this.getProfile();
      p.customAvatarDataUrl = dataUrl;
      this._saveAllData();
      this._dispatch('tiquest:profile-changed', { profile: p });
      this.updateHeaderUI();
      return true;
    }

    clearCustomAvatarPhoto() {
      const p = this.getProfile();
      p.customAvatarDataUrl = null;
      this._saveAllData();
      this._dispatch('tiquest:profile-changed', { profile: p });
      this.updateHeaderUI();
    }

    equipFrame(frameId) {
      const p = this.getProfile();
      if (Array.isArray(p.unlockedFrames) && p.unlockedFrames.includes(frameId)) {
        p.equippedFrame = frameId;
        this._saveAllData();
        this._dispatch('tiquest:profile-changed', { profile: p });
        this.updateHeaderUI();
        return true;
      }
      return false;
    }

    unlockFrame(frameId, reason = '') {
      const frame = this.getFrameById(frameId);
      if (!frame || frame.id === 'frame-none') return false;
      const p = this.getProfile();
      p.unlockedFrames = p.unlockedFrames || ['frame-none'];
      if (!p.unlockedFrames.includes(frameId)) {
        p.unlockedFrames.push(frameId);
        this._saveAllData();
        if (!this._suppressEvents && window.TIQuest?.audio?.playEffect) {
          window.TIQuest.audio.playEffect('level-up');
        }
        this._dispatch('tiquest:achievement', {
          kind: 'frame',
          frameId: frame.id,
          kicker: '✨ MARCO DESBLOQUEADO',
          title: frame.name,
          description: reason || frame.ruleText,
          icon: '🖼️',
          actionLabel: 'Equipar ahora'
        });
        this.updateHeaderUI();
        return true;
      }
      return false;
    }

    deleteProfile(name) {
      if (this.profiles[name]) {
        delete this.profiles[name];
        if (this.activeProfileName === name) {
          const names = Object.keys(this.profiles);
          this.activeProfileName = names.length > 0 ? names[0] : null;
        }
        this._saveAllData();
        this._seedDataIfEmpty();
        this._dispatch('tiquest:profile-changed', { profile: this.getProfile() });
        this.updateHeaderUI();
        return true;
      }
      return false;
    }

    /* =========================================================================
       RECOMPENSAS IDEMPOTENTES Y MEJORES MARCAS (RF06, RF13, PV-02)
       ========================================================================= */
    recordActivityResult({
      id,
      type = 'minigame',
      score = 0,
      maxScore = 100,
      xpCap = 150,
      passed = true,
      isPractice = false,
      title = '',
      evidence = null
    }) {
      if (!id) return { xpAwarded: 0, improved: false, bestScore: 0 };
      const profile = this.getProfile();
      profile.activities = profile.activities || {};

      const existing = profile.activities[id] || {
        type,
        bestScore: 0,
        maxScore,
        xpEarned: 0,
        replayXpEarned: 0,
        replayBonusesUsed: 0,
        passed: false,
        attempts: 0,
        lastAttemptAt: null,
        evidence: null
      };

      existing.attempts += 1;
      existing.lastAttemptAt = new Date().toISOString();
      existing.maxScore = Math.max(existing.maxScore || 0, maxScore || 0);
      if (typeof existing.replayBonusesUsed !== 'number') existing.replayBonusesUsed = 0;
      if (typeof existing.replayXpEarned !== 'number') existing.replayXpEarned = 0;

      let xpDelta = 0;
      let replayBonus = 0;
      let improved = false;
      let replayLimitReached = false;
      let rewardStatusText = '';

      if (!isPractice) {
        const wasAlreadyPassed = Boolean(existing.passed);
        if (score > existing.bestScore) {
          existing.bestScore = score;
          improved = true;
        }
        const ratio = maxScore > 0 ? Math.min(1, Math.max(0, score / maxScore)) : 1;
        if (passed) {
          existing.passed = true;
          const earnedTarget = Math.max(15, Math.round(xpCap * ratio));
          if (earnedTarget > existing.xpEarned) {
            xpDelta = earnedTarget - existing.xpEarned;
            existing.xpEarned = earnedTarget;
            rewardStatusText = wasAlreadyPassed ? '¡Nuevo récord personal!' : '¡Primera victoria!';
          } else if (wasAlreadyPassed && ratio >= 0.7) {
            if (existing.replayBonusesUsed < MAX_REPLAY_BONUSES) {
              existing.replayBonusesUsed += 1;
              replayBonus = REPLAY_BONUS_XP;
              xpDelta = replayBonus;
              existing.replayXpEarned += replayBonus;
              rewardStatusText = `Bono de repaso (${existing.replayBonusesUsed}/${MAX_REPLAY_BONUSES})`;
            } else {
              replayLimitReached = true;
              rewardStatusText = `Maestría completa · Límite de repasos (${MAX_REPLAY_BONUSES}/${MAX_REPLAY_BONUSES}) alcanzado`;
            }
          } else if (wasAlreadyPassed) {
            rewardStatusText = 'Aprueba con ≥70% en repaso para ganar bono (si quedan disponibles)';
          }
        } else {
          rewardStatusText = 'Intento no aprobado (0 pts)';
        }
        if (evidence) existing.evidence = evidence;
      } else {
        rewardStatusText = 'Modo práctica libre (0 pts)';
      }

      profile.activities[id] = existing;
      this._saveAllData();

      if (xpDelta > 0) {
        const reasonTag = replayBonus > 0
          ? `Bono repaso (${existing.replayBonusesUsed}/${MAX_REPLAY_BONUSES})`
          : (improved ? 'Nuevo récord' : 'Completado');
        this.addXP(xpDelta, title ? `${title} · ${reasonTag}` : reasonTag);
      } else {
        this.updateHeaderUI();
      }

      if (passed && !isPractice && type === 'minigame') {
        this.markMinigameCompleted(id);
      }

      this.evaluateFrameUnlocks();
      return {
        xpAwarded: xpDelta,
        improved,
        bestScore: existing.bestScore,
        totalActivityXP: (existing.xpEarned || 0) + (existing.replayXpEarned || 0),
        attempts: existing.attempts,
        replayBonus,
        replayBonusesUsed: existing.replayBonusesUsed,
        maxReplayBonuses: MAX_REPLAY_BONUSES,
        replayLimitReached,
        rewardStatusText
      };
    }

    getScoringRulesSummary() {
      const p = this.getProfile();
      const acts = Object.values(p.activities || {});
      const mps = Object.values(p.moduleProgress || {});
      let lessonsXP = 0;
      let modulesXP = 0;
      mps.forEach((m) => {
        lessonsXP += Math.max(0, (m.lessonsRead || []).length * 15);
        if (m.quizBestPct) modulesXP += Math.round((m.quizBestPct / 100) * 95);
        if (m.practicePassed) modulesXP += 55;
      });
      const sumType = (types) => acts
        .filter((a) => types.includes(a.type))
        .reduce((acc, a) => acc + (a.xpEarned || 0) + (a.replayXpEarned || 0), 0);

      return {
        totalXP: p.xp || 0,
        maxReplayBonuses: MAX_REPLAY_BONUSES,
        replayBonusXP: REPLAY_BONUS_XP,
        breakdown: {
          teoria: lessonsXP + modulesXP,
          talleres: sumType(['lab', 'practice']),
          arcade: sumType(['minigame', 'quiz']),
          misiones: sumType(['quest']),
          exploracion: sumType(['campus-room', 'ar-quiz', 'capsule'])
        }
      };
    }

    getBestScore(activityId) {
      const p = this.getProfile();
      const rec = p.activities && p.activities[activityId];
      return rec ? rec.bestScore : null;
    }

    getActivityRecord(activityId) {
      const p = this.getProfile();
      return (p.activities && p.activities[activityId]) || null;
    }

    /* =========================================================================
       PROGRESO CURRICULAR (6 ÁREAS × 4 NIVELES)
       ========================================================================= */
    getModuleProgress(moduleId) {
      const p = this.getProfile();
      p.moduleProgress = p.moduleProgress || {};
      if (!p.moduleProgress[moduleId]) {
        p.moduleProgress[moduleId] = {
          lessonsRead: [],
          quizBestPct: 0,
          quizPassed: false,
          practicePassed: false,
          status: 'available',
          attempts: []
        };
      }
      return p.moduleProgress[moduleId];
    }

    _resolveModuleLevelKey(moduleId) {
      const m = String(moduleId || '').toLowerCase();
      if (m.includes('experto')) return 'experto';
      if (m.includes('avanzado')) return 'avanzado';
      if (m.includes('intermedio')) return 'intermedio';
      return 'novato';
    }

    markLessonRead(moduleId, lessonId) {
      const mp = this.getModuleProgress(moduleId);
      if (!mp.lessonsRead.includes(lessonId)) {
        mp.lessonsRead.push(lessonId);
        if (mp.status === 'available') mp.status = 'in_progress';
        this._saveAllData();
        this.addXP(15, `Lección completada (${lessonId})`);
      }
      return mp;
    }

    _formatModuleDisplayName(moduleId) {
      const m = String(moduleId || '').toLowerCase();
      const areaMap = {
        historia: 'Historia TI',
        hardware: 'Hardware',
        so: 'Sistemas Operativos',
        'sistemas-operativos': 'Sistemas Operativos',
        redes: 'Redes e Internet',
        prog: 'Programación',
        programacion: 'Programación',
        ciber: 'Ciberseguridad',
        ciberseguridad: 'Ciberseguridad'
      };
      const areaKey = Object.keys(areaMap).find((k) => m.startsWith(k));
      const area = areaKey ? areaMap[areaKey] : 'Módulo TI';
      const lvl = m.includes('experto') ? 'Experto' : m.includes('avanzado') ? 'Avanzado' : m.includes('intermedio') ? 'Intermedio' : 'Novato';
      return `${area} · Nivel ${lvl}`;
    }

    recordModuleQuizAttempt(moduleId, { pct, passed, timedOut = false, isPractice = false, threshold = 80 }) {
      const mp = this.getModuleProgress(moduleId);
      const wasApproved = mp.status === 'approved';
      mp.attempts = mp.attempts || [];
      mp.attempts.push({
        kind: isPractice ? 'practice' : 'evaluation',
        pct: timedOut ? 0 : pct,
        passed: timedOut ? false : passed,
        timedOut,
        date: new Date().toISOString()
      });

      const lvlKey = this._resolveModuleLevelKey(moduleId);
      const quizCap = MODULE_QUIZ_XP_BY_LEVEL[lvlKey] || 70;
      let xpDelta = 0;

      if (!isPractice && !timedOut) {
        const wasPassed = Boolean(mp.quizPassed);
        if (typeof mp.replayBonusesUsed !== 'number') mp.replayBonusesUsed = 0;

        if (pct > (mp.quizBestPct || 0)) {
          const prevBonus = wasPassed ? Math.round(((mp.quizBestPct || 0) / 100) * quizCap) : 0;
          const nextBonus = Math.round((pct / 100) * quizCap);
          if (passed) xpDelta = Math.max(0, nextBonus - prevBonus);
          mp.quizBestPct = pct;
        } else if (wasPassed && passed && pct >= threshold && mp.replayBonusesUsed < MAX_REPLAY_BONUSES) {
          mp.replayBonusesUsed += 1;
          xpDelta = REPLAY_BONUS_XP;
        }
        if (passed) {
          mp.quizPassed = true;
        }
      }

      if (mp.quizPassed && mp.practicePassed) {
        mp.status = 'approved';
      } else if (mp.lessonsRead.length > 0 && !mp.quizPassed) {
        mp.status = 'pending_eval';
      }

      this._saveAllData();
      if (xpDelta > 0) this.addXP(xpDelta, `Evaluación ${moduleId}`);
      if (!wasApproved && mp.status === 'approved') {
        this._dispatch('tiquest:achievement', {
          kind: 'module',
          moduleId,
          kicker: '🎓 MÓDULO COMPLETADO',
          title: this._formatModuleDisplayName(moduleId),
          description: 'Completaste evaluación y práctica vinculada.',
          icon: '📘'
        });
      }
      this.evaluateFrameUnlocks();
      return mp;
    }

    markModulePracticePassed(moduleId, scorePct = 100) {
      const mp = this.getModuleProgress(moduleId);
      const wasApproved = mp.status === 'approved';
      const firstPass = !mp.practicePassed;
      mp.practicePassed = true;
      if (mp.quizPassed && mp.practicePassed) {
        mp.status = 'approved';
      } else if (mp.status === 'available') {
        mp.status = 'in_progress';
      }
      this._saveAllData();
      if (firstPass) {
        const lvlKey = this._resolveModuleLevelKey(moduleId);
        const pracXP = MODULE_PRACTICE_XP_BY_LEVEL[lvlKey] || 40;
        this.addXP(pracXP, `Práctica vinculada aprobada (${moduleId})`);
      }
      if (!wasApproved && mp.status === 'approved') {
        this._dispatch('tiquest:achievement', {
          kind: 'module',
          moduleId,
          kicker: '🎓 MÓDULO COMPLETADO',
          title: this._formatModuleDisplayName(moduleId),
          description: 'Completaste evaluación y práctica vinculada.',
          icon: '📘'
        });
      }
      this.evaluateFrameUnlocks();
      return mp;
    }

    evaluateFrameUnlocks() {
      const p = this.getProfile();
      const curriculum = window.TIQuest && window.TIQuest.curriculum;
      const summary = (curriculum && typeof curriculum.getTopicCompletionSummary === 'function')
        ? curriculum.getTopicCompletionSummary(p)
        : null;

      if (summary) {
        // Historia -> frame-linea
        if (summary.historia && summary.historia.approvedCount >= 4) {
          this.unlockFrame('frame-linea');
        }
        // Hardware -> frame-circuitos + taller hardware
        if (summary.hardware && summary.hardware.approvedCount >= 4 && this.getActivityRecord('lab-hardware')?.passed) {
          this.unlockFrame('frame-circuitos');
        }
        // Sistemas operativos -> frame-ventanas
        if (summary['sistemas-operativos'] && summary['sistemas-operativos'].approvedCount >= 4) {
          this.unlockFrame('frame-ventanas');
        }
        // Redes -> frame-trama + cisco + rj45
        if (
          summary.redes &&
          summary.redes.approvedCount >= 4 &&
          this.getActivityRecord('lab-cisco')?.passed &&
          this.getActivityRecord('lab-rj45')?.passed
        ) {
          this.unlockFrame('frame-trama');
        }
        // Programación -> frame-terminal + code + bugs
        if (
          summary.programacion &&
          summary.programacion.approvedCount >= 4 &&
          this.getActivityRecord('lab-code')?.passed &&
          this.getActivityRecord('lab-bugs')?.passed
        ) {
          this.unlockFrame('frame-terminal');
        }
        // Ciberseguridad -> frame-escudo + fortaleza
        if (summary.ciberseguridad && summary.ciberseguridad.approvedCount >= 4 && this.getActivityRecord('lab-security')?.passed) {
          this.unlockFrame('frame-escudo');
        }

        const totalApproved = Object.values(summary).reduce((acc, t) => acc + (t.approvedCount || 0), 0);
        if (totalApproved >= 24) {
          this.unlockFrame('frame-all-modules', '¡Completaste los 24 módulos en las 6 áreas!');
        }

        const allSixStarted = Object.values(summary).every((t) => t.approvedCount >= 1);
        if (allSixStarted) {
          this.awardBadge('curriculum-scholar');
        }
      }

      // Hitos por XP, Museo, Arcade y Campus 3D / RA / RV
      const totalXP = p.xp || 0;
      const museumCount = Array.isArray(p.exploredMuseum) ? p.exploredMuseum.length : 0;
      const gamesCount = Array.isArray(p.completedMinigames) ? p.completedMinigames.length : 0;
      const badges = Array.isArray(p.badges) ? p.badges : [];
      const fieRoomsDone = Object.keys(p.activities || {}).filter((k) => k.startsWith('fie-aula-') && p.activities[k]?.passed).length;

      if (totalXP >= 2500 || museumCount >= 15) {
        this.unlockFrame('frame-frutiger');
      }
      if (totalXP >= 5000) {
        this.unlockFrame('frame-xp5k', '¡Alcanzaste los 5,000 puntos XP!');
      }
      if (totalXP >= 10000) {
        this.unlockFrame('frame-xp10k', '¡Alcanzaste la marca maestra de 10,000 puntos XP!');
      }
      if (gamesCount >= 5 || badges.includes('arcade-champion')) {
        this.unlockFrame('frame-arcade');
      }
      if (fieRoomsDone >= 6 || badges.includes('fie-campus') || (badges.includes('vr-explorer') && badges.includes('ar-architect'))) {
        this.unlockFrame('frame-campus');
      }
    }

    /* =========================================================================
       XP, RANGOS Y MEDALLAS
       ========================================================================= */
    addXP(amount, reason = '') {
      const profile = this.getProfile();
      const numAmount = Math.max(0, parseInt(amount, 10) || 0);
      if (numAmount === 0) return profile.xp;

      const oldXp = profile.xp || 0;
      const oldRankObj = this._getRankObject(oldXp);

      profile.xp = oldXp + numAmount;
      profile.lastPlayed = new Date().toISOString();
      this._saveAllData();

      const newRankObj = this._getRankObject(profile.xp);

      this._dispatch('tiquest:xp-added', {
        amount: numAmount,
        total: profile.xp,
        reason: reason || 'Actividad completada'
      });

      if (newRankObj.name !== oldRankObj.name) {
        if (!this._suppressEvents && window.TIQuest?.audio?.playEffect) {
          window.TIQuest.audio.playEffect('rank-up');
        }
        this._dispatch('tiquest:rank-up', {
          newRank: newRankObj.name,
          oldRank: oldRankObj.name,
          newRankIcon: newRankObj.icon
        });
      }

      this.evaluateFrameUnlocks();
      this.checkAchievements();
      this.updateHeaderUI();
      return profile.xp;
    }

    _getRankObject(xp) {
      const val = Math.max(0, xp || 0);
      for (const r of RANKS) {
        if (val >= r.min && val <= r.max) return r;
      }
      return RANKS[RANKS.length - 1];
    }

    getRank(xp = null) {
      const val = xp !== null ? xp : this.getProfile().xp;
      return this._getRankObject(val).name;
    }

    getRankInfo(xp = null) {
      const val = xp !== null ? xp : this.getProfile().xp;
      return this._getRankObject(val);
    }

    getNextRankXP(xp = null) {
      const val = xp !== null ? xp : this.getProfile().xp;
      return this._getRankObject(val).next;
    }

    getRankProgress(xp = null) {
      const val = xp !== null ? xp : this.getProfile().xp;
      const rank = this._getRankObject(val);
      if (rank.max === Infinity || rank.next === rank.min) return 1.0;
      return Math.max(0, Math.min(1, (val - rank.min) / (rank.next - rank.min)));
    }

    awardBadge(badgeId) {
      const badge = BADGES[badgeId];
      if (!badge) return false;

      const profile = this.getProfile();
      profile.badges = profile.badges || [];

      if (!profile.badges.includes(badgeId)) {
        profile.badges.push(badgeId);
        profile.lastPlayed = new Date().toISOString();
        this._saveAllData();

        if (!this._suppressEvents && window.TIQuest?.audio?.playEffect) {
          window.TIQuest.audio.playEffect('fanfare');
        }

        this._dispatch('tiquest:badge-earned', { badgeId, badge });
        this._dispatch('tiquest:achievement', {
          kind: 'badge',
          badgeId,
          kicker: '🏅 MEDALLA OBTENIDA',
          title: badge.name,
          description: badge.description,
          icon: badge.icon
        });

        if (badgeId !== 'curriculum-scholar') {
          this.evaluateFrameUnlocks();
        }
        this.updateHeaderUI();
        return true;
      }
      return false;
    }

    hasBadge(badgeId) {
      const profile = this.getProfile();
      return Array.isArray(profile.badges) && profile.badges.includes(badgeId);
    }

    getBadges() {
      const profile = this.getProfile();
      return (profile.badges || []).map((id) => BADGES[id] || { id, name: id, icon: '🏅', description: '' });
    }

    getAllBadgeDefinitions() {
      return { ...BADGES };
    }

    markMinigameCompleted(gameId) {
      if (!gameId) return;
      const profile = this.getProfile();
      profile.completedMinigames = profile.completedMinigames || [];
      if (!profile.completedMinigames.includes(gameId)) {
        profile.completedMinigames.push(gameId);
        profile.lastPlayed = new Date().toISOString();
        this._saveAllData();
        this.evaluateFrameUnlocks();
        this.checkAchievements();
      }
    }

    isMinigameCompleted(gameId) {
      const profile = this.getProfile();
      return Array.isArray(profile.completedMinigames) && profile.completedMinigames.includes(gameId);
    }

    isCompleted(gameId) {
      return this.isMinigameCompleted(gameId);
    }

    getCompletedMinigames() {
      return [...(this.getProfile().completedMinigames || [])];
    }

    markQuestCompleted(questId) {
      if (!questId) return;
      const profile = this.getProfile();
      profile.completedQuests = profile.completedQuests || [];
      if (!profile.completedQuests.includes(questId)) {
        profile.completedQuests.push(questId);
        profile.lastPlayed = new Date().toISOString();
        this._saveAllData();
      }
      if (questId === 'quest-1' || questId === 'quest1') this.awardBadge('quest1-master');
      if (questId === 'quest-2' || questId === 'quest2') this.awardBadge('quest2-guardian');
      this.checkAchievements();
    }

    isQuestCompleted(questId) {
      const profile = this.getProfile();
      return Array.isArray(profile.completedQuests) && profile.completedQuests.includes(questId);
    }

    markExplored(type, itemId) {
      if (!type || !itemId) return false;
      const profile = this.getProfile();
      let isNew = false;
      if (type === 'ar') {
        profile.exploredAR = profile.exploredAR || [];
        if (!profile.exploredAR.includes(itemId)) {
          profile.exploredAR.push(itemId);
          profile.lastPlayed = new Date().toISOString();
          this._saveAllData();
          isNew = true;
        }
      } else if (type === 'vr') {
        profile.exploredVR = profile.exploredVR || [];
        if (!profile.exploredVR.includes(itemId)) {
          profile.exploredVR.push(itemId);
          profile.lastPlayed = new Date().toISOString();
          this._saveAllData();
          isNew = true;
        }
      } else if (type === 'museum') {
        profile.exploredMuseum = profile.exploredMuseum || [];
        if (!profile.exploredMuseum.includes(itemId)) {
          profile.exploredMuseum.push(itemId);
          profile.lastPlayed = new Date().toISOString();
          this._saveAllData();
          isNew = true;
          this.addXP(10, 'Pieza de museo inspeccionada');
          if (profile.exploredMuseum.length >= 8) {
            this.awardBadge('museum-curator');
          }
        }
      }
      this.checkAchievements();
      this.evaluateFrameUnlocks();
      return isNew;
    }

    isExplored(type, itemId) {
      const profile = this.getProfile();
      if (type === 'ar') return Array.isArray(profile.exploredAR) && profile.exploredAR.includes(itemId);
      if (type === 'vr') return Array.isArray(profile.exploredVR) && profile.exploredVR.includes(itemId);
      if (type === 'museum') return Array.isArray(profile.exploredMuseum) && profile.exploredMuseum.includes(itemId);
      return false;
    }

    getExploredCount(type) {
      const profile = this.getProfile();
      if (type === 'ar') return (profile.exploredAR || []).length;
      if (type === 'vr') return (profile.exploredVR || []).length;
      if (type === 'museum') return (profile.exploredMuseum || []).length;
      return 0;
    }

    getLeaderboard() {
      return Object.values(this.profiles).sort((a, b) => (b.xp || 0) - (a.xp || 0));
    }

    getUserRankPosition() {
      const currentName = this.getProfile().name;
      const sorted = this.getLeaderboard();
      const index = sorted.findIndex((p) => p.name === currentName);
      return index !== -1 ? index + 1 : 1;
    }

    checkAchievements() {
      const profile = this.getProfile();
      if (Array.isArray(profile.completedMinigames) && profile.completedMinigames.length >= 5) {
        this.awardBadge('arcade-champion');
      }
      if (Array.isArray(profile.exploredAR) && profile.exploredAR.length >= 3) {
        this.awardBadge('ar-architect');
      }
      if (Array.isArray(profile.exploredVR) && profile.exploredVR.length >= 5) {
        this.awardBadge('vr-explorer');
      }
      if (Array.isArray(profile.completedQuests)) {
        if (profile.completedQuests.includes('quest-1') || profile.completedQuests.includes('quest1')) {
          this.awardBadge('quest1-master');
        }
        if (profile.completedQuests.includes('quest-2') || profile.completedQuests.includes('quest2')) {
          this.awardBadge('quest2-guardian');
        }
        if (profile.completedQuests.includes('quest-history')) {
          this.awardBadge('quest-history-master');
        }
        if (profile.completedQuests.includes('quest-code')) {
          this.awardBadge('quest-code-master');
        }
      }
    }

    updateHeaderUI() {
      const profile = this.getProfile();
      if (!profile) return;

      const rankInfo = this._getRankObject(profile.xp);
      const avatar = this.getAvatarById(profile.avatarId);
      const frame = this.getFrameById(profile.equippedFrame);

      const elAvatar = document.getElementById('header-avatar-slot');
      if (elAvatar) {
        elAvatar.className = `profile-pill-avatar avatar-frame-wrap ${frame.cssClass}`;
        elAvatar.innerHTML = `<span class="avatar-frame-inner" style="width:28px; height:28px;">${getAvatarSVG(avatar, 28, profile.customAvatarDataUrl)}</span>${getFrameOverlaySVG(frame)}`;
      }

      const elName = document.getElementById('profile-name');
      if (elName) {
        elName.textContent = profile.isGuest && profile.name === 'Explorador'
          ? 'Entrar o crear cuenta'
          : profile.name;
      }

      const elXP = document.getElementById('profile-xp');
      if (elXP) {
        if (profile.isGuest && profile.name === 'Explorador' && (profile.xp || 0) === 0) {
          elXP.textContent = 'Tu avatar y tu progreso';
        } else {
          elXP.textContent = `${(profile.xp || 0).toLocaleString('es-ES')} pts`;
        }
      }

      const elRank = document.getElementById('profile-rank');
      if (elRank) {
        elRank.textContent = profile.isGuest && profile.name === 'Explorador' && (profile.xp || 0) === 0
          ? ''
          : `· ${rankInfo.icon} ${rankInfo.name}`;
      }

      const elBadges = document.getElementById('profile-badges');
      if (elBadges) {
        elBadges.innerHTML = '';
        const badgesEarned = this.getBadges().slice(0, 3);
        badgesEarned.forEach((b) => {
          const span = document.createElement('span');
          span.textContent = b.icon;
          span.title = `${b.name}: ${b.description}`;
          elBadges.appendChild(span);
        });
      }

      this._updateHomeSummary(profile, rankInfo, avatar, frame);
    }

    ensureJonathanMasterProfileOnce() {
      try {
        if (localStorage.getItem(STORAGE_KEY_JONATHAN_SEEDED) === '1' && this.profiles['Jonathan']) {
          return false;
        }
      } catch (e) {
        // continuar
      }
      const res = this.seedVerifiedMasterProfile('Jonathan', { activate: true, resetExisting: true });
      try {
        localStorage.setItem(STORAGE_KEY_JONATHAN_SEEDED, '1');
      } catch (e) {
        // ignorar
      }
      return res;
    }

    seedVerifiedMasterProfile(name = 'Jonathan', options = {}) {
      const cleanName = String(name || 'Jonathan').trim() || 'Jonathan';
      const { activate = true, resetExisting = false, avatarId = 'cipher' } = options;
      const prevActive = this.activeProfileName;
      const prevSuppress = this._suppressEvents;
      this._suppressEvents = true;

      try {
        if (resetExisting || !this.profiles[cleanName]) {
          const fresh = this._createEmptyProfileShape(cleanName, avatarId, false);
          this.profiles[cleanName] = fresh;
        }
        this.activeProfileName = cleanName;
        const p = this.profiles[cleanName];
        p.isGuest = false;
        p.preferredLevel = 'Experto';

        // 1. Completar los 24 módulos (6 áreas × 4 niveles): lecciones, evaluación 100% y práctica
        const topics = window.TIQuest?.curriculum?.getTopics?.() || [];
        topics.forEach((topic) => {
          (topic.modules || []).forEach((lvl) => {
            (lvl.lessons || []).forEach((lesson) => {
              this.markLessonRead(lvl.id, lesson.id);
            });
            this.recordModuleQuizAttempt(lvl.id, {
              pct: 100,
              passed: true,
              threshold: lvl.threshold || 80
            });
            this.markModulePracticePassed(lvl.id, 100);
          });
        });

        // 2. Completar los 6 laboratorios interactivos y 3D
        const labs = [
          { id: 'lab-hardware', title: 'Taller de Ensamblaje', xpCap: 150 },
          { id: 'lab-cisco', title: 'Mini Simulador Cisco Básico', xpCap: 180 },
          { id: 'lab-rj45', title: 'Taller de Redes RJ45', xpCap: 150 },
          { id: 'lab-code', title: 'PSeInt ↔ Python', xpCap: 160 },
          { id: 'lab-bugs', title: 'Caza de Bugs', xpCap: 160 },
          { id: 'lab-security', title: 'Fortaleza Digital', xpCap: 150 }
        ];
        labs.forEach((lab) => {
          this.recordActivityResult({
            id: lab.id,
            type: 'lab',
            score: 100,
            maxScore: 100,
            xpCap: lab.xpCap,
            passed: true,
            title: lab.title
          });
        });

        // 3. Completar todos los minijuegos activos del Arcade
        const minigames = [
          { id: 'game-distro', title: '¿Qué distro es?', xpCap: 120 },
          { id: 'game-1', title: 'Emparejamiento Hardware', xpCap: 120 },
          { id: 'game-6', title: 'Viajero del Tiempo TI', xpCap: 120 },
          { id: 'game-7', title: 'Cazador de Phishing', xpCap: 120 },
          { id: 'game-5', title: 'Ensamblaje Rápido', xpCap: 120 },
          { id: 'game-10', title: 'Sonidos del Pasado y Presente', xpCap: 120 },
          { id: 'game-runner', title: 'Byte Runner: Dino Sin Conexión', xpCap: 160 },
          { id: 'game-space', title: 'Cortafuegos Galáctico: 3 Carriles', xpCap: 165 }
        ];
        minigames.forEach((mg) => {
          this.recordActivityResult({
            id: mg.id,
            type: 'minigame',
            score: 100,
            maxScore: 100,
            xpCap: mg.xpCap,
            passed: true,
            title: mg.title
          });
        });

        // 4. Completar Quizzes por área y las 4 Misiones integradoras
        topics.forEach((topic) => {
          this.recordActivityResult({
            id: `quiz-area-${topic.id}`,
            type: 'quiz',
            score: 10,
            maxScore: 10,
            xpCap: 120,
            passed: true,
            title: `Quiz ${topic.title}`
          });
        });

        const quests = [
          { id: 'quest-1', title: 'Misión Hardware y Sistemas Operativos', xpCap: 180 },
          { id: 'quest-2', title: 'Misión Redes y Escudo Digital', xpCap: 180 },
          { id: 'quest-history', title: 'Misión Integradora Historia TI', xpCap: 180 },
          { id: 'quest-code', title: 'Misión Integradora PSeInt y Python', xpCap: 180 }
        ];
        quests.forEach((q) => {
          this.recordActivityResult({
            id: q.id,
            type: 'quest',
            score: 5,
            maxScore: 5,
            xpCap: q.xpCap,
            passed: true,
            title: q.title
          });
          this.markQuestCompleted(q.id);
        });

        // 5. Completar Cápsulas de Video, Campus FIE 3D, RA 3D, RV 360° y Museo HD
        for (let i = 1; i <= 6; i++) {
          this.recordActivityResult({
            id: `capsule-${i}`,
            type: 'capsule',
            score: 1,
            maxScore: 1,
            xpCap: 25,
            passed: true,
            title: `Cápsula #${i}`
          });
        }

        ['historia', 'hardware', 'sistemas-operativos', 'redes', 'programacion', 'ciberseguridad'].forEach((topicId) => {
          this.recordActivityResult({
            id: `fie-aula-${topicId}`,
            type: 'vr-campus',
            score: 100,
            maxScore: 100,
            xpCap: 60,
            passed: true,
            title: `Campus FIE 3D · ${topicId}`
          });
        });
        this.awardBadge('fie-campus');

        ['model-1-hotspot-1', 'model-1-hotspot-2', 'model-1-hotspot-3', 'model-1-hotspot-4', 'model-1-hotspot-5',
          'model-2-hotspot-1', 'model-2-hotspot-2', 'model-2-hotspot-3', 'model-2-hotspot-4',
          'model-3-hotspot-1', 'model-3-hotspot-2', 'model-3-hotspot-3', 'model-3-hotspot-4'
        ].forEach((hs) => this.markExplored('ar', hs));
        ['model-1', 'model-2', 'model-3'].forEach((mk) => {
          this.recordActivityResult({ id: `ar-quiz-${mk}`, type: 'ar-quiz', score: 30, maxScore: 30, xpCap: 30, passed: true, title: `Quiz RA ${mk}` });
        });

        ['hotspot-1', 'hotspot-2', 'hotspot-3', 'hotspot-4', 'hotspot-5'].forEach((hs) => this.markExplored('vr', hs));
        this.recordActivityResult({ id: 'vr-context-quiz', type: 'vr-quiz', score: 40, maxScore: 40, xpCap: 40, passed: true, title: 'Quiz RV 360°' });

        const exhibits = window.TIQuest?.museum?.getAllExhibits?.() || [];
        exhibits.forEach((ex) => this.markExplored('museum', ex.id));

        // 6. Evaluar marcos, medallas y equipar marco insignia 10K
        if ((p.xp || 0) < 10350) {
          p.xp = 10350;
        }
        this.evaluateFrameUnlocks();
        AVATAR_FRAMES.forEach((f) => {
          if (f.id !== 'frame-none') this.unlockFrame(f.id);
        });
        Object.keys(BADGES).forEach((bId) => this.awardBadge(bId));
        this.checkAchievements();
        this.equipFrame('frame-xp10k');

        if (!activate && prevActive && prevActive !== cleanName) {
          this.activeProfileName = prevActive;
        }
        this._saveAllData();
      } finally {
        this._suppressEvents = prevSuppress;
      }

      this._dispatch('tiquest:profile-changed', { profile: this.getProfile() });
      this.updateHeaderUI();
      return this.profiles[cleanName];
    }

    _updateHomeSummary(profile, rankInfo, avatar, frame) {
      const box = document.getElementById('home-profile-summary');
      if (!box) return;

      const modulesApproved = Object.values(profile.moduleProgress || {}).filter((m) => m.status === 'approved').length;
      const framesCount = Math.max(0, (profile.unlockedFrames || ['frame-none']).length - 1);
      const totalUnlockableFrames = Math.max(1, AVATAR_FRAMES.length - 1);
      const badgesCount = (profile.badges || []).length;

      box.innerHTML = `
        <div style="display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap;">
          <div style="display:flex; align-items:center; gap:12px;">
            ${renderFramedAvatar(avatar, 42, frame.id, profile.customAvatarDataUrl)}
            <div>
              <strong style="font-size:15px; display:block; color:var(--text-primary);">${profile.name} ${profile.isGuest ? '<span style="font-size:11px; color:var(--text-muted); font-weight:700;">(Local)</span>' : ''}</strong>
              <span style="font-size:12px; color:var(--text-secondary);">${rankInfo.icon} ${rankInfo.name} · <strong>${(profile.xp || 0).toLocaleString('es-ES')} pts</strong></span>
            </div>
          </div>
          <div style="display:flex; gap:14px; font-size:12px; font-weight:800; color:var(--text-primary);">
            <span>📚 ${modulesApproved}/24 módulos</span>
            <span>✨ ${framesCount}/${totalUnlockableFrames} marcos</span>
            <span>🏅 ${badgesCount} medallas</span>
          </div>
        </div>
      `;
    }
  }

  window.TIQuest.Gamification = Gamification;
  window.TIQuest.gamification = new Gamification();
})();
