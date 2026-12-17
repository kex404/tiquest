/**
 * TI QUEST - Catálogo Educativo de Hardware 3D (hardware-catalog.js)
 * Proporciona:
 * - 4 tamaños de gabinete (Mini-ITX, Micro-ATX, ATX, Full Tower) y 5 estilos (Oficina a Gaming RGB/Fuego)
 * - 20 modelos por cada componente principal (marcas, generaciones, sockets, DDR, TDP, PCIe)
 * - Guías comparativas de marcas (Intel vs AMD, NVIDIA vs Radeon vs Arc, DDR4 vs DDR5, etc.)
 * - 5 Presets completos de PC ensamblada listos para cargar en la escena 3D
 * - Motor determinista de compatibilidad y cálculo de consumo eléctrico (Watts)
 */

(function () {
  'use strict';

  window.TIQuest = window.TIQuest || {};

  const HW_CASE_SIZES = [
    {
      id: 'mini-itx',
      name: 'Mini-ITX Compacto',
      short: 'Mini-ITX',
      supportsBoards: ['Mini-ITX'],
      maxGpuMm: 265,
      scale: [0.84, 0.78, 0.88],
      desc: 'Gabinete ultracompacto para escritorio pequeño. Solo admite placas Mini-ITX y tarjetas gráficas cortas (≤ 265 mm).'
    },
    {
      id: 'matx',
      name: 'Micro-ATX Torre Media',
      short: 'Micro-ATX',
      supportsBoards: ['Mini-ITX', 'Micro-ATX'],
      maxGpuMm: 315,
      scale: [0.92, 0.90, 0.94],
      desc: 'Equilibrio popular para oficina y gaming 1080p. Admite placas Mini-ITX y Micro-ATX con GPUs hasta 315 mm.'
    },
    {
      id: 'atx',
      name: 'ATX Estándar (Mid-Tower)',
      short: 'ATX',
      supportsBoards: ['Mini-ITX', 'Micro-ATX', 'ATX'],
      maxGpuMm: 360,
      scale: [1.0, 1.0, 1.0],
      desc: 'El estándar más versátil. Compatible con placas ATX, mATX y Mini-ITX, buen flujo de aire y GPUs hasta 360 mm.'
    },
    {
      id: 'full-tower',
      name: 'Full Tower Gaming XL',
      short: 'Full Tower',
      supportsBoards: ['Mini-ITX', 'Micro-ATX', 'ATX', 'E-ATX'],
      maxGpuMm: 420,
      scale: [1.10, 1.12, 1.08],
      desc: 'Chasis amplio para estaciones de trabajo, radiadores 360 mm y tarjetas gráficas de gama extrema (hasta 420 mm).'
    }
  ];

  const HW_CASE_STYLES = [
    { id: 'office-black', name: 'Oficina Clásico', base: '#23323f', edge: '#586877', back: '#1a2935', accent: null, rgb: false, desc: 'Acabado negro mate sobrio sin iluminación.' },
    { id: 'snow-white', name: 'Minimalista Blanco', base: '#dde6ea', edge: '#9fb3be', back: '#c5d3d9', accent: '#64748b', rgb: false, desc: 'Chasis blanco perla moderno ideal para escritorios luminosos.' },
    { id: 'pro-titanium', name: 'Estación Pro Titanio', base: '#374151', edge: '#9ca3af', back: '#1f2937', accent: '#38bdf8', rgb: false, desc: 'Acero gris cepillado con acento técnico azul profesional.' },
    { id: 'gaming-rgb', name: 'Gaming Ciber RGB', base: '#151c28', edge: '#3b4a62', back: '#0d131d', accent: '#22d3ee', accent2: '#c084fc', rgb: true, desc: 'Franjas LED cian/violeta en frontal, base y ventiladores.' },
    { id: 'gaming-fire', name: 'Gaming Cristal Fuego', base: '#1c1518', edge: '#7f1d1d', back: '#120d0f', accent: '#f97316', accent2: '#ef4444', rgb: true, desc: 'Edición agresiva con acentos rojo/naranja y alto contraste.' }
  ];

  // Helper compacto para definir modelos con metadatos limpios
  const m = (id, brand, name, gen, specs, extra = {}) => ({ id, brand, name, gen, specs, ...extra });

  const HW_MODELS = {
    motherboard: [
      m('mb-b660m-d4', 'ASUS', 'Prime B660M-A D4', 'Intel 12ª/13ª', 'LGA1700 · Micro-ATX · DDR4', { socket: 'LGA1700', ramType: 'DDR4', formFactor: 'Micro-ATX', color3d: '#285e61', notes: 'Placa equilibrada para Intel Core 12ª-14ª gen con memorias DDR4 económicas.' }),
      m('mb-h610m-d4', 'MSI', 'PRO H610M-G DDR4', 'Intel 12ª-14ª', 'LGA1700 · Micro-ATX · DDR4', { socket: 'LGA1700', ramType: 'DDR4', formFactor: 'Micro-ATX', color3d: '#223843', notes: 'Modelo de entrada ideal para oficinas y PCs de estudio con Intel Core i3/i5.' }),
      m('mb-b760-d5', 'Gigabyte', 'B760 Gaming X AX', 'Intel 12ª-14ª', 'LGA1700 · ATX · DDR5 · Wi-Fi 6E', { socket: 'LGA1700', ramType: 'DDR5', formFactor: 'ATX', color3d: '#1d4d4f', notes: 'Da el salto a DDR5 y formato ATX completo con múltiples ranuras M.2.' }),
      m('mb-z790-d5', 'ASUS', 'ROG Strix Z790-F', 'Intel 13ª/14ª', 'LGA1700 · ATX · DDR5 · VRM Pro', { socket: 'LGA1700', ramType: 'DDR5', formFactor: 'ATX', color3d: '#1f2937', notes: 'Chipset Z790 desbloqueado para procesadores Intel serie K de alto consumo.' }),
      m('mb-z690i-d5', 'MSI', 'MEG Z690I Unify', 'Intel 12ª-14ª', 'LGA1700 · Mini-ITX · DDR5', { socket: 'LGA1700', ramType: 'DDR5', formFactor: 'Mini-ITX', color3d: '#18242c', notes: 'Placa ultracompacta Mini-ITX de alto rendimiento para chasis pequeños.' }),
      m('mb-z890-d5', 'ASRock', 'Z890 Pro RS WiFi', 'Intel Core Ultra', 'LGA1851 · ATX · DDR5 · PCIe 5.0', { socket: 'LGA1851', ramType: 'DDR5', formFactor: 'ATX', color3d: '#334155', notes: 'Plataforma moderna LGA1851 exclusiva para Intel Core Ultra Serie 200.' }),
      m('mb-b860m-d5', 'Gigabyte', 'B860M DS3H', 'Intel Core Ultra', 'LGA1851 · Micro-ATX · DDR5', { socket: 'LGA1851', ramType: 'DDR5', formFactor: 'Micro-ATX', color3d: '#264653', notes: 'Alternativa Micro-ATX de nueva generación LGA1851 con soporte exclusivo DDR5.' }),
      m('mb-b460m-d4', 'ASRock', 'B460M Pro4', 'Intel 10ª Gen', 'LGA1200 · Micro-ATX · DDR4', { socket: 'LGA1200', ramType: 'DDR4', formFactor: 'Micro-ATX', color3d: '#2a4d69', notes: 'Plataforma Intel de 10ª/11ª generación; no compatible con CPUs LGA1700.' }),
      m('mb-z590-d4', 'MSI', 'MPG Z590 Gaming Plus', 'Intel 10ª/11ª', 'LGA1200 · ATX · DDR4', { socket: 'LGA1200', ramType: 'DDR4', formFactor: 'ATX', color3d: '#2c3531', notes: 'Formato ATX robusto de generación LGA1200 con PCIe 4.0 en Intel 11ª gen.' }),
      m('mb-b360m-d4', 'ASUS', 'TUF B360M-Plus', 'Intel 8ª/9ª', 'LGA1151 · Micro-ATX · DDR4', { socket: 'LGA1151', ramType: 'DDR4', formFactor: 'Micro-ATX', color3d: '#3d405b', notes: 'Representa la etapa LGA1151 anterior para aprender incompatibilidad entre sockets Intel.' }),
      m('mb-b450m-am4', 'Gigabyte', 'B450M DS3H', 'AMD AM4', 'AM4 · Micro-ATX · DDR4', { socket: 'AM4', ramType: 'DDR4', formFactor: 'Micro-ATX', color3d: '#433829', notes: 'Clásica placa económica AMD AM4 compatible con Ryzen 3000 y 5000.' }),
      m('mb-a320m-am4', 'ASUS', 'Prime A320M-K', 'AMD AM4', 'AM4 · Micro-ATX · DDR4', { socket: 'AM4', ramType: 'DDR4', formFactor: 'Micro-ATX', color3d: '#3a3228', notes: 'Modelo básico AM4 para equipos escolares/ofimática con Ryzen de bajo TDP.' }),
      m('mb-b550-am4', 'MSI', 'MAG B550 Tomahawk', 'AMD AM4', 'AM4 · ATX · DDR4 · PCIe 4.0', { socket: 'AM4', ramType: 'DDR4', formFactor: 'ATX', color3d: '#243b36', notes: 'Excelente placa ATX AM4 con VRM sólido y PCIe 4.0 para SSD y GPU.' }),
      m('mb-x570-am4', 'ASUS', 'ROG Crosshair VIII X570', 'AMD AM4', 'AM4 · ATX · DDR4 · Entusiasta', { socket: 'AM4', ramType: 'DDR4', formFactor: 'ATX', color3d: '#2c1e24', notes: 'Tope de gama AM4 para Ryzen 9 con múltiples puertos NVMe PCIe 4.0.' }),
      m('mb-b550i-am4', 'Gigabyte', 'B550I AORUS Pro AX', 'AMD AM4', 'AM4 · Mini-ITX · DDR4', { socket: 'AM4', ramType: 'DDR4', formFactor: 'Mini-ITX', color3d: '#253237', notes: 'Placa Mini-ITX para armados compactos AM4 con DDR4.' }),
      m('mb-a620m-am5', 'ASRock', 'A620M-HDV/M.2', 'AMD AM5', 'AM5 · Micro-ATX · DDR5', { socket: 'AM5', ramType: 'DDR5', formFactor: 'Micro-ATX', color3d: '#28363d', notes: 'Entrada económica al socket moderno AM5; exige memoria DDR5.' }),
      m('mb-b650-am5', 'MSI', 'MAG B650 Tomahawk WiFi', 'AMD AM5', 'AM5 · ATX · DDR5 · PCIe 4.0/5.0', { socket: 'AM5', ramType: 'DDR5', formFactor: 'ATX', color3d: '#1d3632', notes: 'La placa más recomendada para Ryzen 7000/9000 por su equilibrio térmico.' }),
      m('mb-b650i-am5', 'ASUS', 'ROG Strix B650E-I', 'AMD AM5', 'AM5 · Mini-ITX · DDR5', { socket: 'AM5', ramType: 'DDR5', formFactor: 'Mini-ITX', color3d: '#212529', notes: 'Mini-ITX de nueva generación AM5 perfecta para Mini-PCs potentes.' }),
      m('mb-x670e-am5', 'Gigabyte', 'X670E AORUS Master', 'AMD AM5', 'AM5 · E-ATX · DDR5 · PCIe 5.0', { socket: 'AM5', ramType: 'DDR5', formFactor: 'E-ATX', color3d: '#222630', notes: 'Formato E-ATX amplio: requiere gabinete Full Tower y entrega VRM masivo.' }),
      m('mb-x870e-am5', 'ASUS', 'ProArt X870E-Creator', 'AMD AM5', 'AM5 · ATX · DDR5 · USB4/PCIe 5.0', { socket: 'AM5', ramType: 'DDR5', formFactor: 'ATX', color3d: '#1a202c', notes: 'Placa profesional para creadores con Ryzen 9000, PCIe 5.0 doble y 10Gb LAN.' })
    ],

    cpu: [
      m('cpu-i3-10100', 'Intel', 'Core i3-10100', '10ª Gen', 'LGA1200 · 4C/8H · 4.3 GHz · 65W · iGPU', { brandColor: '#2563EB', socket: 'LGA1200', supportedRam: ['DDR4'], tdpW: 65, igpu: true, tier: 1, notes: 'Procesador Intel de entrada con gráficos integrados UHD 630; ideal para oficina.' }),
      m('cpu-i5-11400f', 'Intel', 'Core i5-11400F', '11ª Gen', 'LGA1200 · 6C/12H · 4.4 GHz · 65W · Sin iGPU', { brandColor: '#2563EB', socket: 'LGA1200', supportedRam: ['DDR4'], tdpW: 65, igpu: false, tier: 2, notes: 'La letra "F" en Intel indica que NO trae gráficos integrados y exige GPU dedicada.' }),
      m('cpu-i3-12100', 'Intel', 'Core i3-12100', '12ª Gen', 'LGA1700 · 4C/8H · 4.3 GHz · 60W · iGPU', { brandColor: '#2563EB', socket: 'LGA1700', supportedRam: ['DDR4', 'DDR5'], tdpW: 60, igpu: true, tier: 2, notes: 'Arquitectura Alder Lake eficiente con gráficos integrados para aula y oficina.' }),
      m('cpu-i5-12400f', 'Intel', 'Core i5-12400F', '12ª Gen', 'LGA1700 · 6C/12H · 4.4 GHz · 65W · Sin iGPU', { brandColor: '#2563EB', socket: 'LGA1700', supportedRam: ['DDR4', 'DDR5'], tdpW: 65, igpu: false, tier: 3, notes: '6 núcleos de rendimiento puros; gran relación precio/rendimiento en gaming.' }),
      m('cpu-i7-12700k', 'Intel', 'Core i7-12700K', '12ª Gen', 'LGA1700 · 12C (8P+4E) · 5.0 GHz · 125W · iGPU', { brandColor: '#1D4ED8', socket: 'LGA1700', supportedRam: ['DDR4', 'DDR5'], tdpW: 125, igpu: true, tier: 4, notes: 'Combina núcleos P (potencia) y núcleos E (eficiencia). La "K" indica multiplicador desbloqueado.' }),
      m('cpu-i5-13600k', 'Intel', 'Core i5-13600K', '13ª Gen', 'LGA1700 · 14C (6P+8E) · 5.1 GHz · 125W · iGPU', { brandColor: '#1D4ED8', socket: 'LGA1700', supportedRam: ['DDR4', 'DDR5'], tdpW: 125, igpu: true, tier: 4, notes: 'Arquitectura híbrida Intel ideal para multitarea y juegos exigentes.' }),
      m('cpu-i7-13700k', 'Intel', 'Core i7-13700K', '13ª Gen', 'LGA1700 · 16C (8P+8E) · 5.4 GHz · 125W · iGPU', { brandColor: '#1D4ED8', socket: 'LGA1700', supportedRam: ['DDR4', 'DDR5'], tdpW: 125, igpu: true, tier: 5, notes: 'Requiere disipador de doble torre o líquida debido a su alto consumo turbo.' }),
      m('cpu-i5-14600k', 'Intel', 'Core i5-14600K', '14ª Gen', 'LGA1700 · 14C (6P+8E) · 5.3 GHz · 125W · iGPU', { brandColor: '#1E40AF', socket: 'LGA1700', supportedRam: ['DDR4', 'DDR5'], tdpW: 125, igpu: true, tier: 4, notes: 'Refinamiento de 14ª gen compatible con placas LGA1700 DDR4 o DDR5.' }),
      m('cpu-i9-14900k', 'Intel', 'Core i9-14900K', '14ª Gen', 'LGA1700 · 24C (8P+16E) · 6.0 GHz · 125-253W · iGPU', { brandColor: '#1E3A8A', socket: 'LGA1700', supportedRam: ['DDR4', 'DDR5'], tdpW: 220, igpu: true, tier: 6, notes: 'Tope de gama LGA1700; genera mucho calor y requiere refrigeración líquida AIO.' }),
      m('cpu-u7-265k', 'Intel', 'Core Ultra 7 265K', 'Core Ultra S2', 'LGA1851 · 20C (8P+12E) + NPU · 5.5 GHz · 125W', { brandColor: '#0284C7', socket: 'LGA1851', supportedRam: ['DDR5'], tdpW: 125, igpu: true, tier: 5, notes: 'Nueva generación con NPU para IA y socket LGA1851 (solo DDR5).' }),
      m('cpu-r5-3600', 'AMD', 'Ryzen 5 3600', 'Zen 2', 'AM4 · 6C/12H · 4.2 GHz · 65W · Sin iGPU', { brandColor: '#EA580C', socket: 'AM4', supportedRam: ['DDR4'], tdpW: 65, igpu: false, tier: 2, notes: 'Procesador icónico AMD Zen 2; usa pines en el propio CPU (PGA) sobre socket AM4.' }),
      m('cpu-r5-5500', 'AMD', 'Ryzen 5 5500', 'Zen 3', 'AM4 · 6C/12H · 4.2 GHz · 65W · Sin iGPU', { brandColor: '#EA580C', socket: 'AM4', supportedRam: ['DDR4'], tdpW: 65, igpu: false, tier: 2, notes: 'Opción económica Zen 3 para gaming básico con GPU dedicada.' }),
      m('cpu-r5-5600g', 'AMD', 'Ryzen 5 5600G', 'Zen 3 APU', 'AM4 · 6C/12H · 4.4 GHz · 65W · Radeon iGPU', { brandColor: '#EA580C', socket: 'AM4', supportedRam: ['DDR4'], tdpW: 65, igpu: true, tier: 2, notes: 'La "G" en AMD indica APU con gráficos Radeon integrados capaces de uso sin GPU externa.' }),
      m('cpu-r5-5600x', 'AMD', 'Ryzen 5 5600X', 'Zen 3', 'AM4 · 6C/12H · 4.6 GHz · 65W · Sin iGPU', { brandColor: '#DC2626', socket: 'AM4', supportedRam: ['DDR4'], tdpW: 65, igpu: false, tier: 3, notes: 'Muy eficiente (65W); rinde excelente en gaming 1080p sin calentar en exceso.' }),
      m('cpu-r7-5700x3d', 'AMD', 'Ryzen 7 5700X3D', 'Zen 3 3D V-Cache', 'AM4 · 8C/16H · 96MB L3 · 105W · Sin iGPU', { brandColor: '#DC2626', socket: 'AM4', supportedRam: ['DDR4'], tdpW: 105, igpu: false, tier: 4, notes: 'Caché L3 apilada 3D V-Cache que acelera notablemente videojuegos en plataforma AM4.' }),
      m('cpu-r9-5900x', 'AMD', 'Ryzen 9 5900X', 'Zen 3', 'AM4 · 12C/24H · 4.8 GHz · 105W · Sin iGPU', { brandColor: '#B91C1C', socket: 'AM4', supportedRam: ['DDR4'], tdpW: 105, igpu: false, tier: 5, notes: '12 núcleos completos para renderizado, compilación y edición en AM4.' }),
      m('cpu-r5-7600', 'AMD', 'Ryzen 5 7600', 'Zen 4', 'AM5 · 6C/12H · 5.1 GHz · 65W · RDNA2 iGPU', { brandColor: '#EA580C', socket: 'AM5', supportedRam: ['DDR5'], tdpW: 65, igpu: true, tier: 4, notes: 'Estrena socket AM5 (pines en la placa, LGA) con gráficos básicos y DDR5 obligatoria.' }),
      m('cpu-r7-7700x', 'AMD', 'Ryzen 7 7700X', 'Zen 4', 'AM5 · 8C/16H · 5.4 GHz · 105W · RDNA2 iGPU', { brandColor: '#EA580C', socket: 'AM5', supportedRam: ['DDR5'], tdpW: 105, igpu: true, tier: 5, notes: '8 núcleos de alto reloj para productividad y gaming 1440p.' }),
      m('cpu-r7-7800x3d', 'AMD', 'Ryzen 7 7800X3D', 'Zen 4 3D V-Cache', 'AM5 · 8C/16H · 96MB L3 · 120W · iGPU', { brandColor: '#C2410C', socket: 'AM5', supportedRam: ['DDR5'], tdpW: 120, igpu: true, tier: 6, notes: 'Referente en eficiencia energética para gaming extremo gracias a 3D V-Cache.' }),
      m('cpu-r9-9950x', 'AMD', 'Ryzen 9 9950X', 'Zen 5', 'AM5 · 16C/32H · 5.7 GHz · 170W · iGPU', { brandColor: '#9A3412', socket: 'AM5', supportedRam: ['DDR5'], tdpW: 170, igpu: true, tier: 6, notes: '16 núcleos Zen 5 de alto rendimiento para IA local, compilación y 4K; exige buena refrigeración.' })
    ],

    ram: [
      m('ram-crucial-8-d4', 'Crucial', 'Basics 8GB (1x8)', 'DDR4', 'DDR4 · 2666 MT/s · Sin RGB', { ramType: 'DDR4', gb: 8, rgb: false, color3d: '#15803d', notes: 'Un solo módulo (Single Channel); funciona para oficina básica.' }),
      m('ram-kingston-16-d4', 'Kingston', 'Fury Beast 16GB (2x8)', 'DDR4', 'DDR4 · 3200 MT/s · CL16', { ramType: 'DDR4', gb: 16, rgb: false, color3d: '#1e293b', notes: 'Doble canal (Dual Channel) clásico para gaming 1080p y estudio.' }),
      m('ram-corsair-16-d4-rgb', 'Corsair', 'Vengeance RGB Pro 16GB', 'DDR4', 'DDR4 · 3200 MT/s · RGB', { ramType: 'DDR4', gb: 16, rgb: true, color3d: '#a855f7', notes: 'Disipador alto con barra LED RGB programable.' }),
      m('ram-gskill-16-d4', 'G.Skill', 'Ripjaws V 16GB (2x8)', 'DDR4', 'DDR4 · 3600 MT/s · CL16', { ramType: 'DDR4', gb: 16, rgb: false, color3d: '#dc2626', notes: 'Frecuencia 3600 MT/s ideal para optimizar procesadores AMD Ryzen AM4.' }),
      m('ram-xpg-16-d4-rgb', 'ADATA XPG', 'Spectrix D50 16GB', 'DDR4', 'DDR4 · 3200 MT/s · Blanco RGB', { ramType: 'DDR4', gb: 16, rgb: true, color3d: '#38bdf8', notes: 'Estética blanca con iluminación superior.' }),
      m('ram-team-16-d4', 'TeamGroup', 'T-Force Vulcan Z 16GB', 'DDR4', 'DDR4 · 3200 MT/s · Bajo perfil', { ramType: 'DDR4', gb: 16, rgb: false, color3d: '#475569', notes: 'Perfil bajo que no choca con disipadores grandes de doble torre.' }),
      m('ram-patriot-16-d4', 'Patriot', 'Viper Steel 16GB (2x8)', 'DDR4', 'DDR4 · 3600 MT/s · Aluminio', { ramType: 'DDR4', gb: 16, rgb: false, color3d: '#64748b', notes: 'Disipador metálico gris enfocado en rendimiento sin luces.' }),
      m('ram-corsair-32-d4', 'Corsair', 'Vengeance LPX 32GB (2x16)', 'DDR4', 'DDR4 · 3200 MT/s · Bajo perfil', { ramType: 'DDR4', gb: 32, rgb: false, color3d: '#334155', notes: '32 GB para máquinas virtuales, edición y multitarea pesada en DDR4.' }),
      m('ram-kingston-32-d4-rgb', 'Kingston', 'Fury Renegade 32GB RGB', 'DDR4', 'DDR4 · 3600 MT/s · RGB', { ramType: 'DDR4', gb: 32, rgb: true, color3d: '#ec4899', notes: 'Kit rápido DDR4 de 32 GB con barra RGB.' }),
      m('ram-crucial-64-d4', 'Crucial', 'Pro 64GB (2x32)', 'DDR4', 'DDR4 · 3200 MT/s · Estación', { ramType: 'DDR4', gb: 64, rgb: false, color3d: '#1e293b', notes: 'Alta densidad para servidores locales o renderizado en DDR4.' }),
      m('ram-crucial-16-d5', 'Crucial', 'Classic 16GB (2x8)', 'DDR5', 'DDR5 · 4800 MT/s · JEDEC', { ramType: 'DDR5', gb: 16, rgb: false, color3d: '#0f766e', notes: 'Entrada estándar DDR5; la muesca es distinta a DDR4 y no encaja al revés.' }),
      m('ram-kingston-16-d5', 'Kingston', 'Fury Beast 16GB (2x8)', 'DDR5', 'DDR5 · 5600 MT/s · EXPO/XMP', { ramType: 'DDR5', gb: 16, rgb: false, color3d: '#1f2937', notes: 'Kit DDR5 ágil compatible con perfiles XMP (Intel) y EXPO (AMD).' }),
      m('ram-corsair-32-d5', 'Corsair', 'Vengeance 32GB (2x16)', 'DDR5', 'DDR5 · 5600 MT/s · Sobrio', { ramType: 'DDR5', gb: 32, rgb: false, color3d: '#334155', notes: '32 GB es el estándar dulce actual en plataformas DDR5.' }),
      m('ram-corsair-32-d5-rgb', 'Corsair', 'Vengeance RGB 32GB Blanco', 'DDR5', 'DDR5 · 6000 MT/s · CL30 RGB', { ramType: 'DDR5', gb: 32, rgb: true, color3d: '#60a5fa', notes: '6000 MT/s CL30 con estética blanca RGB para setups modernos.' }),
      m('ram-gskill-32-d5-rgb', 'G.Skill', 'Trident Z5 Neo RGB 32GB', 'DDR5', 'DDR5 · 6000 MT/s · CL30 EXPO', { ramType: 'DDR5', gb: 32, rgb: true, color3d: '#a855f7', notes: 'Ajustada especialmente para AMD Ryzen AM5.' }),
      m('ram-xpg-32-d5-rgb', 'ADATA XPG', 'Lancer Blade 32GB RGB', 'DDR5', 'DDR5 · 6000 MT/s · RGB', { ramType: 'DDR5', gb: 32, rgb: true, color3d: '#f43f5e', notes: 'Compacta en altura y con iluminación superior.' }),
      m('ram-team-32-d5', 'TeamGroup', 'T-Create Expert 32GB', 'DDR5', 'DDR5 · 6000 MT/s · Creadores', { ramType: 'DDR5', gb: 32, rgb: false, color3d: '#475569', notes: 'Diseño minimalista sin RGB orientado a estaciones de trabajo.' }),
      m('ram-kingston-64-d5', 'Kingston', 'Fury Beast 64GB (2x32)', 'DDR5', 'DDR5 · 5600 MT/s · Workstation', { ramType: 'DDR5', gb: 64, rgb: false, color3d: '#1e293b', notes: '64 GB DDR5 para edición 4K, simulación 3D y modelos locales de IA.' }),
      m('ram-gskill-64-d5-rgb', 'G.Skill', 'Trident Z5 RGB 64GB', 'DDR5', 'DDR5 · 6400 MT/s · CL32 RGB', { ramType: 'DDR5', gb: 64, rgb: true, color3d: '#22d3ee', notes: 'Máxima capacidad y ancho de banda para entusiastas.' }),
      m('ram-corsair-64-d5-dom', 'Corsair', 'Dominator Titanium 64GB', 'DDR5', 'DDR5 · 6600 MT/s · RGB Pro', { ramType: 'DDR5', gb: 64, rgb: true, color3d: '#fbbf24', notes: 'Kit insignia con disipación avanzada para torres Full Tower.' })
    ],

    nvme: [
      m('nvme-kingston-nv2-500', 'Kingston', 'NV2 500 GB', 'PCIe 4.0', '500 GB · 3,500 MB/s · Entrada', { color3d: '#1e3a5f', notes: 'SSD económico M.2 ideal para sistema operativo y apps de aula.' }),
      m('nvme-wd-sn580-500', 'Western Digital', 'WD Blue SN580 500 GB', 'PCIe 4.0', '500 GB · 4,000 MB/s', { color3d: '#2563eb', notes: 'Unidad confiable para equipos de estudio y oficina.' }),
      m('nvme-crucial-p3-500', 'Crucial', 'P3 500 GB', 'PCIe 3.0', '500 GB · 3,500 MB/s', { color3d: '#0f766e', notes: 'PCIe 3.0 compatible también en ranuras M.2 Gen4.' }),
      m('nvme-samsung-970-1tb', 'Samsung', '970 EVO Plus 1 TB', 'PCIe 3.0', '1 TB · 3,500 MB/s · Caché DRAM', { color3d: '#1e293b', notes: 'Clásico muy estable con memoria caché DRAM integrada.' }),
      m('nvme-kingston-nv2-1tb', 'Kingston', 'NV2 1 TB', 'PCIe 4.0', '1 TB · 3,500 MB/s', { color3d: '#1e3a5f', notes: '1 TB de capacidad accesible para biblioteca de programas y juegos.' }),
      m('nvme-wd-sn770-1tb', 'Western Digital', 'WD Black SN770 1 TB', 'PCIe 4.0', '1 TB · 5,150 MB/s · Gaming', { color3d: '#18181b', notes: 'Alta velocidad PCIe 4.0 para cargas rápidas en videojuegos.' }),
      m('nvme-crucial-p3p-1tb', 'Crucial', 'P3 Plus 1 TB', 'PCIe 4.0', '1 TB · 5,000 MB/s', { color3d: '#0d9488', notes: 'Buena alternativa Gen4 para presupuestos ajustados.' }),
      m('nvme-samsung-980p-1tb', 'Samsung', '980 PRO 1 TB', 'PCIe 4.0', '1 TB · 7,000 MB/s · DRAM', { color3d: '#334155', notes: 'Satura casi por completo el bus PCIe 4.0 x4.' }),
      m('nvme-lexar-nm790-1tb', 'Lexar', 'NM790 1 TB', 'PCIe 4.0', '1 TB · 7,400 MB/s · Baja temp.', { color3d: '#475569', notes: 'Controladora eficiente de bajo calentamiento, ideal para Mini-ITX.' }),
      m('nvme-kingston-kc3000-1tb', 'Kingston', 'KC3000 1 TB', 'PCIe 4.0', '1 TB · 7,000 MB/s · Grafeno', { color3d: '#dc2626', notes: 'Incluye disipador fino de grafeno para cargas sostenidas.' }),
      m('nvme-wd-sn850x-2tb', 'Western Digital', 'WD Black SN850X 2 TB', 'PCIe 4.0', '2 TB · 7,300 MB/s · Gaming Pro', { color3d: '#18181b', notes: '2 TB rápidos para juegos modernos de gran tamaño y edición.' }),
      m('nvme-samsung-990p-2tb', 'Samsung', '990 PRO 2 TB', 'PCIe 4.0', '2 TB · 7,450 MB/s · Tope Gen4', { color3d: '#0f172a', notes: 'Excelente respuesta aleatoria IOPS para compilación y video.' }),
      m('nvme-seagate-530-2tb', 'Seagate', 'FireCuda 530 2 TB', 'PCIe 4.0', '2 TB · 7,300 MB/s · Alta TBW', { color3d: '#ea580c', notes: 'Gran durabilidad de escritura (TBW) para creación de contenido.' }),
      m('nvme-corsair-mp600-2tb', 'Corsair', 'MP600 PRO LPX 2 TB', 'PCIe 4.0', '2 TB · 7,100 MB/s · Disipador', { color3d: '#374151', notes: 'Viene con disipador de aluminio compacto.' }),
      m('nvme-sabrent-r4p-2tb', 'Sabrent', 'Rocket 4 Plus 2 TB', 'PCIe 4.0', '2 TB · 7,100 MB/s', { color3d: '#0284c7', notes: 'Unidad enfocada en transferencia de archivos pesados.' }),
      m('nvme-xpg-s70-2tb', 'ADATA XPG', 'Gammix S70 Blade 2 TB', 'PCIe 4.0', '2 TB · 7,400 MB/s', { color3d: '#b91c1c', notes: 'Incluye placa térmica delgada de aluminio.' }),
      m('nvme-crucial-t500-2tb', 'Crucial', 'T500 2 TB', 'PCIe 4.0', '2 TB · 7,400 MB/s · Eficiencia', { color3d: '#047857', notes: 'Memoria NAND de 232 capas con gran eficiencia por vatio.' }),
      m('nvme-crucial-t700-4tb', 'Crucial', 'T700 4 TB', 'PCIe 5.0', '4 TB · 12,400 MB/s · Gen5', { color3d: '#4f46e5', notes: 'SSD PCIe 5.0 extremo para mover gigabytes por segundo en video 8K.' }),
      m('nvme-corsair-mp700-4tb', 'Corsair', 'MP700 PRO 4 TB', 'PCIe 5.0', '4 TB · 12,400 MB/s · Gen5', { color3d: '#7c3aed', notes: 'Alcanza más de 12 GB/s secuenciales con refrigeración dedicada.' }),
      m('nvme-samsung-990p-4tb', 'Samsung', '990 PRO 4 TB', 'PCIe 4.0', '4 TB · 7,450 MB/s · Masivo', { color3d: '#1e293b', notes: '4 TB de almacenamiento rápido en una sola ranura M.2.' })
    ],

    gpu: [
      m('gpu-none-igpu', 'iGPU', 'Gráficos Integrados (sin dedicada)', 'Integrada en CPU', '0W extra · 0 mm · Solo si CPU tiene iGPU', { brandColor: '#64748b', tdpW: 0, lengthMm: 0, fans: 0, tier: 0, requiresCpuIgpu: true, notes: 'Ahorra dinero y energía en equipos de oficina si el procesador incluye iGPU.' }),
      m('gpu-nv-1650', 'NVIDIA', 'GeForce GTX 1650 4GB', 'Turing', '4 GB GDDR6 · 75W · 180 mm · 1-2 fans', { brandColor: '#16A34A', tdpW: 75, lengthMm: 180, fans: 1, tier: 1, notes: 'Consume solo 75W y cabe en casi cualquier gabinete Mini-ITX.' }),
      m('gpu-nv-3050', 'NVIDIA', 'GeForce RTX 3050 6GB', 'Ampere', '6 GB GDDR6 · 70W · 200 mm · Ray Tracing', { brandColor: '#16A34A', tdpW: 70, lengthMm: 200, fans: 2, tier: 2, notes: 'Introduce DLSS y Ray Tracing básico con consumo muy contenido.' }),
      m('gpu-nv-3060', 'NVIDIA', 'GeForce RTX 3060 12GB', 'Ampere', '12 GB GDDR6 · 170W · 242 mm · 2 fans', { brandColor: '#16A34A', tdpW: 170, lengthMm: 242, fans: 2, tier: 3, notes: 'Sus 12 GB de VRAM la hacen muy popular para 1080p e IA ligera.' }),
      m('gpu-nv-4060', 'NVIDIA', 'GeForce RTX 4060 8GB', 'Ada Lovelace', '8 GB GDDR6 · 115W · 240 mm · DLSS 3', { brandColor: '#15803D', tdpW: 115, lengthMm: 240, fans: 2, tier: 3, notes: 'Muy eficiente (115W) con generación de fotogramas DLSS 3.' }),
      m('gpu-nv-4060ti', 'NVIDIA', 'GeForce RTX 4060 Ti 16GB', 'Ada Lovelace', '16 GB GDDR6 · 165W · 260 mm · 2 fans', { brandColor: '#15803D', tdpW: 165, lengthMm: 260, fans: 2, tier: 4, notes: '16 GB de VRAM útiles para renderizado 3D y modelos locales.' }),
      m('gpu-nv-4070s', 'NVIDIA', 'GeForce RTX 4070 Super 12GB', 'Ada Lovelace', '12 GB GDDR6X · 220W · 295 mm · 3 fans', { brandColor: '#166534', tdpW: 220, lengthMm: 295, fans: 3, tier: 5, notes: 'Potencia sólida para 1440p a altos FPS y streaming NVENC.' }),
      m('gpu-nv-4070tis', 'NVIDIA', 'GeForce RTX 4070 Ti Super 16GB', 'Ada Lovelace', '16 GB GDDR6X · 285W · 310 mm · 3 fans', { brandColor: '#166534', tdpW: 285, lengthMm: 310, fans: 3, tier: 5, notes: 'Bus de 256 bits y 16 GB para 4K de entrada y creación.' }),
      m('gpu-nv-4080s', 'NVIDIA', 'GeForce RTX 4080 Super 16GB', 'Ada Lovelace', '16 GB GDDR6X · 320W · 325 mm · 3 fans', { brandColor: '#14532D', tdpW: 320, lengthMm: 325, fans: 3, tier: 6, notes: 'Gráfica larga (325 mm): no cabe en chasis Mini-ITX ni Micro-ATX cortos.' }),
      m('gpu-nv-4090', 'NVIDIA', 'GeForce RTX 4090 24GB', 'Ada Lovelace', '24 GB GDDR6X · 450W · 355 mm · 3 fans', { brandColor: '#14532D', tdpW: 450, lengthMm: 355, fans: 3, tier: 7, notes: 'Coloso de 450W y 355 mm: exige torre ATX/Full Tower y fuente ≥ 850-1000W.' }),
      m('gpu-amd-580', 'AMD Radeon', 'RX 580 8GB', 'Polaris', '8 GB GDDR5 · 185W · 240 mm · 2 fans', { brandColor: '#DC2626', tdpW: 185, lengthMm: 240, fans: 2, tier: 2, notes: 'Veterana de 8 GB con buen soporte de drivers abiertos en Linux.' }),
      m('gpu-amd-6600', 'AMD Radeon', 'RX 6600 8GB', 'RDNA 2', '8 GB GDDR6 · 132W · 220 mm · 2 fans', { brandColor: '#DC2626', tdpW: 132, lengthMm: 220, fans: 2, tier: 3, notes: 'Excelente opción calidad-precio en 1080p y muy fresca.' }),
      m('gpu-amd-6700xt', 'AMD Radeon', 'RX 6700 XT 12GB', 'RDNA 2', '12 GB GDDR6 · 230W · 280 mm · 2-3 fans', { brandColor: '#B91C1C', tdpW: 230, lengthMm: 280, fans: 3, tier: 4, notes: '12 GB de VRAM holgados para texturas en resolución 1440p.' }),
      m('gpu-amd-7600', 'AMD Radeon', 'RX 7600 8GB', 'RDNA 3', '8 GB GDDR6 · 165W · 240 mm · 2 fans', { brandColor: '#DC2626', tdpW: 165, lengthMm: 240, fans: 2, tier: 3, notes: 'Generación RDNA 3 con codificación AV1 para streaming.' }),
      m('gpu-amd-7700xt', 'AMD Radeon', 'RX 7700 XT 12GB', 'RDNA 3', '12 GB GDDR6 · 245W · 295 mm · 3 fans', { brandColor: '#B91C1C', tdpW: 245, lengthMm: 295, fans: 3, tier: 4, notes: 'Gran rendimiento bruto en 1440p con FSR.' }),
      m('gpu-amd-7800xt', 'AMD Radeon', 'RX 7800 XT 16GB', 'RDNA 3', '16 GB GDDR6 · 263W · 305 mm · 3 fans', { brandColor: '#991B1B', tdpW: 263, lengthMm: 305, fans: 3, tier: 5, notes: '16 GB de VRAM competitivos frente a opciones más costosas.' }),
      m('gpu-amd-7900xtx', 'AMD Radeon', 'RX 7900 XTX 24GB', 'RDNA 3', '24 GB GDDR6 · 355W · 340 mm · 3 fans', { brandColor: '#7F1D1D', tdpW: 355, lengthMm: 340, fans: 3, tier: 6, notes: 'Buque insignia de AMD con 24 GB VRAM y chiplet; requiere chasis largo.' }),
      m('gpu-intel-a580', 'Intel', 'Arc A580 8GB', 'Alchemist', '8 GB GDDR6 · 185W · 255 mm · 2 fans', { brandColor: '#2563EB', tdpW: 185, lengthMm: 255, fans: 2, tier: 2, notes: 'Tercer competidor en GPUs; destaca en codificación AV1 y buen precio.' }),
      m('gpu-intel-a750', 'Intel', 'Arc A750 8GB Limited', 'Alchemist', '8 GB GDDR6 · 225W · 250 mm · 2 fans', { brandColor: '#2563EB', tdpW: 225, lengthMm: 250, fans: 2, tier: 3, notes: 'Diseño compacto de 250 mm con estética azul/negra muy limpia.' }),
      m('gpu-intel-b580', 'Intel', 'Arc B580 12GB', 'Battlemage', '12 GB GDDR6 · 190W · 268 mm · 2 fans', { brandColor: '#1D4ED8', tdpW: 190, lengthMm: 268, fans: 2, tier: 4, notes: 'Segunda generación Intel Arc con 12 GB VRAM y gran salto en 1440p.' })
    ],

    psu: [
      m('psu-evga-400', 'EVGA', '400 N1 400W', 'Estándar', '400W · No modular · Oficina', { watts: 400, eff: 'Estándar', color3d: '#334155', notes: 'Suficiente solo para PCs básicos sin tarjeta gráfica exigente.' }),
      m('psu-cm-450', 'Cooler Master', 'MWE 450 Bronze V2', '80+ Bronze', '450W · 80+ Bronze · Silenciosa', { watts: 450, eff: '80+ Bronze', color3d: '#273545', notes: 'Buena eficiencia de entrada para equipos con gráficos integrados o GTX 1650.' }),
      m('psu-tt-500', 'Thermaltake', 'Smart 500W', '80+ White', '500W · 80+ White · Fija', { watts: 500, eff: '80+ White', color3d: '#1e293b', notes: 'Cubre configuraciones básicas con GPUs de bajo consumo.' }),
      m('psu-msi-550', 'MSI', 'MAG A550BN 550W', '80+ Bronze', '550W · 80+ Bronze · DC-DC', { watts: 550, eff: '80+ Bronze', color3d: '#293241', notes: 'Regulación DC-DC estable para gaming 1080p de entrada.' }),
      m('psu-corsair-550', 'Corsair', 'CX550 550W', '80+ Bronze', '550W · 80+ Bronze', { watts: 550, eff: '80+ Bronze', color3d: '#334155', notes: 'Fuente clásica confiable para PCs de estudio y gama media.' }),
      m('psu-evga-600', 'EVGA', '600 BR 600W', '80+ Bronze', '600W · 80+ Bronze', { watts: 600, eff: '80+ Bronze', color3d: '#1f2937', notes: 'Margen cómodo para CPUs de 65W + RTX 4060 / RX 7600.' }),
      m('psu-seasonic-650g', 'Seasonic', 'Focus GX-650 (SFX/ATX)', '80+ Gold', '650W · 80+ Gold · Full Modular', { watts: 650, eff: '80+ Gold', color3d: '#475569', notes: 'Modular: conectas solo los cables que usas, clave en cajas compactas.' }),
      m('psu-msi-650bn', 'MSI', 'MAG A650BN 650W', '80+ Bronze', '650W · 80+ Bronze', { watts: 650, eff: '80+ Bronze', color3d: '#283645', notes: 'Muy popular en PCs gaming 1080p/1440p equilibradas.' }),
      m('psu-corsair-650', 'Corsair', 'RM650 650W', '80+ Gold', '650W · 80+ Gold · Zero RPM', { watts: 650, eff: '80+ Gold', color3d: '#1e293b', notes: 'Ventilador detenido en baja carga para silencio total.' }),
      m('psu-bequiet-650', 'be quiet!', 'Pure Power 12 M 650W', '80+ Gold ATX 3.0', '650W · 80+ Gold · ATX 3.0', { watts: 650, eff: '80+ Gold', color3d: '#27272a', notes: 'Incluye cable nativo 12VHPWR PCIe 5.0.' }),
      m('psu-gigabyte-750', 'Gigabyte', 'UD750GM 750W', '80+ Gold', '750W · 80+ Gold · Modular', { watts: 750, eff: '80+ Gold', color3d: '#2d3748', notes: 'Potencia sólida para RTX 4070 Super / RX 7800 XT.' }),
      m('psu-corsair-750', 'Corsair', 'RM750e 750W', '80+ Gold ATX 3.0', '750W · 80+ Gold · Modular', { watts: 750, eff: '80+ Gold', color3d: '#1e293b', notes: 'Estándar ATX 3.0 listo para picos transitorios de GPU.' }),
      m('psu-seasonic-750', 'Seasonic', 'Vertex GX-750 750W', '80+ Gold', '750W · 80+ Gold · 10 años gar.', { watts: 750, eff: '80+ Gold', color3d: '#334155', notes: 'Componentes japoneses de alta estabilidad eléctrica.' }),
      m('psu-cm-850w', 'Cooler Master', 'V850 Gold V2 Blanco', '80+ Gold', '850W · 80+ Gold · Blanca', { watts: 850, eff: '80+ Gold', color3d: '#cbd5e1', notes: 'Acabado blanco modular ideal para gabinetes Snow White.' }),
      m('psu-msi-850g', 'MSI', 'MPG A850G PCIE5', '80+ Gold ATX 3.0', '850W · 80+ Gold · 12VHPWR', { watts: 850, eff: '80+ Gold', color3d: '#1e293b', notes: 'Alimenta sin apuros GPUs de 300-355W y CPUs K/Ryzen 9.' }),
      m('psu-corsair-850x', 'Corsair', 'RM850x Shift 850W', '80+ Gold', '850W · 80+ Gold · Conectores lat.', { watts: 850, eff: '80+ Gold', color3d: '#0f172a', notes: 'Conectores laterales que facilitan la gestión de cables.' }),
      m('psu-bequiet-1000', 'be quiet!', 'Straight Power 12 1000W', '80+ Platinum', '1000W · 80+ Platinum · ATX 3.0', { watts: 1000, eff: '80+ Platinum', color3d: '#18181b', notes: 'Eficiencia >92% y silencio para estaciones RTX 4090 / Ryzen 9.' }),
      m('psu-asus-1000', 'ASUS ROG', 'Strix 1000W Aura Gold', '80+ Gold RGB', '1000W · 80+ Gold · Aura RGB', { watts: 1000, eff: '80+ Gold', color3d: '#7f1d1d', notes: 'Disipadores ROG internos con acento gaming.' }),
      m('psu-seasonic-1000', 'Seasonic', 'Prime PX-1000 1000W', '80+ Platinum', '1000W · 80+ Platinum · Pro', { watts: 1000, eff: '80+ Platinum', color3d: '#475569', notes: 'Riel +12V ultraestable para workstations.' }),
      m('psu-corsair-1200', 'Corsair', 'HX1200i 1200W', '80+ Platinum', '1200W · 80+ Platinum · Digital', { watts: 1200, eff: '80+ Platinum', color3d: '#0f172a', notes: 'Monitoreo digital por USB y reserva masiva de potencia.' })
    ],

    cooler: [
      m('clr-intel-stock', 'Intel', 'Laminar RM1 Stock', 'Stock Aire', 'Hasta 65W TDP · Bajo perfil', { maxTdp: 75, style3d: 'stock', color3d: '#2563EB', notes: 'Incluido en CPUs no-K de 65W; insuficiente para i7/i9 desbloqueados.' }),
      m('clr-amd-stealth', 'AMD', 'Wraith Stealth Stock', 'Stock Aire', 'Hasta 65W TDP · Compacto', { maxTdp: 75, style3d: 'stock', color3d: '#EA580C', notes: 'Disipador básico incluido con Ryzen 5 5600/7600.' }),
      m('clr-amd-prism', 'AMD', 'Wraith Prism RGB', 'Stock Pro', 'Hasta 105W TDP · Heatpipes + RGB', { maxTdp: 110, style3d: 'stock', color3d: '#dc2626', notes: 'Disipador de cobre con anillo RGB para Ryzen 7.' }),
      m('clr-noctua-l9', 'Noctua', 'NH-L9a/i Chromax', 'Bajo Perfil', 'Hasta 95W TDP · Mini-ITX', { maxTdp: 95, style3d: 'stock', color3d: '#334155', notes: 'Diseñado específicamente para cajas Mini-ITX estrechas.' }),
      m('clr-id-214', 'ID-COOLING', 'SE-214-XT ARGB', 'Torre 120mm', 'Hasta 150W TDP · 4 Heatpipes', { maxTdp: 150, style3d: 'tower', color3d: '#38bdf8', notes: 'Torre económica que mejora 15-20 °C frente al cooler de fábrica.' }),
      m('clr-deepcool-ak400', 'DeepCool', 'AK400 Zero Dark', 'Torre 120mm', 'Hasta 180W TDP · 4 Heatpipes', { maxTdp: 180, style3d: 'tower', color3d: '#334155', notes: 'Torre negra limpia de gran flujo silencioso.' }),
      m('clr-cm-hyper212', 'Cooler Master', 'Hyper 212 Black', 'Torre 120mm', 'Hasta 160W TDP · Clásico', { maxTdp: 160, style3d: 'tower', color3d: '#475569', notes: 'El disipador torre más conocido para gamas medias.' }),
      m('clr-bequiet-pure2', 'be quiet!', 'Pure Rock 2 FX', 'Torre 120mm', 'Hasta 150W TDP · Silencioso', { maxTdp: 150, style3d: 'tower', color3d: '#f97316', notes: 'Optimizado para baja sonoridad con anillo ARGB.' }),
      m('clr-thermalright-ax120', 'Thermalright', 'Assassin X 120 R SE', 'Torre 120mm', 'Hasta 170W TDP · Blanco/ARGB', { maxTdp: 170, style3d: 'tower', color3d: '#e2e8f0', notes: 'Gran rendimiento térmico a costo contenido.' }),
      m('clr-noctua-u12s', 'Noctua', 'NH-U12S Redux', 'Torre 120mm', 'Hasta 180W TDP · Precisión', { maxTdp: 180, style3d: 'tower', color3d: '#94a3b8', notes: 'Ventilador industrial de larga vida útil.' }),
      m('clr-thermalright-pa120', 'Thermalright', 'Peerless Assassin 120 SE', 'Doble Torre', 'Hasta 240W TDP · 6 Heatpipes', { maxTdp: 240, style3d: 'dual', color3d: '#64748b', notes: 'Doble bloque de aletas capaz de enfriar Ryzen 7/9 e i7.' }),
      m('clr-deepcool-ak620', 'DeepCool', 'AK620 Digital', 'Doble Torre', 'Hasta 260W TDP · Pantalla temp.', { maxTdp: 260, style3d: 'dual', color3d: '#22d3ee', notes: 'Doble torre con visor superior de temperatura CPU.' }),
      m('clr-noctua-d15', 'Noctua', 'NH-D15 Chromax.Black', 'Doble Torre', 'Hasta 250W TDP · Referencia aire', { maxTdp: 250, style3d: 'dual', color3d: '#1e293b', notes: 'El rey de refrigeración por aire; requiere gabinete ancho.' }),
      m('clr-bequiet-drp5', 'be quiet!', 'Dark Rock Pro 5', 'Doble Torre', 'Hasta 270W TDP · Silencio ext.', { maxTdp: 270, style3d: 'dual', color3d: '#27272a', notes: 'Mantiene temperaturas bajas con mínimo ruido.' }),
      m('clr-cm-ml240', 'Cooler Master', 'MasterLiquid 240L Core', 'Líquida AIO 240', 'Hasta 230W TDP · Radiador 240mm', { maxTdp: 230, style3d: 'aio', color3d: '#38bdf8', notes: 'Bomba sobre CPU + radiador con líquido refrigerante.' }),
      m('clr-corsair-h100i', 'Corsair', 'iCUE H100i RGB Elite', 'Líquida AIO 240', 'Hasta 250W TDP · ARGB', { maxTdp: 250, style3d: 'aio', color3d: '#a855f7', notes: 'Ideal para cajas ATX y CPUs de 125-170W.' }),
      m('clr-arctic-lf3-240', 'ARCTIC', 'Liquid Freezer III 240', 'Líquida AIO 240', 'Hasta 260W TDP · VRM Fan', { maxTdp: 260, style3d: 'aio', color3d: '#0ea5e9', notes: 'Incluye mini ventilador en la bomba para enfriar también el VRM.' }),
      m('clr-nzxt-kraken240', 'NZXT', 'Kraken 240 LCD', 'Líquida AIO 240', 'Hasta 250W TDP · Pantalla LCD', { maxTdp: 250, style3d: 'aio', color3d: '#6366f1', notes: 'Muestra temperatura en tiempo real sobre el bloque de CPU.' }),
      m('clr-corsair-h150i', 'Corsair', 'iCUE H150i Elite 360mm', 'Líquida AIO 360', 'Hasta 320W TDP · Triple fan', { maxTdp: 320, style3d: 'aio', color3d: '#22d3ee', notes: 'Diseñada para Intel Core i9-14900K y AMD Ryzen 9 9950X bajo carga.' }),
      m('clr-asus-ryujin360', 'ASUS ROG', 'Ryujin III 360 ARGB', 'Líquida AIO 360', 'Hasta 350W TDP · Extrema', { maxTdp: 350, style3d: 'aio', color3d: '#ef4444', notes: 'Máxima capacidad de disipación para estaciones 4K y Full Tower.' })
    ],

    hdd: [
      m('hdd-sg-1tb', 'Seagate', 'BarraCuda 1 TB', 'HDD 3.5"', '7200 RPM · SATA III 6 Gbps', { color3d: '#64748b', notes: 'Disco mecánico clásico para respaldos y documentos.' }),
      m('hdd-wd-1tb', 'Western Digital', 'WD Blue 1 TB', 'HDD 3.5"', '7200 RPM · SATA III', { color3d: '#2563eb', notes: 'Almacenamiento secundario económico para archivos escolares.' }),
      m('hdd-toshiba-1tb', 'Toshiba', 'P300 1 TB', 'HDD 3.5"', '7200 RPM · 64 MB Caché', { color3d: '#dc2626', notes: 'Unidad magnética confiable para archivos multimedia.' }),
      m('hdd-sg-2tb', 'Seagate', 'BarraCuda 2 TB', 'HDD 3.5"', '7200 RPM · 256 MB Caché', { color3d: '#475569', notes: 'Doble capacidad para biblioteca de fotos, videos y backups.' }),
      m('hdd-wd-2tb', 'Western Digital', 'WD Blue 2 TB', 'HDD 3.5"', '5400/7200 RPM · Silencioso', { color3d: '#1d4ed8', notes: 'Bajo ruido acústico para escritorios domésticos.' }),
      m('hdd-wd-black-2tb', 'Western Digital', 'WD Black 2 TB', 'HDD 3.5" Pro', '7200 RPM · Alto desempeño', { color3d: '#18181b', notes: 'Orientado a cargas frecuentes de lectura/escritura.' }),
      m('hdd-sg-4tb', 'Seagate', 'IronWolf 4 TB', 'HDD NAS', '5400 RPM · CMR 24/7', { color3d: '#ea580c', notes: 'Tecnología CMR diseñada para funcionar 24/7 sin perder rendimiento.' }),
      m('hdd-wd-red-4tb', 'Western Digital', 'WD Red Plus 4 TB', 'HDD NAS', '5400 RPM · CMR · 4 TB', { color3d: '#b91c1c', notes: 'Ideal para copias de seguridad masivas (regla 3-2-1).' }),
      m('hdd-toshiba-4tb', 'Toshiba', 'X300 Performance 4 TB', 'HDD 3.5"', '7200 RPM · 256 MB Caché', { color3d: '#991b1b', notes: 'Gran capacidad y velocidad mecánica para creadores.' }),
      m('hdd-sg-8tb', 'Seagate', 'Barracuda Pro / Exos 8 TB', 'HDD 3.5" XL', '7200 RPM · 8 TB Archivo', { color3d: '#0f172a', notes: '8 TB para proyectos de video 4K y archivo histórico.' }),
      m('sata-kingston-a400-480', 'Kingston', 'A400 480 GB', 'SSD SATA 2.5"', '500 MB/s · Sin partes móviles', { color3d: '#334155', notes: 'SSD SATA 10x más rápido y resistente a golpes que un HDD.' }),
      m('sata-crucial-bx500-1tb', 'Crucial', 'BX500 1 TB', 'SSD SATA 2.5"', '540 MB/s · 1 TB', { color3d: '#0f766e', notes: 'Actualización económica para revivir equipos sin ranura M.2 libre.' }),
      m('sata-crucial-mx500-1tb', 'Crucial', 'MX500 1 TB', 'SSD SATA 2.5"', '560 MB/s · Caché DRAM', { color3d: '#0d9488', notes: 'Uno de los SSD SATA más fiables con DRAM integrada.' }),
      m('sata-samsung-870evo-1tb', 'Samsung', '870 EVO 1 TB', 'SSD SATA 2.5"', '560 MB/s · Alta resistencia', { color3d: '#1e293b', notes: 'Referencia en SSD SATA 2.5" por su controlador y duración.' }),
      m('sata-wd-blue-1tb', 'Western Digital', 'WD Blue SA510 1 TB', 'SSD SATA 2.5"', '560 MB/s · 1 TB', { color3d: '#2563eb', notes: 'Silencioso, fresco y rápido por cable SATA.' }),
      m('sata-sandisk-plus-1tb', 'SanDisk', 'SSD Plus 1 TB', 'SSD SATA 2.5"', '535 MB/s · 1 TB', { color3d: '#dc2626', notes: 'Unidad SATA ligera para juegos adicionales.' }),
      m('sata-team-gx2-1tb', 'TeamGroup', 'Vulcan Z 1 TB', 'SSD SATA 2.5"', '550 MB/s · Carcasa aluminio', { color3d: '#475569', notes: 'Almacenamiento secundario rápido sin ruido mecánico.' }),
      m('sata-crucial-mx500-2tb', 'Crucial', 'MX500 2 TB', 'SSD SATA 2.5"', '560 MB/s · 2 TB', { color3d: '#0f766e', notes: '2 TB silenciosos conectados al puerto SATA III.' }),
      m('sata-samsung-870qvo-2tb', 'Samsung', '870 QVO 2 TB', 'SSD SATA 2.5"', '560 MB/s · 2 TB QLC', { color3d: '#334155', notes: 'Enfocado en guardar grandes bibliotecas de juegos y media.' }),
      m('sata-samsung-870evo-4tb', 'Samsung', '870 EVO 4 TB', 'SSD SATA 2.5"', '560 MB/s · 4 TB TLC', { color3d: '#0f172a', notes: '4 TB de almacenamiento sólido SATA de alto aguante.' })
    ],

    wifi: [
      m('wf-tplink-ac1200', 'TP-Link', 'Archer T4E AC1200', 'Wi-Fi 5', '867 Mbps · PCIe x1', { color3d: '#16a34a' }),
      m('wf-tplink-tx55e', 'TP-Link', 'Archer TX55E AX3000', 'Wi-Fi 6', '2402 Mbps · BT 5.2', { color3d: '#15803d' }),
      m('wf-tplink-txe75e', 'TP-Link', 'Archer TXE75E AXE5400', 'Wi-Fi 6E', 'Banda 6 GHz · BT 5.3', { color3d: '#dc2626' }),
      m('wf-asus-pce-ax3000', 'ASUS', 'PCE-AX3000', 'Wi-Fi 6', 'AX3000 · Antenas externas', { color3d: '#1e293b' }),
      m('wf-asus-pce-be92', 'ASUS', 'PCE-BE92BT', 'Wi-Fi 7', 'BE9400 · Tri-banda 6 GHz', { color3d: '#7c3aed' }),
      m('wf-intel-ax200', 'Intel', 'AX200 Desktop Kit', 'Wi-Fi 6', '2.4 Gbps · Baja latencia', { color3d: '#2563eb' }),
      m('wf-intel-ax210', 'Intel', 'AX210 PCIe Adapter', 'Wi-Fi 6E', '6 GHz · BT 5.3', { color3d: '#1d4ed8' }),
      m('wf-intel-be200', 'Intel', 'BE200 Tri-Band', 'Wi-Fi 7', '5.8 Gbps · MLO', { color3d: '#0284c7' }),
      m('wf-gigabyte-wbax210', 'Gigabyte', 'GC-WBAX210', 'Wi-Fi 6E', 'Base magnética · BT 5.3', { color3d: '#ea580c' }),
      m('wf-msi-herald-be', 'MSI', 'Herald-BE NCM865', 'Wi-Fi 7', '320 MHz · BT 5.4', { color3d: '#b91c1c' }),
      m('wf-fenvi-ax3000', 'Fenvi', 'FV-AX3000 Pro', 'Wi-Fi 6', 'Disipador rojo · BT 5.2', { color3d: '#dc2626' }),
      m('wf-dlink-dwa582', 'D-Link', 'DWA-582 AC1200', 'Wi-Fi 5', 'Doble banda estándar', { color3d: '#0f766e' }),
      m('wf-edup-ax3000', 'EDUP', 'EP-9636GS', 'Wi-Fi 6', 'Intel AX200 · BT 5.2', { color3d: '#334155' }),
      m('wf-cudy-we3000', 'Cudy', 'WE3000 AX3000', 'Wi-Fi 6', 'OFDMA + MU-MIMO', { color3d: '#0284c7' }),
      m('wf-mercusys-ma80xe', 'Mercusys', 'MA80XE AX3000', 'Wi-Fi 6', 'Antenas orientables', { color3d: '#0d9488' }),
      m('wf-netgear-a8000-pcie', 'ASUS', 'PCE-AC58BT', 'Wi-Fi 5 Pro', '160 MHz · BT 5.0', { color3d: '#475569' }),
      m('wf-tplink-tbe550e', 'TP-Link', 'Archer TBE550E', 'Wi-Fi 7', 'BE9300 · Pantalla estado', { color3d: '#0ea5e9' }),
      m('wf-gigabyte-wbax200', 'Gigabyte', 'GC-WBAX200', 'Wi-Fi 6', '2x2 MU-MIMO', { color3d: '#f97316' }),
      m('wf-asus-xg-c100c', 'ASUS', 'XG-C100C + Wi-Fi Combo', '10G/Wi-Fi', 'Alta velocidad estudio', { color3d: '#991b1b' }),
      m('wf-fenvi-t919', 'Fenvi', 'FV-T919 BCM94360', 'Wi-Fi AC', '4 antenas · Doble banda', { color3d: '#374151' })
    ],

    'rear-fan': [
      m('rf-arctic-p12', 'ARCTIC', 'P12 PWM PST', '120 mm', '56 CFM · Estático silencioso', { color3d: '#475569' }),
      m('rf-noctua-nf-a12', 'Noctua', 'NF-A12x25 Chromax', '120 mm Pro', '60 CFM · 22 dBA', { color3d: '#1e293b' }),
      m('rf-corsair-af120', 'Corsair', 'AF120 Elite', '120 mm', '59 CFM · Fluido', { color3d: '#334155' }),
      m('rf-corsair-qx120-rgb', 'Corsair', 'iCUE LINK QX120 RGB', '120 mm RGB', '63 CFM · Anillo doble', { color3d: '#22d3ee' }),
      m('rf-lianli-uni-sl120', 'Lian Li', 'UNI FAN SL120 V2', '120 mm RGB', '64 CFM · Blanco/ARGB', { color3d: '#e2e8f0' }),
      m('rf-bequiet-sw4', 'be quiet!', 'Silent Wings 4', '120 mm', '48 CFM · 18 dBA ultra', { color3d: '#27272a' }),
      m('rf-cm-sickleflow', 'Cooler Master', 'SickleFlow 120 ARGB', '120 mm RGB', '62 CFM · ARGB', { color3d: '#a855f7' }),
      m('rf-deepcool-fc120', 'DeepCool', 'FC120 ARGB', '120 mm RGB', '61 CFM · Encadenable', { color3d: '#38bdf8' }),
      m('rf-nzxt-f120-rgb', 'NZXT', 'F120 RGB Core', '120 mm RGB', '78 CFM · Alto flujo', { color3d: '#6366f1' }),
      m('rf-thermalright-tlc12', 'Thermalright', 'TL-C12C-S ARGB', '120 mm RGB', '66 CFM · Económico', { color3d: '#2dd4bf' }),
      m('rf-fractal-aspect', 'Fractal', 'Aspect 12 RGB', '120 mm RGB', '56 CFM · Suave', { color3d: '#60a5fa' }),
      m('rf-phanteks-t30', 'Phanteks', 'T30-120', '120 mm (30mm)', '101 CFM · Industrial', { color3d: '#64748b' }),
      m('rf-noctua-s12a', 'Noctua', 'NF-S12A PWM', '120 mm Flujo', '63 CFM · Extracción', { color3d: '#92400e' }),
      m('rf-arctic-f12', 'ARCTIC', 'F12 PWM', '120 mm', '53 CFM · Extracción caja', { color3d: '#94a3b8' }),
      m('rf-montech-ax120', 'Montech', 'AX120 ARGB Blanco', '120 mm RGB', '59 CFM · Blanco', { color3d: '#f1f5f9' }),
      m('rf-thermaltake-swafan', 'Thermaltake', 'SWAFAN EX12 RGB', '120 mm RGB', '57 CFM · Aspa reversible', { color3d: '#f97316' }),
      m('rf-xpg-vento', 'ADATA XPG', 'Vento Pro 120', '120 mm Pro', '75 CFM · Nidec', { color3d: '#dc2626' }),
      m('rf-silverstone-ap120', 'SilverStone', 'Air Penetrator 120i', '120 mm', '61 CFM · Rejilla dir.', { color3d: '#0284c7' }),
      m('rf-cougar-mhp120', 'Cougar', 'MHP120', '120 mm', '82 CFM · Alto flujo', { color3d: '#f59e0b' }),
      m('rf-msi-silentgale', 'MSI', 'Silent Gale P12', '120 mm', '56 CFM · Silencioso', { color3d: '#374151' })
    ],

    'front-fans': [
      m('ff-arctic-3pack', 'ARCTIC', 'P12 PWM PST (Pack x3)', '3x 120 mm', 'Admisión silenciosa sin LED', { color3d: '#475569' }),
      m('ff-corsair-rs120', 'Corsair', 'RS120 ARGB (Pack x3)', '3x 120 mm RGB', '72 CFM · ARGB Cian/Magenta', { color3d: '#22d3ee' }),
      m('ff-lianli-inf', 'Lian Li', 'UNI FAN SL-Infinity x3', '3x 120 mm RGB', 'Espejo infinito · Blanco', { color3d: '#e2e8f0' }),
      m('ff-cm-mf120', 'Cooler Master', 'MasterFan MF120 Halo x3', '3x 120 mm RGB', 'Doble aro LED', { color3d: '#a855f7' }),
      m('ff-bequiet-lb120', 'be quiet!', 'Light Wings 120 (Pack x3)', '3x 120 mm RGB', 'Silencio + aro sutil', { color3d: '#f97316' }),
      m('ff-noctua-chromax3', 'Noctua', '3x NF-A12x25 Chromax', '3x 120 mm Pro', 'Máxima durabilidad sin RGB', { color3d: '#1e293b' }),
      m('ff-deepcool-fc120-3', 'DeepCool', 'FC120-3 IN 1 ARGB', '3x 120 mm RGB', 'Cable único unificado', { color3d: '#38bdf8' }),
      m('ff-nzxt-f120-3', 'NZXT', 'F120 RGB Duo Triple', '3x 120 mm RGB', 'Iluminación doble cara', { color3d: '#6366f1' }),
      m('ff-thermalright-3', 'Thermalright', 'TL-C12C-S X3 ARGB', '3x 120 mm RGB', 'Alto flujo económico', { color3d: '#2dd4bf' }),
      m('ff-fractal-aspect-3', 'Fractal', 'Aspect 12 RGB x3', '3x 120 mm RGB', 'Flujo equilibrado', { color3d: '#60a5fa' }),
      m('ff-thermaltake-tough3', 'Thermaltake', 'TOUGHFAN 12 Pro x3', '3x 120 mm Pro', 'Alta presión estática', { color3d: '#334155' }),
      m('ff-phanteks-d30', 'Phanteks', 'D30-120 Regular x3', '3x 120 mm RGB', '30 mm espesor', { color3d: '#8b5cf6' }),
      m('ff-corsair-lx120', 'Corsair', 'iCUE LINK LX120 x3', '3x 120 mm RGB', 'Aro dual · Blanco/Negro', { color3d: '#06b6d4' }),
      m('ff-xpg-hurricane', 'ADATA XPG', 'Hurricane 120 ARGB x3', '3x 120 mm RGB', 'Aspas dobles', { color3d: '#ef4444' }),
      m('ff-montech-rx120', 'Montech', 'RX120 ARGB x3', '3x 120 mm RGB', 'Aspas invertidas estéticas', { color3d: '#cbd5e1' }),
      m('ff-arctic-p14-3', 'ARCTIC', 'P14 PWM (3x 140 mm)', '3x 140 mm', 'Flujo masivo para Full Tower', { color3d: '#64748b' }),
      m('ff-noctua-a14-3', 'Noctua', '3x NF-A14 PWM', '3x 140 mm Pro', 'Silencio en chasis grandes', { color3d: '#78350f' }),
      m('ff-asus-tuf-tf120', 'ASUS TUF', 'TF120 ARGB Triple', '3x 120 mm RGB', '76 CFM · Alta presión', { color3d: '#f59e0b' }),
      m('ff-gigabyte-ez3', 'Gigabyte', 'AORUS EZ Chain 120 x3', '3x 120 mm RGB', 'Acople magnético sin cables', { color3d: '#fb923c' }),
      m('ff-cougar-apolar', 'Cougar', 'Apolar 120 ARGB x3', '3x 120 mm RGB', 'Modular inalámbrico', { color3d: '#eab308' })
    ]
  };

  // Guías didácticas de diferencias entre marcas y tecnologías
  const HW_BRAND_GUIDES = {
    cpu: {
      title: 'Intel vs. AMD: Diferencias clave en Procesadores',
      items: [
        { brand: 'Intel (Azul)', summary: 'Arquitectura híbrida desde 12ª gen (núcleos P de potencia + núcleos E de eficiencia). Sockets cambian cada 2-3 gens (LGA1200 → LGA1700 → LGA1851). La "F" significa sin gráficos integrados; la "K" indica desbloqueado.' },
        { brand: 'AMD Ryzen (Naranja)', summary: 'Longevidad de socket (AM4 duró más de 6 años; AM5 soporta DDR5). Modelos "X3D" incluyen caché 3D apilada para videojuegos; modelos "G" traen gráficos Radeon potentes; AM5 ya integra iGPU básica en casi todos.' }
      ]
    },
    motherboard: {
      title: 'Placas base: Socket, Chipset, DDR y Tamaño',
      items: [
        { brand: 'Compatibilidad física', summary: 'Una placa AM4/AM5 de AMD jamás acepta un procesador Intel (ni viceversa). Además, aunque ambos usen LGA1700, una placa DDR4 tiene muesca distinta a DDR5.' },
        { brand: 'Tamaños', summary: 'Mini-ITX (17×17 cm, 2 ranuras RAM) → Micro-ATX (24×24 cm, económica) → ATX (30.5×24.4 cm, estándar) → E-ATX (grande, requiere Full Tower).' }
      ]
    },
    gpu: {
      title: 'NVIDIA GeForce vs. AMD Radeon vs. Intel Arc',
      items: [
        { brand: 'NVIDIA (Verde)', summary: 'Líder en Ray Tracing, DLSS 3/Frame Generation, CUDA para IA y codificador NVENC para streaming.' },
        { brand: 'AMD Radeon (Rojo)', summary: 'Gran cantidad de VRAM por precio (12-24 GB), tecnología FSR abierta y soporte nativo excelente en GNU/Linux.' },
        { brand: 'Intel Arc (Azul)', summary: 'Tercer competidor moderno con excelente codificación AV1 por hardware y gran valor en gamas medias.' }
      ]
    },
    ram: {
      title: 'DDR4 frente a DDR5 y Marcas',
      items: [
        { brand: 'DDR4 vs. DDR5', summary: 'DDR5 dobla el ancho de banda base (4800–6600+ MT/s) e integra gestión de voltaje en el propio módulo (PMIC). No son intercambiables físicamente.' },
        { brand: 'Dual Channel', summary: 'Instalar 2 módulos iguales (ej. 2×8 GB) en las ranuras alternas duplica el ancho de banda frente a 1 solo módulo de 16 GB.' }
      ]
    },
    cooler: {
      title: 'Refrigeración: Stock vs. Torre Aire vs. Líquida AIO',
      items: [
        { brand: 'Aire (Stock / Torre)', summary: 'Los coolers incluidos (65W) bastan para Core i3 o Ryzen 5 65W. Para CPUs de 105-250W se necesita torre de heatpipes o doble torre.' },
        { brand: 'Líquida AIO (240/360 mm)', summary: 'Transfiere el calor por circuito sellado hacia un radiador. Ideal para i9 / Ryzen 9 o gabinetes con buena estética RGB.' }
      ]
    },
    psu: {
      title: 'Fuentes de Poder: Vatios reales y Certificación 80+',
      items: [
        { brand: '80+ White / Bronze / Gold / Platinum', summary: 'Mide eficiencia energética (menos calor perdido en la factura), no potencia bruta. Seasonic, Corsair, EVGA, MSI y be quiet! destacan en estabilidad.' },
        { brand: 'Margen de seguridad', summary: 'Suma TDP de CPU + GPU + ~95W del resto y añade al menos +25% de holgura para picos y longevidad.' }
      ]
    },
    nvme: {
      title: 'SSD M.2 NVMe: PCIe 3.0 vs 4.0 vs 5.0',
      items: [
        { brand: 'Generaciones PCIe', summary: 'PCIe 3.0 (~3,500 MB/s) ya es fluido para estudio; PCIe 4.0 (~7,000 MB/s) domina gaming y edición; PCIe 5.0 (>12,000 MB/s) apunta a cargas extremas.' }
      ]
    },
    hdd: {
      title: 'HDD Mecánico vs. SSD SATA 2.5"',
      items: [
        { brand: 'HDD vs. SSD SATA', summary: 'El HDD ofrece muchos terabytes baratos (1–8 TB) para copias de seguridad; el SSD SATA (550 MB/s) elimina ruido y fragilidad a golpes.' }
      ]
    }
  };

  // 5 Presets de PC Ensamblada
  const HW_PRESETS = [
    {
      id: 'preset-oficina',
      icon: '💼',
      name: 'Oficina & Estudio Eficiente',
      tag: 'Económica · Bajo consumo · Con iGPU',
      summary: 'Ideal para clases, navegación, programación en Python/PSeInt y ofimática silenciosa sin pagar tarjeta gráfica dedicada.',
      caseSize: 'matx',
      caseStyle: 'office-black',
      models: {
        motherboard: 'mb-h610m-d4',
        cpu: 'cpu-i3-12100',
        ram: 'ram-kingston-16-d4',
        nvme: 'nvme-kingston-nv2-500',
        gpu: 'gpu-none-igpu',
        psu: 'psu-cm-450',
        cooler: 'clr-intel-stock',
        hdd: 'hdd-wd-1tb',
        wifi: 'wf-tplink-ac1200',
        'rear-fan': 'rf-arctic-p12',
        'front-fans': 'ff-arctic-3pack'
      }
    },
    {
      id: 'preset-gaming-1080',
      icon: '🎮',
      name: 'Gaming 1080p Equilibrado (AMD)',
      tag: 'AMD AM4 · Radeon · RGB',
      summary: 'Configuración clásica calidad/precio para jugar a 1080p con buen flujo de aire, luces RGB y consumo moderado.',
      caseSize: 'atx',
      caseStyle: 'gaming-rgb',
      models: {
        motherboard: 'mb-b550-am4',
        cpu: 'cpu-r5-5600x',
        ram: 'ram-corsair-16-d4-rgb',
        nvme: 'nvme-wd-sn770-1tb',
        gpu: 'gpu-amd-7600',
        psu: 'psu-msi-650bn',
        cooler: 'clr-id-214',
        hdd: 'sata-crucial-mx500-1tb',
        wifi: 'wf-tplink-tx55e',
        'rear-fan': 'rf-corsair-qx120-rgb',
        'front-fans': 'ff-corsair-rs120'
      }
    },
    {
      id: 'preset-gaming-1440',
      icon: '🚀',
      name: 'Gaming 1440p & Streaming (Intel)',
      tag: 'Intel LGA1700 · DDR5 · RTX Super',
      summary: 'Pensada para 1440p en alto, grabación con NVENC y multitarea intensa en estética Minimalista Blanca.',
      caseSize: 'atx',
      caseStyle: 'snow-white',
      models: {
        motherboard: 'mb-b760-d5',
        cpu: 'cpu-i5-14600k',
        ram: 'ram-corsair-32-d5-rgb',
        nvme: 'nvme-samsung-980p-1tb',
        gpu: 'gpu-nv-4070s',
        psu: 'psu-cm-850w',
        cooler: 'clr-deepcool-ak620',
        hdd: 'sata-samsung-870evo-1tb',
        wifi: 'wf-intel-ax210',
        'rear-fan': 'rf-lianli-uni-sl120',
        'front-fans': 'ff-lianli-inf'
      }
    },
    {
      id: 'preset-workstation-4k',
      icon: '🎬',
      name: 'Estación Creadora & IA 4K',
      tag: 'Full Tower · Ryzen 9 · RTX 4090',
      summary: 'Máxima potencia para renderizado 3D, edición 4K y modelos locales de IA con refrigeración líquida 360 mm y 1000W Platinum.',
      caseSize: 'full-tower',
      caseStyle: 'gaming-fire',
      models: {
        motherboard: 'mb-x870e-am5',
        cpu: 'cpu-r9-9950x',
        ram: 'ram-kingston-64-d5',
        nvme: 'nvme-crucial-t700-4tb',
        gpu: 'gpu-nv-4090',
        psu: 'psu-bequiet-1000',
        cooler: 'clr-asus-ryujin360',
        hdd: 'hdd-wd-red-4tb',
        wifi: 'wf-asus-pce-be92',
        'rear-fan': 'rf-noctua-nf-a12',
        'front-fans': 'ff-arctic-p14-3'
      }
    },
    {
      id: 'preset-mini-itx',
      icon: '📦',
      name: 'Mini-PC Compacta AM5 (ITX)',
      tag: 'Mini-ITX · DDR5 · Intel Arc',
      summary: 'Potencia moderna en tamaño reducido usando placa Mini-ITX, GPU compacta Intel Arc A750 y fuente Gold modular.',
      caseSize: 'mini-itx',
      caseStyle: 'pro-titanium',
      models: {
        motherboard: 'mb-b650i-am5',
        cpu: 'cpu-r5-7600',
        ram: 'ram-team-32-d5',
        nvme: 'nvme-lexar-nm790-1tb',
        gpu: 'gpu-intel-a750',
        psu: 'psu-seasonic-650g',
        cooler: 'clr-noctua-l9',
        hdd: 'sata-crucial-bx500-1tb',
        wifi: 'wf-intel-ax210',
        'rear-fan': 'rf-noctua-nf-a12',
        'front-fans': 'ff-noctua-chromax3'
      }
    }
  ];

  function getModelById(partId, modelId) {
    const list = HW_MODELS[partId] || [];
    return list.find((item) => item.id === modelId) || list[0] || null;
  }

  function getCaseSize(id) {
    return HW_CASE_SIZES.find((c) => c.id === id) || HW_CASE_SIZES[2];
  }

  function getCaseStyle(id) {
    return HW_CASE_STYLES.find((s) => s.id === id) || HW_CASE_STYLES[0];
  }

  /**
   * Evalúa compatibilidad eléctrica, mecánica y lógica del equipo configurado
   */
  function evaluateBuildCompatibility(selectedModels, caseSizeId) {
    const caseObj = getCaseSize(caseSizeId);
    const mb = getModelById('motherboard', selectedModels.motherboard);
    const cpu = getModelById('cpu', selectedModels.cpu);
    const ram = getModelById('ram', selectedModels.ram);
    const gpu = getModelById('gpu', selectedModels.gpu);
    const psu = getModelById('psu', selectedModels.psu);
    const cooler = getModelById('cooler', selectedModels.cooler);

    const issues = []; // { level: 'error' | 'warn' | 'info', msg: string }

    // 1. Socket CPU <-> Placa base
    if (mb && cpu && mb.socket !== cpu.socket) {
      issues.push({
        level: 'error',
        msg: `Socket incompatible: ${cpu.brand} ${cpu.name} usa ${cpu.socket}, pero la placa ${mb.name} es ${mb.socket}.`
      });
    }

    // 2. RAM DDR <-> Placa base y CPU
    if (mb && ram && mb.ramType !== ram.ramType) {
      issues.push({
        level: 'error',
        msg: `Memoria incompatible: la placa ${mb.name} solo admite ${mb.ramType}, pero elegiste ${ram.ramType} (${ram.name}).`
      });
    } else if (cpu && ram && Array.isArray(cpu.supportedRam) && !cpu.supportedRam.includes(ram.ramType)) {
      issues.push({
        level: 'error',
        msg: `El procesador ${cpu.name} no soporta memoria ${ram.ramType} (admite ${cpu.supportedRam.join('/')}).`
      });
    }

    // 3. Formato de placa base <-> Gabinete
    if (mb && caseObj && !caseObj.supportsBoards.includes(mb.formFactor)) {
      issues.push({
        level: 'error',
        msg: `Tamaño excedido: la placa ${mb.formFactor} (${mb.name}) no cabe dentro del gabinete ${caseObj.name}.`
      });
    }

    // 4. Largo de GPU <-> Gabinete
    if (gpu && gpu.lengthMm > 0 && caseObj && gpu.lengthMm > caseObj.maxGpuMm) {
      issues.push({
        level: 'error',
        msg: `GPU demasiado larga: ${gpu.name} mide ${gpu.lengthMm} mm y el gabinete ${caseObj.short} admite máx. ${caseObj.maxGpuMm} mm.`
      });
    }

    // 5. Video requerido si CPU no tiene iGPU
    if (cpu && !cpu.igpu && gpu && gpu.id === 'gpu-none-igpu') {
      issues.push({
        level: 'error',
        msg: `Sin señal de video: ${cpu.name} NO tiene gráficos integrados; debes seleccionar una tarjeta gráfica dedicada.`
      });
    }

    // 6. Consumo estimado (Watts) vs Fuente PSU
    const estWatts = (cpu ? cpu.tdpW : 65) + (gpu ? gpu.tdpW : 0) + 95;
    const recommendedWatts = Math.ceil((estWatts * 1.25) / 50) * 50;
    if (psu && psu.watts < estWatts) {
      issues.push({
        level: 'error',
        msg: `Fuente insuficiente: el equipo requiere ~${estWatts}W bajo carga y la fuente ${psu.name} entrega ${psu.watts}W.`
      });
    } else if (psu && psu.watts < recommendedWatts) {
      issues.push({
        level: 'warn',
        msg: `Margen ajustado: consumo estimado ~${estWatts}W; se recomienda fuente de al menos ${recommendedWatts}W (actual: ${psu.watts}W).`
      });
    }

    // 7. Capacidad térmica del disipador vs TDP CPU
    if (cpu && cooler && cooler.maxTdp < cpu.tdpW) {
      issues.push({
        level: 'warn',
        msg: `Riesgo térmico: ${cpu.name} alcanza ${cpu.tdpW}W TDP y ${cooler.name} está calibrado hasta ${cooler.maxTdp}W.`
      });
    }

    const errors = issues.filter((i) => i.level === 'error');
    const warns = issues.filter((i) => i.level === 'warn');
    const status = errors.length > 0 ? 'incompatible' : warns.length > 0 ? 'warning' : 'compatible';

    return {
      status,
      estWatts,
      recommendedWatts,
      issues,
      summary: status === 'compatible'
        ? `Configuración 100% compatible · Consumo estimado ~${estWatts}W (PSU ${psu?.watts || 0}W)`
        : status === 'warning'
          ? `Compatible con advertencias · Consumo ~${estWatts}W`
          : `${errors.length} incompatibilidad(es) detectada(s)`
    };
  }

  window.TIQuest.hardwareCatalog = {
    CASE_SIZES: HW_CASE_SIZES,
    CASE_STYLES: HW_CASE_STYLES,
    MODELS: HW_MODELS,
    BRAND_GUIDES: HW_BRAND_GUIDES,
    PRESETS: HW_PRESETS,
    getModelById,
    getCaseSize,
    getCaseStyle,
    evaluateBuildCompatibility
  };
})();
