/**
 * TI QUEST - Material Gráfico, Enriquecimiento Didáctico y Bibliografía (curriculum-visuals.js)
 * Proporciona ilustraciones vectoriales SVG, texto ampliado, tarjetas comparativas
 * y referencias bibliográficas sutiles para las 48 lecciones (6 áreas × 4 niveles).
 */

(function () {
  'use strict';

  window.TIQuest = window.TIQuest || {};

  function svgEsc(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function wrapLines(text, maxChars, maxLines = 2) {
    const words = String(text || '').trim().split(/\s+/).filter(Boolean);
    if (!words.length) return [''];
    const lines = [];
    let current = '';
    for (const w of words) {
      if (!current) {
        current = w;
      } else if ((current.length + 1 + w.length) <= maxChars) {
        current += ' ' + w;
      } else {
        lines.push(current);
        current = w;
        if (lines.length === maxLines - 1) break;
      }
    }
    const consumedWords = lines.join(' ').split(/\s+/).filter(Boolean).length;
    const rest = words.slice(consumedWords).join(' ');
    if (lines.length < maxLines && rest) {
      let last = rest;
      if (last.length > maxChars + 2) last = last.slice(0, maxChars - 1) + '…';
      lines.push(last);
    } else if (lines.length === 0 && current) {
      lines.push(current.length > maxChars + 2 ? current.slice(0, maxChars - 1) + '…' : current);
    }
    return lines;
  }

  // Helper para crear tarjetas SVG uniformes de comparación de flujo (3 o 4 bloques conectados)
  function flowSVG(boxes, accent = '#2EA096', subtitle = '') {
    const n = boxes.length;
    const padX = 18;
    const gap = 20;
    const totalW = 640 - padX * 2;
    const boxW = Math.floor((totalW - gap * (n - 1)) / n);
    const y = 34;
    const h = 148;
    const maxLineChars = Math.max(14, Math.floor((boxW - 18) / 6.2));
    const maxTitleChars = Math.max(12, Math.floor((boxW - 16) / 7.3));

    const nodes = boxes.map((b, idx) => {
      const x = padX + idx * (boxW + gap);
      const fill = b.fill || '#FFFDF5';
      const stroke = b.stroke || accent;
      const badgeFill = b.badgeFill || stroke;
      const rawLines = (b.lines || []).slice(0, 3);
      const lines = rawLines.flatMap((ln) => wrapLines(ln, maxLineChars, 1)).slice(0, 3);
      const titleLines = wrapLines(b.title, maxTitleChars, 2);
      const tagLines = wrapLines(b.tag, Math.max(12, Math.floor((boxW - 22) / 6.6)), 1);

      const arrow = idx < n - 1
        ? `<path d="M ${x + boxW + 3} ${y + h / 2} L ${x + boxW + gap - 6} ${y + h / 2}" stroke="#4D6868" stroke-width="2.5" stroke-linecap="round"/>
           <polygon points="${x + boxW + gap - 2},${y + h / 2} ${x + boxW + gap - 10},${y + h / 2 - 5} ${x + boxW + gap - 10},${y + h / 2 + 5}" fill="#4D6868"/>`
        : '';

      const titleStartY = titleLines.length > 1 ? y + 52 : y + 58;
      const lineStartY = titleLines.length > 1 ? y + 86 : y + 82;

      return `
        <g>
          <rect x="${x}" y="${y}" width="${boxW}" height="${h}" rx="12" fill="${fill}" stroke="${stroke}" stroke-width="2.2"/>
          <rect x="${x + 8}" y="${y + 10}" width="${boxW - 16}" height="24" rx="7" fill="${badgeFill}"/>
          <text x="${x + boxW / 2}" y="${y + 26}" text-anchor="middle" font-size="10.5" font-weight="800" fill="#FFFFFF">${svgEsc(tagLines[0])}</text>
          ${titleLines.map((tl, ti) => `<text x="${x + boxW / 2}" y="${titleStartY + ti * 14}" text-anchor="middle" font-size="12.5" font-weight="800" fill="#1A2E2E">${svgEsc(tl)}</text>`).join('')}
          ${lines.map((ln, lIdx) => `<text x="${x + boxW / 2}" y="${lineStartY + lIdx * 17}" text-anchor="middle" font-size="10.5" font-weight="600" fill="#4A5E5E">${svgEsc(ln)}</text>`).join('')}
        </g>
        ${arrow}
      `;
    }).join('');

    const subClip = wrapLines(subtitle, 78, 1)[0];

    return `
      <svg viewBox="0 0 640 220" class="lesson-visual-svg" role="img" aria-label="${svgEsc(subtitle || 'Esquema didáctico')}">
        <rect x="2" y="2" width="636" height="216" rx="14" fill="#FAF8EE" stroke="#E2DBC0" stroke-width="1.5"/>
        ${subtitle ? `<text x="320" y="21" text-anchor="middle" font-size="11.5" font-weight="800" fill="#546B6B">${svgEsc(subClip)}</text>` : ''}
        ${nodes}
        <text x="320" y="203" text-anchor="middle" font-size="10.5" font-weight="700" fill="#6B7E7E">Secuencia progresiva · Lee de izquierda a derecha</text>
      </svg>
    `;
  }

  // Helper para comparativa de dos columnas (A vs B) con salto de línea seguro
  function compareSVG(left, right, vsLabel = 'VS') {
    const renderBullets = (bullets, baseX, startY) => {
      let curY = startY;
      return (bullets || []).slice(0, 4).map((t) => {
        const lines = wrapLines(t, 36, 2);
        const out = lines.map((ln, li) => `<text x="${baseX}" y="${curY + li * 14}" font-size="11" font-weight="600" fill="#334848">${li === 0 ? '• ' : '  '}${svgEsc(ln)}</text>`).join('');
        curY += lines.length > 1 ? 31 : 21;
        return out;
      }).join('');
    };

    const lTitle = wrapLines(left.title, 26, 1)[0];
    const rTitle = wrapLines(right.title, 26, 1)[0];

    return `
      <svg viewBox="0 0 640 232" class="lesson-visual-svg" role="img" aria-label="Comparativa ${svgEsc(left.title)} frente a ${svgEsc(right.title)}">
        <rect x="2" y="2" width="636" height="228" rx="14" fill="#FAF8EE" stroke="#E2DBC0" stroke-width="1.5"/>
        <rect x="16" y="16" width="280" height="200" rx="12" fill="${left.bg || '#FFFBEB'}" stroke="${left.stroke || '#D97706'}" stroke-width="2.2"/>
        <rect x="28" y="28" width="256" height="28" rx="8" fill="${left.stroke || '#D97706'}"/>
        <text x="156" y="47" text-anchor="middle" font-size="11.5" font-weight="800" fill="#FFFFFF">${svgEsc(wrapLines(left.badge, 30, 1)[0])}</text>
        <text x="156" y="75" text-anchor="middle" font-size="13.5" font-weight="900" fill="#1A2E2E">${svgEsc(lTitle)}</text>
        ${renderBullets(left.bullets, 30, 99)}

        <circle cx="320" cy="116" r="19" fill="#1A2E2E"/>
        <text x="320" y="120" text-anchor="middle" font-size="11.5" font-weight="900" fill="#FFE247">${svgEsc(vsLabel)}</text>

        <rect x="344" y="16" width="280" height="200" rx="12" fill="${right.bg || '#ECFDF5'}" stroke="${right.stroke || '#16A34A'}" stroke-width="2.2"/>
        <rect x="356" y="28" width="256" height="28" rx="8" fill="${right.stroke || '#16A34A'}"/>
        <text x="484" y="47" text-anchor="middle" font-size="11.5" font-weight="800" fill="#FFFFFF">${svgEsc(wrapLines(right.badge, 30, 1)[0])}</text>
        <text x="484" y="75" text-anchor="middle" font-size="13.5" font-weight="900" fill="#1A2E2E">${svgEsc(rTitle)}</text>
        ${renderBullets(right.bullets, 358, 99)}
      </svg>
    `;
  }

  // Helper para diagrama de capas apiladas con envoltura automática (sin desbordamiento)
  function layersSVG(layers, title = 'Arquitectura por capas') {
    const count = layers.length;
    const startY = 34;
    const h = count >= 4 ? 44 : 52;
    const gap = 8;
    const totalH = startY + count * h + (count - 1) * gap + 18;
    return `
      <svg viewBox="0 0 640 ${totalH}" class="lesson-visual-svg" role="img" aria-label="${svgEsc(title)}">
        <rect x="2" y="2" width="636" height="${totalH - 4}" rx="14" fill="#FAF8EE" stroke="#E2DBC0" stroke-width="1.5"/>
        <text x="320" y="22" text-anchor="middle" font-size="12" font-weight="800" fill="#3D5252">${svgEsc(wrapLines(title, 74, 1)[0])}</text>
        ${layers.map((lay, i) => {
          const y = startY + i * (h + gap);
          const tagClip = wrapLines(lay.tag, 20, 1)[0];
          const descLines = wrapLines(lay.desc, 54, 2);
          const textY = descLines.length > 1 ? y + (h / 2) - 4 : y + (h / 2) + 4;
          return `
            <rect x="28" y="${y}" width="584" height="${h}" rx="10" fill="${lay.bg}" stroke="${lay.stroke}" stroke-width="2"/>
            <rect x="36" y="${y + (h - 24) / 2}" width="152" height="24" rx="7" fill="${lay.stroke}"/>
            <text x="112" y="${y + h / 2 + 4}" text-anchor="middle" font-size="10.5" font-weight="800" fill="#FFFFFF">${svgEsc(tagClip)}</text>
            ${descLines.map((ln, li) => `<text x="200" y="${textY + li * 15}" font-size="11.5" font-weight="700" fill="#1A2E2E">${svgEsc(ln)}</text>`).join('')}
          `;
        }).join('')}
      </svg>
    `;
  }

  // Diagrama RJ45 de 8 pines con colores ANSI/TIA-568
  function rj45NormSVG(normName, pins) {
    const colors = {
      BN: { fill: '#FED7AA', stripe: '#F97316' },
      N:  { fill: '#F97316', stripe: '#EA580C' },
      BV: { fill: '#BBF7D0', stripe: '#16A34A' },
      A:  { fill: '#2563EB', stripe: '#1D4ED8' },
      BA: { fill: '#BFDBFE', stripe: '#2563EB' },
      V:  { fill: '#16A34A', stripe: '#15803D' },
      BM: { fill: '#E7D3C5', stripe: '#78350F' },
      M:  { fill: '#78350F', stripe: '#5C280B' }
    };
    return `
      <svg viewBox="0 0 640 205" class="lesson-visual-svg" role="img" aria-label="Orden de pines RJ45 ${normName}">
        <rect x="2" y="2" width="636" height="201" rx="14" fill="#FAF8EE" stroke="#E2DBC0" stroke-width="1.5"/>
        <text x="320" y="24" text-anchor="middle" font-size="12.5" font-weight="900" fill="#1A2E2E">${normName} · Vista frontal del conector RJ45 (Pines 1 → 8)</text>
        <rect x="52" y="38" width="536" height="118" rx="14" fill="#E0F2FE" stroke="#0284C7" stroke-width="2.2"/>
        ${pins.map((p, idx) => {
          const x = 72 + idx * 64;
          const c = colors[p.code] || colors.BN;
          return `
            <rect x="${x}" y="48" width="44" height="22" rx="4" fill="#FACC15" stroke="#854D0E" stroke-width="1.5"/>
            <text x="${x + 22}" y="63" text-anchor="middle" font-size="11.5" font-weight="900" fill="#422006">${idx + 1}</text>
            <rect x="${x + 7}" y="70" width="30" height="72" rx="5" fill="${c.fill}" stroke="#1E293B" stroke-width="1.8"/>
            <rect x="${x + 17}" y="70" width="10" height="72" fill="${c.stripe}" opacity="${p.code.startsWith('B') ? '0.95' : '0.3'}"/>
            <text x="${x + 22}" y="176" text-anchor="middle" font-size="11" font-weight="800" fill="#1A2E2E">${p.code}</text>
            <text x="${x + 22}" y="191" text-anchor="middle" font-size="9.5" font-weight="600" fill="#526666">${p.short}</text>
          `;
        }).join('')}
      </svg>
    `;
  }

  const LESSON_ENRICHMENT = {
    /* ================= HISTORIA ================= */
    'h-n-1': {
      visualTitle: 'Esquema comparativo: Cálculo mecánico vs. Electrónico',
      svg: compareSVG(
        {
          badge: 'ETAPA ELECTROMECÁNICA',
          title: 'Engranajes y Relés',
          bg: '#FFFBEB',
          stroke: '#D97706',
          bullets: [
            'Piezas móviles con inercia física',
            'Desgaste mecánico y ruido constante',
            'Pocos cálculos por segundo',
            'Ej.: Pascalina, Mark I (relés)'
          ]
        },
        {
          badge: 'PRIMERA GENERACIÓN (1945)',
          title: 'ENIAC · Tubos de Vacío',
          bg: '#ECFEFF',
          stroke: '#0E7490',
          bullets: [
            '~18,000 válvulas sin partes móviles',
            '5,000 sumas por segundo',
            'Consumo: ~150 kW (167 m² de sala)',
            'Reprogramación mediante cables'
          ]
        },
        'SALTO'
      ),
      caption: 'La transición a señales eléctricas eliminó la fricción de ruedas dentadas y multiplicó por miles la velocidad de cómputo.',
      extraFundamentals: 'Cada tubo de vacío funcionaba como un interruptor electrónico capaz de representar un estado encendido (1) o apagado (0) sin desplazar palancas metálicas. Aunque las válvulas eran frágiles y generaban mucho calor, demostraron que la lógica digital podía operar a la velocidad de los impulsos eléctricos.',
      extraExample: 'Calcular a mano la trayectoria de un proyectil bajo viento y gravedad tomaba entre 20 y 40 horas para un equipo humano; la ENIAC resolvía esa misma tabla en apenas segundos, aunque un grupo de programadoras (como Betty Holberton y Jean Bartik) debía planificar y recablear físicamente cada panel antes de ejecutar.',
      keyCards: [
        { label: 'Velocidad ENIAC', value: '~5,000 sumas/seg' },
        { label: 'Componentes', value: '~18,000 tubos de vacío' },
        { label: 'Limitación clave', value: 'Sin programa almacenado' }
      ]
    },
    'h-n-2': {
      visualTitle: 'Arquitectura de Von Neumann y trío tecnológico',
      svg: flowSVG([
        { tag: 'ENTRADA', title: 'Datos + Código', lines: ['Instrucciones', 'binarias en', 'la misma RAM'], fill: '#F0FDF4', stroke: '#16A34A' },
        { tag: 'ARQ. VON NEUMANN', title: 'CPU + Memoria', lines: ['Unidad Control', '+ ALU procesan', 'sin recablear'], fill: '#EFF6FF', stroke: '#2563EB' },
        { tag: 'SALIDA / RED', title: 'Resultado y Enlace', lines: ['Pantalla/disco', 'o intercambio', 'con otros nodos'], fill: '#FFFBEB', stroke: '#D97706' }
      ], '#2563EB', 'Del programa cableado al programa almacenado en memoria (1945 → Redes)'),
      caption: 'Guardar instrucciones y datos en la misma memoria permitió cambiar de tarea cargando otro programa en segundos.',
      extraFundamentals: 'En el modelo de Von Neumann coexisten la Unidad de Control (lee la siguiente instrucción), la Unidad Aritmético-Lógica o ALU (realiza sumas y comparaciones) y la Memoria Principal. Décadas después, conectar múltiples equipos autónomos dio lugar a las primeras redes de intercambio de mensajes.',
      extraExample: 'Tu teléfono o computador ejecuta hoy una hoja de cálculo y un reproductor de música sobre exactamente el mismo hardware físico: solo cambia el software cargado en memoria, algo imposible en las primeras máquinas de paneles fijos.',
      keyCards: [
        { label: 'Hardware', value: 'Circuitos físicos y buses' },
        { label: 'Software', value: 'Instrucciones en memoria' },
        { label: 'Red', value: 'Enlace entre equipos' }
      ]
    },
    'h-i-1': {
      visualTitle: 'Evolución de la integración electrónica (1945 – 1971)',
      svg: flowSVG([
        { tag: '1945 · GEN 1', title: 'Tubo de Vacío', lines: ['Tamaño de bombilla', 'Alto calor y falla', '1 bit por válvula'], fill: '#FEF2F2', stroke: '#DC2626' },
        { tag: '1947 · GEN 2', title: 'Transistor', lines: ['Semiconductor sólido', 'Frío y confiable', '100x más pequeño'], fill: '#FFFBEB', stroke: '#D97706' },
        { tag: '1958 · GEN 3', title: 'Circuito Integrado', lines: ['Miles de transistores', 'en oblea de silicio', 'Menor costo'], fill: '#ECFDF5', stroke: '#16A34A' },
        { tag: '1971 · GEN 4', title: 'Microprocesador', lines: ['CPU completa en', 'un solo chip', '(Intel 4004: 2,300)'], fill: '#EFF6FF', stroke: '#2563EB' }
      ], '#16A34A', 'Cuatro generaciones de miniaturización electrónica'),
      caption: 'Cada salto multiplicó la densidad de transistores, redujo el consumo eléctrico y abarató la fabricación en masa.',
      extraFundamentals: 'La invención del transistor en los Laboratorios Bell (1947) sustituyó el vidrio al vacío por un cristal semiconductor (silicio o germanio). Al combinar millones de estos interruptores microscópicos mediante fotolitografía sobre un solo chip, nació la era de la microelectrónica y la llamada Ley de Moore.',
      extraExample: 'El primer microprocesador comercial, el Intel 4004 (1971), reunía 2,300 transistores en el tamaño de una uña y ya igualaba la capacidad de cálculo de la gigantesca ENIAC de 30 toneladas.',
      keyCards: [
        { label: '1947', value: 'Transistor (Bell Labs)' },
        { label: '1958', value: 'Microchip (Kilby/Noyce)' },
        { label: '1971', value: 'Microprocesador en 1 chip' }
      ]
    },
    'h-i-2': {
      visualTitle: 'Capas que hicieron accesible la Computadora Personal (PC)',
      svg: layersSVG([
        { tag: 'USUARIO / GUI', bg: '#F0FDF4', stroke: '#16A34A', desc: 'Ventanas, íconos, ratón y aplicaciones (hojas de cálculo, texto)' },
        { tag: 'LENGUAJES', bg: '#FFFBEB', stroke: '#D97706', desc: 'BASIC, Pascal y C: escribir lógica legible sin código máquina' },
        { tag: 'SISTEMA OPERATIVO', bg: '#EFF6FF', stroke: '#2563EB', desc: 'MS-DOS, Macintosh OS, Windows: gestión de discos y pantalla' },
        { tag: 'HARDWARE PC', bg: '#F5F3FF', stroke: '#7C3AED', desc: 'Microprocesador, RAM y teclado en el escritorio del hogar' }
      ], 'Cómo la abstracción llevó la informática al aula y al hogar'),
      caption: 'Los lenguajes de alto nivel y los sistemas operativos evitaron que el usuario común tuviera que programar en binario.',
      extraFundamentals: 'Con la llegada de equipos accesibles como el Apple II (1977) y el IBM PC (1981), el público general necesitaba administrar archivos e imprimir sin conocer direcciones hexadecimales de memoria. Los compiladores tradujeron lenguajes legibles como BASIC o C, mientras el sistema operativo estandarizó el acceso a disco y pantalla.',
      extraExample: 'En 1984 un estudiante escribía "PRINT 2 + 2" en BASIC o abría un documento con el ratón en Macintosh, mientras que 25 años atrás habría dependido de perforar tarjetas de cartón y esperar turnos en un centro de cálculo.',
      keyCards: [
        { label: 'Lenguaje', value: 'Crea programas (C, BASIC)' },
        { label: 'Sistema Operativo', value: 'Administra hardware y discos' },
        { label: 'Interfaz GUI', value: 'Ventanas, menú y puntero' }
      ]
    },
    'h-a-1': {
      visualTitle: 'Conmutación de circuitos vs. Conmutación de paquetes (ARPANET / TCP-IP)',
      svg: compareSVG(
        {
          badge: 'TELEFONÍA CLÁSICA',
          title: 'Circuito Dedicado',
          bg: '#FEF2F2',
          stroke: '#DC2626',
          bullets: [
            'Reserva un canal fijo de extremo a extremo',
            'Si un enlace se corta, cae la llamada',
            'Desperdicia ancho de banda en silencios',
            'Difícil de compartir entre muchos datos'
          ]
        },
        {
          badge: 'ARPANET (1969) & TCP/IP (1983)',
          title: 'Conmutación de Paquetes',
          bg: '#ECFEFF',
          stroke: '#0284C7',
          bullets: [
            'Divide el mensaje en paquetes numerados',
            'Cada router busca rutas libres si hay fallos',
            'TCP reordena y solicita paquetes perdidos',
            'IP dirige cada paquete por su dirección'
          ]
        },
        'VS'
      ),
      caption: 'Fragmentar los datos en paquetes con encabezados IP y control TCP permitió crear una red resiliente y descentralizada.',
      extraFundamentals: 'En 1969 ARPANET demostró que varios computadores universitarios podían intercambiar bloques de datos sin un nodo central único. En 1983, la adopción oficial de la suite TCP/IP (diseñada por Vint Cerf y Bob Kahn) unificó redes heterogéneas bajo un mismo idioma de direcciones y reensamblaje confiable.',
      extraExample: 'Al descargar una foto, esta se divide en cientos de paquetes IP. Unos pueden viajar por un enlace submarino A y otros por una ruta B si hay congestión; al llegar a tu equipo, TCP verifica sus números de secuencia y reconstruye la imagen intacta.',
      keyCards: [
        { label: 'IP (Capa Red)', value: 'Direcciona y enruta paquetes' },
        { label: 'TCP (Transporte)', value: 'Ordena y garantiza entrega' },
        { label: 'Hito 1983', value: 'Adopción oficial TCP/IP' }
      ]
    },
    'h-a-2': {
      visualTitle: 'Infraestructura Internet vs. Servicio World Wide Web (1989)',
      svg: layersSVG([
        { tag: 'WWW (1989)', bg: '#FEF3C7', stroke: '#D97706', desc: 'Hipertexto en el navegador: URL (dirección) + HTML (formato) + HTTP (petición)' },
        { tag: 'OTROS SERVICIOS', bg: '#ECFDF5', stroke: '#16A34A', desc: 'Correo (SMTP/IMAP), videollamadas, transferencia de archivos, juegos en línea' },
        { tag: 'INTERNET (TCP/IP)', bg: '#EFF6FF', stroke: '#2563EB', desc: 'Red mundial de redes interconectadas mediante routers y protocolos TCP/IP' },
        { tag: 'MEDIO FÍSICO', bg: '#F3F4F6', stroke: '#4B5563', desc: 'Cables submarinos de fibra óptica, torres Wi-Fi, enlaces Ethernet y satélites' }
      ], 'La Web viaja SOBRE Internet (no son sinónimos)'),
      caption: 'Internet es la autopista global de redes TCP/IP; la World Wide Web es uno de los servicios que circula por ella.',
      extraFundamentals: 'Tim Berners-Lee propuso la World Wide Web en 1989 en el CERN para que investigadores compartieran documentos enlazados sin importar qué sistema operativo usaran. Para lograrlo unió tres piezas: URL (localizador único), HTTP (protocolo de transferencia de hipertexto) y HTML (lenguaje de marcado).',
      extraExample: 'Cuando envías un mensaje por mensajería instantánea o juegas una partida en línea sin abrir páginas web, estás usando Internet (TCP/IP), pero no estás usando la World Wide Web (HTML/HTTP).',
      keyCards: [
        { label: 'URL', value: 'Dirección única del recurso' },
        { label: 'HTTP / HTTPS', value: 'Reglas de petición web' },
        { label: 'HTML', value: 'Estructura de la página' }
      ]
    },
    'h-e-1': {
      visualTitle: 'Anatomía de un clic en la nube: convergencia en milisegundos',
      svg: flowSVG([
        { tag: '1. SOFTWARE', title: 'Navegador / JS', lines: ['Clic en Reproducir', 'Petición HTTPS', 'Decodifica interfaz'], fill: '#F5F3FF', stroke: '#7C3AED' },
        { tag: '2. REDES', title: 'DNS + TCP/IP + TLS', lines: ['Traduce dominio', 'Cifra canal TLS', 'Enruta paquetes'], fill: '#EFF6FF', stroke: '#2563EB' },
        { tag: '3. SERVIDOR / SO', title: 'Kernel Linux', lines: ['Controla permisos', 'Lee bloques desde', 'SSD NVMe'], fill: '#ECFDF5', stroke: '#16A34A' },
        { tag: '4. HARDWARE', title: 'CPU + GPU + Red', lines: ['Servidor procesa', 'Tu GPU renderiza', 'el video en 60 fps'], fill: '#FFFBEB', stroke: '#D97706' }
      ], '#7C3AED', 'Convergencia de las 4 dimensiones tecnológicas en un servicio actual'),
      caption: '"La nube" no es etérea: es hardware real en centros de datos coordinado por sistemas operativos, redes y código.',
      extraFundamentals: 'Cualquier servicio contemporáneo integra décadas de evolución en capas independientes pero acopladas: la fibra óptica y routers implementan la conmutación de paquetes de los 70; el kernel Linux gestiona procesos y memoria virtual heredados de UNIX; y las GPUs paralelas decodifican video en tiempo real.',
      extraExample: 'Al reproducir una cápsula educativa en TI Quest, tu navegador primero resuelve la dirección por DNS, negocia un túnel cifrado TLS sobre TCP/IP, solicita el recurso HTTP al servidor web, y finalmente el sistema operativo local entrega los fotogramas a la tarjeta gráfica.',
      keyCards: [
        { label: 'Capa Física', value: 'CPU, NVMe, fibra y GPU' },
        { label: 'Capa Sistema', value: 'Kernel, drivers y sockets' },
        { label: 'Capa Servicio', value: 'HTTP/TLS y app web' }
      ]
    },
    'h-e-2': {
      visualTitle: 'Por qué los estándares abiertos sostienen el ecosistema digital',
      svg: compareSVG(
        {
          badge: 'ISLAS PROPIETARIAS',
          title: 'Protocolos Cerrados',
          bg: '#FEF2F2',
          stroke: '#DC2626',
          bullets: [
            'Cada fabricante habla un idioma distinto',
            'Dependencia total de un solo proveedor',
            'Sin interoperabilidad entre equipos',
            'Mayor costo y menor innovación conjunta'
          ]
        },
        {
          badge: 'ESTÁNDARES ABIERTOS',
          title: 'TCP/IP · POSIX · W3C',
          bg: '#F0FDF4',
          stroke: '#16A34A',
          bullets: [
            'Especificaciones públicas y verificables',
            'Móvil ARM + PC x86 + Servidor Linux hablan',
            'Compatibilidad retroactiva durante décadas',
            'Base de la Web, Ethernet y software libre'
          ]
        },
        '→'
      ),
      caption: 'Sin estándares abiertos documentados (RFC, IEEE, W3C), dispositivos de distintos fabricantes no podrían comunicarse.',
      extraFundamentals: 'La interoperabilidad histórica no ocurrió por accidente: organismos como el IETF (mediante documentos RFC), el IEEE (Ethernet 802.3 / Wi-Fi 802.11) y el W3C (HTML/CSS) acordaron reglas públicas. Gracias a ello, un chip diseñado hoy puede conversar con infraestructura de hace veinte años.',
      extraExample: 'Un estudiante con una tableta ARM y navegador Safari consulta sin fricción una plataforma alojada en un servidor Linux x86 porque ambos implementan exactamente los mismos estándares TCP/IP, TLS y HTML.',
      keyCards: [
        { label: 'IETF (RFC)', value: 'TCP/IP, DNS, HTTP' },
        { label: 'IEEE', value: 'Ethernet 802.3 y Wi-Fi' },
        { label: 'W3C', value: 'HTML, CSS y Accesibilidad' }
      ]
    },

    /* ================= HARDWARE ================= */
    'hw-n-1': {
      visualTitle: 'Flujo de trabajo entre los 5 componentes esenciales del PC',
      svg: `
        <svg viewBox="0 0 640 205" class="lesson-visual-svg" role="img" aria-label="Interacción entre PSU, Placa base, CPU, RAM y SSD">
          <rect x="2" y="2" width="636" height="201" rx="14" fill="#FAF8EE" stroke="#E2DBC0" stroke-width="1.5"/>
          <rect x="18" y="34" width="122" height="136" rx="12" fill="#FEF3C7" stroke="#D97706" stroke-width="2.2"/>
          <text x="79" y="60" text-anchor="middle" font-size="12" font-weight="900" fill="#92400E">⚡ PSU (Fuente)</text>
          <text x="79" y="84" text-anchor="middle" font-size="10.5" font-weight="600" fill="#451A03">Convierte AC → DC</text>
          <text x="79" y="102" text-anchor="middle" font-size="10.5" font-weight="700" fill="#451A03">+12V / +5V / +3.3V</text>
          <text x="79" y="138" text-anchor="middle" font-size="10" font-weight="700" fill="#92400E">Alimenta placa y discos</text>

          <path d="M 142 102 L 166 102" stroke="#D97706" stroke-width="3"/>
          <polygon points="173,102 164,96 164,108" fill="#D97706"/>
          <rect x="174" y="20" width="446" height="165" rx="14" fill="#ECFDF5" stroke="#15803D" stroke-width="2.4"/>
          <text x="397" y="41" text-anchor="middle" font-size="11.5" font-weight="900" fill="#14532D">🟩 PLACA BASE (Motherboard · Buses e Interconexión)</text>

          <rect x="192" y="54" width="128" height="114" rx="10" fill="#DBEAFE" stroke="#2563EB" stroke-width="2"/>
          <text x="256" y="78" text-anchor="middle" font-size="12.5" font-weight="900" fill="#1E3A8A">🧠 CPU</text>
          <text x="256" y="99" text-anchor="middle" font-size="10.5" font-weight="600" fill="#1E40AF">Ejecuta cálculos</text>
          <text x="256" y="116" text-anchor="middle" font-size="10.5" font-weight="600" fill="#1E40AF">y control lógico</text>
          <text x="256" y="148" text-anchor="middle" font-size="10" font-weight="800" fill="#1D4ED8">Zócalo (Socket)</text>

          <path d="M 322 108 L 352 108" stroke="#1E293B" stroke-width="2.5"/>
          <polygon points="353,108 345,103 345,113" fill="#1E293B"/>
          <polygon points="321,108 329,103 329,113" fill="#1E293B"/>
          <rect x="354" y="54" width="120" height="114" rx="10" fill="#F3E8FF" stroke="#7C3AED" stroke-width="2"/>
          <text x="414" y="78" text-anchor="middle" font-size="12.5" font-weight="900" fill="#4C1D95">⚡ RAM</text>
          <text x="414" y="99" text-anchor="middle" font-size="10.5" font-weight="600" fill="#5B21B6">Mesa de trabajo</text>
          <text x="414" y="116" text-anchor="middle" font-size="10.5" font-weight="600" fill="#5B21B6">rápida (volátil)</text>
          <text x="414" y="148" text-anchor="middle" font-size="10" font-weight="800" fill="#6D28D9">Ranuras DIMM</text>

          <path d="M 476 108 L 502 108" stroke="#1E293B" stroke-width="2.5"/>
          <polygon points="503,108 495,103 495,113" fill="#1E293B"/>
          <polygon points="475,108 483,103 483,113" fill="#1E293B"/>
          <rect x="504" y="54" width="102" height="114" rx="10" fill="#FFFBEB" stroke="#B45309" stroke-width="2"/>
          <text x="555" y="78" text-anchor="middle" font-size="12" font-weight="900" fill="#78350F">💾 SSD</text>
          <text x="555" y="99" text-anchor="middle" font-size="10.5" font-weight="600" fill="#78350F">Archivador</text>
          <text x="555" y="116" text-anchor="middle" font-size="10.5" font-weight="600" fill="#78350F">persistente</text>
          <text x="555" y="148" text-anchor="middle" font-size="10" font-weight="800" fill="#B45309">M.2 / SATA</text>
        </svg>
      `,
      caption: 'La placa base enlaza CPU, RAM y SSD mediante pistas de cobre y buses de alta velocidad, alimentados por la PSU.',
      extraFundamentals: 'La CPU no lee archivos directamente desde el disco lento en cada operación: el sistema carga primero los programas y datos desde el SSD hacia la memoria RAM, que responde decenas de veces más rápido y alimenta continuamente a los núcleos de la CPU.',
      extraExample: 'Piensa en una cocina: el SSD es la alacena (guarda ingredientes aunque apagues la luz), la RAM es el mesón donde pones lo que estás cocinando ahora mismo, la CPU es el chef y la PSU es la acometida eléctrica que hace funcionar todo.',
      keyCards: [
        { label: 'CPU', value: 'Procesa instrucciones' },
        { label: 'RAM (8-32 GB)', value: 'Memoria activa temporal' },
        { label: 'SSD (256 GB-2 TB)', value: 'Almacenamiento fijo' }
      ]
    },
    'hw-n-2': {
      visualTitle: 'Jerarquía de memoria: Velocidad vs. Persistencia al apagar',
      svg: compareSVG(
        {
          badge: 'MEMORIA VOLÁTIL',
          title: 'Caché CPU y RAM',
          bg: '#F5F3FF',
          stroke: '#7C3AED',
          bullets: [
            'Acceso en nanosegundos (ultrarrápida)',
            'Requiere energía constante',
            'Se vacía al apagar o irse la luz',
            'Guarda apps abiertas y variables activas'
          ]
        },
        {
          badge: 'MEMORIA NO VOLÁTIL',
          title: 'SSD NVMe / HDD',
          bg: '#ECFDF5',
          stroke: '#16A34A',
          bullets: [
            'Acceso en micro/milisegundos',
            'Retiene bits sin electricidad',
            'Sobrevive a reinicios y cortes',
            'Guarda SO, documentos y fotos'
          ]
        },
        'VS'
      ),
      caption: 'A medida que subimos en velocidad (SSD → RAM → Caché), disminuye la capacidad por dólar y se vuelve volátil.',
      extraFundamentals: 'Las celdas DRAM de la memoria RAM almacenan cada bit como carga eléctrica en un diminuto condensador que debe refrescarse miles de veces por segundo; al cortar la energía, esa carga desaparece. En cambio, la memoria Flash NAND de un SSD atrapa electrones en transistores de puerta flotante que permanecen retenidos sin corriente.',
      extraExample: 'Si escribes un trabajo escolar y no pulsas "Guardar", los cambios viven únicamente en la RAM. Al pulsar Ctrl+G, el sistema vuelca esos bytes al SSD para que no se pierdan si se apaga el equipo.',
      keyCards: [
        { label: 'Corte eléctrico', value: 'RAM se borra · SSD conserva' },
        { label: 'Reiniciar PC', value: 'Limpia RAM · No borra disco' },
        { label: 'Regla práctica', value: 'Guarda antes de cerrar' }
      ]
    },
    'hw-i-1': {
      visualTitle: 'Mapa de ranuras y secuencia lógica de ensamblaje',
      svg: flowSVG([
        { tag: 'PASO 1 · BASE', title: 'Placa + CPU', lines: ['Alinea triángulo', 'dorado del socket', 'sin presionar pines'], fill: '#ECFDF5', stroke: '#16A34A' },
        { tag: 'PASO 2 · NÚCLEO', title: 'Cooler + RAM + M.2', lines: ['Pasta térmica fina', 'DIMM con muesca', 'SSD a 30° y tornillo'], fill: '#EFF6FF', stroke: '#2563EB' },
        { tag: 'PASO 3 · ENERGÍA', title: 'PSU + Cables', lines: ['ATX 24 pines', 'EPS 8 pines CPU', 'Panel frontal'], fill: '#FFFBEB', stroke: '#D97706' },
        { tag: 'PASO 4 · EXPANSIÓN', title: 'GPU en PCIe x16', lines: ['Retira bahías traseras', 'Clic en seguro PCIe', 'Cable PCIe 6+2'], fill: '#F5F3FF', stroke: '#7C3AED' }
      ], '#16A34A', 'Orden recomendado para evitar obstrucciones físicas en el gabinete'),
      caption: 'Cada conector posee una muesca o pin ciego asimétrico ("keying") que impide enchufarlo al revés si no se aplica fuerza bruta.',
      extraFundamentals: 'Respetar el orden de montaje evita errores clásicos: conectar el cable EPS de 8 pines (arriba a la izquierda de la placa) después de montar un disipador gigante resulta casi imposible sin desarmar de nuevo. Asimismo, instalar la GPU al final despeja el acceso a las ranuras M.2 y conectores frontales.',
      extraExample: 'Al colocar un módulo de RAM DDR4 en su ranura DIMM, alinea la muesca inferior descentrada y presiona verticalmente hasta que los seguros laterales hagan "clic" solos; nunca fuerces una DDR4 en una ranura DDR5.',
      keyCards: [
        { label: 'CPU', value: 'Socket LGA / AM' },
        { label: 'RAM', value: 'Ranura DIMM asimétrica' },
        { label: 'GPU', value: 'Bus PCIe x16 + seguro' }
      ]
    },
    'hw-i-2': {
      visualTitle: 'Protocolo de seguridad eléctrica y antiestática (ESD)',
      svg: flowSVG([
        { tag: '1. APAGAR', title: 'Apagado completo', lines: ['Cierra el SO', 'Interruptor PSU en O', 'Desenchufa cable AC'], fill: '#FEF2F2', stroke: '#DC2626' },
        { tag: '2. DESCARGAR', title: 'Energía residual', lines: ['Pulsa botón Power', 'por 5 segundos para', 'vaciar capacitores'], fill: '#FFFBEB', stroke: '#D97706' },
        { tag: '3. TIERRA ESD', title: 'Pulsera / Chasis', lines: ['Toca metal del chasis', 'o usa pulsera ESD', 'Evita alfombras'], fill: '#EFF6FF', stroke: '#2563EB' },
        { tag: '4. MANIPULAR', title: 'Por los bordes', lines: ['Sujeta PCB por cantos', 'No toques pines dorados', 'Usa mesa no conductiva'], fill: '#ECFDF5', stroke: '#16A34A' }
      ], '#DC2626', '4 pasos obligatorios antes de tocar circuitos internos'),
      caption: 'Una descarga electrostática de apenas 100 voltios puede dañar transistores internos aunque ni siquiera sientas la chispa.',
      extraFundamentals: 'El cuerpo humano acumula miles de voltios de electricidad estática al caminar sobre pisos sintéticos, pero solo percibimos chispas a partir de ~3,000 V. Los circuitos CMOS de una placa base o RAM pueden sufrir daños latentes con descargas mucho menores si no igualamos potencial con el chasis.',
      extraExample: 'Antes de cambiar un SSD o limpiar ventiladores, apaga la PC, desconecta el cable de la pared, presiona el botón de encendido unos segundos para descargar la fuente, y apoya la placa siempre sobre su bolsa antiestática o cartón seco.',
      keyCards: [
        { label: 'Nunca en caliente', value: 'Desconecta el cable AC' },
        { label: 'Superficie segura', value: 'Madera / cartón seco' },
        { label: 'Contacto seguro', value: 'Bordes del circuito' }
      ]
    },
    'hw-a-1': {
      visualTitle: 'Matriz de compatibilidad física, eléctrica y lógica',
      svg: flowSVG([
        { tag: 'CPU ↔ PLACA', title: 'Socket + Chipset', lines: ['Mismo socket físico', 'Ej.: AM5 ≠ LGA1700', 'BIOS compatible'], fill: '#EFF6FF', stroke: '#2563EB' },
        { tag: 'RAM ↔ PLACA', title: 'Generación DDR', lines: ['DDR4 ≠ DDR5', 'Muesca distinta', 'Frecuencia soportada'], fill: '#F5F3FF', stroke: '#7C3AED' },
        { tag: 'PSU ↔ SISTEMA', title: 'Potencia + Pines', lines: ['Vatios reales (W)', 'Margen +25% seguro', 'Conectores PCIe/EPS'], fill: '#FFFBEB', stroke: '#D97706' },
        { tag: 'GABINETE', title: 'Formato y largo', lines: ['ATX / Micro-ATX', 'Largo máx. GPU (mm)', 'Altura del disipador'], fill: '#ECFDF5', stroke: '#16A34A' }
      ], '#2563EB', 'Checklist técnico antes de elegir o ensamblar piezas'),
      caption: 'La compatibilidad exige revisar cuatro parejas a la vez: placa-CPU, placa-RAM, fuente-consumo y chasis-dimensiones.',
      extraFundamentals: 'Dos procesadores pueden tener el mismo número de pines pero distinto voltaje o chipset, por lo que siempre debe consultarse la lista QVL de soporte del fabricante de la placa base. Lo mismo aplica a la PSU: no basta sumar vatios máximos, importa que la línea de +12V tenga los cables PCIe necesarios.',
      extraExample: 'Si seleccionas un gabinete Micro-ATX compacto y una tarjeta gráfica de triple ventilador de 340 mm, aunque el conector PCIe x16 sea estándar, la tarjeta chocará físicamente con la bahía frontal.',
      keyCards: [
        { label: 'Trío crítico', value: 'Socket + DDR + Vatios PSU' },
        { label: 'Dimensiones', value: 'ATX / mATX y largo GPU' },
        { label: 'Cables PSU', value: 'EPS 8p + PCIe 6+2p' }
      ]
    },
    'hw-a-2': {
      visualTitle: 'Detección de cuellos de botella según la carga de trabajo',
      svg: compareSVG(
        {
          badge: 'SISTEMA DESEQUILIBRADO',
          title: 'Cuello de Botella',
          bg: '#FEF2F2',
          stroke: '#DC2626',
          bullets: [
            'GPU gama alta + 4 GB RAM + HDD lento',
            'RAM al 100% → paginación al disco',
            'CPU al 100% mientras GPU espera al 35%',
            'Dinero mal invertido: manda el eslabón débil'
          ]
        },
        {
          badge: 'SISTEMA EQUILIBRADO',
          title: 'Perfil por Propósito',
          bg: '#F0FDF4',
          stroke: '#16A34A',
          bullets: [
            'Ofimática/Web: SSD rápido + 8-16 GB RAM',
            'Juegos/3D: GPU acorde a CPU + 16-32 GB',
            'Compilación/VM: CPU multinúcleo + 32 GB',
            'Fuente certificada con margen térmico'
          ]
        },
        '→'
      ),
      caption: 'El rendimiento efectivo de un equipo queda limitado por el subsistema que alcanza primero el 100% de saturación.',
      extraFundamentals: 'Siempre existe algún componente que marca el ritmo máximo en una tarea concreta, pero hablamos de cuello de botella problemático cuando un componente muy rezagado desperdicia la capacidad del resto. Por ejemplo, sin RAM suficiente, Windows o Linux mueven memoria al disco (swap/paginación) causando congelamientos notorios.',
      extraExample: 'En un PC de aula para programación y máquinas virtuales, invertir en 16-32 GB de RAM y un SSD NVMe mejora mucho más la fluidez diaria que comprar una tarjeta gráfica costosa.',
      keyCards: [
        { label: 'RAM saturada', value: 'Congelamientos por swap' },
        { label: 'Disco al 100%', value: 'Cargas lentas (HDD vs SSD)' },
        { label: 'Equilibrio', value: 'Ajustado a la tarea real' }
      ]
    },
    'hw-e-1': {
      visualTitle: 'Árbol de diagnóstico metódico ante fallos de arranque (POST)',
      svg: flowSVG([
        { tag: 'SÍNTOMA A', title: 'No enciende nada', lines: ['Sin LEDs ni abanicos', 'Revisar enchufe AC,', 'switch PSU y ATX 24p'], fill: '#FEF2F2', stroke: '#DC2626' },
        { tag: 'SÍNTOMA B', title: 'Gira, sin imagen', lines: ['Ventiladores activos', 'Revisar EPS 8p CPU,', 'asiento RAM y GPU'], fill: '#FFFBEB', stroke: '#D97706' },
        { tag: 'SÍNTOMA C', title: 'Pitidos / LEDs', lines: ['POST marca DRAM/VGA', 'Reasentar 1 módulo', 'RAM y probar por turno'], fill: '#EFF6FF', stroke: '#2563EB' },
        { tag: 'SÍNTOMA D', title: 'No halla sistema', lines: ['POST OK, entra BIOS', 'Revisar cable SATA/M.2', 'y orden de arranque'], fill: '#ECFDF5', stroke: '#16A34A' }
      ], '#DC2626', 'Aisla la capa fallida siguiendo la secuencia eléctrica → POST → Almacenamiento'),
      caption: 'El POST (Power-On Self-Test) verifica CPU, RAM y video antes de intentar leer el disco; los códigos de pitidos o LEDs guían la falla.',
      extraFundamentals: 'Antes de sustituir piezas al azar, el técnico observa hasta qué punto avanza el arranque: si no hay señal de vida eléctrica, el fallo está en la etapa de energía o botón frontal; si el BIOS emite 3 pitidos cortos o enciende el LED de DRAM, el procesador no logra inicializar la memoria.',
      extraExample: 'Si al encender un equipo recién armado los ventiladores giran pero el monitor dice "Sin señal", desconecta la corriente, verifica que el cable EPS de 8 pines de la CPU esté enchufado y reasienta firme los módulos RAM hasta escuchar ambos seguros.',
      keyCards: [
        { label: 'Sin LED/giro', value: 'Etapa AC / PSU / ATX 24p' },
        { label: 'Pitidos POST', value: 'RAM o GPU mal asentada' },
        { label: 'Pantalla BIOS OK', value: 'Fallo en disco o SO' }
      ]
    },
    'hw-e-2': {
      visualTitle: 'Cadena térmica y protecciones de estabilidad bajo carga',
      svg: flowSVG([
        { tag: 'ORIGEN', title: 'Die de la CPU', lines: ['Genera calor al', 'ejecutar carga', 'alta (60-150 W+)'], fill: '#FEF2F2', stroke: '#DC2626' },
        { tag: 'INTERFAZ', title: 'Pasta térmica', lines: ['Rellena micro-huecos', 'Sin plástico protector', 'Capa fina uniforme'], fill: '#FFFBEB', stroke: '#D97706' },
        { tag: 'DISIPACIÓN', title: 'Bloque + Fan', lines: ['Aletas de aluminio', 'Ventilador en CPU_FAN', 'Flujo frontal → trasero'], fill: '#EFF6FF', stroke: '#2563EB' },
        { tag: 'PROTECCIÓN', title: 'Throttling / Corte', lines: ['~95°C: baja frecuencia', '~105°C: apagado súbito', 'para salvar el silicio'], fill: '#ECFDF5', stroke: '#16A34A' }
      ], '#D97706', 'Transferencia de calor y respuesta automática del procesador'),
      caption: 'Si falla el contacto térmico o el ventilador CPU_FAN, la CPU reduce su velocidad (throttling) y finalmente se apaga para evitar daños.',
      extraFundamentals: 'Los procesadores modernos monitorizan su temperatura interna cientos de veces por segundo. Cuando alcanzan su umbral máximo (TjMax, cerca de 95-100 °C), aplican estrangulamiento térmico bajando el reloj; si el calor sigue subiendo por falta de disipación o PSU sobrecargada, cortan la energía de golpe.',
      extraExample: 'Un fallo frecuente al armar un PC nuevo es dejar pegado el plástico transparente de protección en la base de cobre del disipador: en 15 segundos la CPU llega a 100 °C y el equipo se apaga solo.',
      keyCards: [
        { label: 'Throttling', value: 'Baja GHz para enfriar' },
        { label: 'Conector clave', value: 'CPU_FAN + pasta térmica' },
        { label: 'Apagado en carga', value: 'Revisar térmica o PSU' }
      ]
    },

    /* ================= SISTEMAS OPERATIVOS ================= */
    'so-n-1': {
      visualTitle: 'Capas entre la persona usuaria y el hardware físico',
      svg: layersSVG([
        { tag: 'APLICACIONES', bg: '#F0FDF4', stroke: '#16A34A', desc: 'Navegador, editor de texto, Python, juegos (piden servicios al SO)' },
        { tag: 'INTERFAZ (GUI/CLI)', bg: '#FFFBEB', stroke: '#D97706', desc: 'Escritorio, ventanas, íconos y terminal de comandos para comunicarte' },
        { tag: 'NÚCLEO (KERNEL)', bg: '#EFF6FF', stroke: '#2563EB', desc: 'Controla CPU, asigna RAM, gestiona archivos y traduce órdenes vía drivers' },
        { tag: 'HARDWARE', bg: '#F3F4F6', stroke: '#4B5563', desc: 'Procesador, memoria RAM, disco SSD, tarjeta de red y periféricos' }
      ], 'El Sistema Operativo como puente coordinador'),
      caption: 'Las aplicaciones no manipulan sectores del disco ni voltajes directamente; solicitan recursos al kernel del sistema operativo.',
      extraFundamentals: 'Sin sistema operativo, cada aplicación tendría que incluir código para entender miles de modelos distintos de discos, pantallas e impresoras. El SO resuelve ese problema ofreciendo controladores (drivers) y llamadas al sistema estandarizadas que reparten tiempo de CPU y memoria de forma segura.',
      extraExample: 'Cuando guardas un dibujo en tu editor, el programa no escribe directamente sobre los chips del SSD: le pide al SO "crear archivo en Documentos", y el kernel verifica tus permisos y ubica los bloques libres en el sistema de archivos.',
      keyCards: [
        { label: 'Kernel', value: 'Núcleo privilegiado del SO' },
        { label: 'Driver', value: 'Traductor para cada pieza' },
        { label: 'Aplicación', value: 'Usa servicios del SO' }
      ]
    },
    'so-n-2': {
      visualTitle: 'Las tres grandes familias de Sistemas Operativos de escritorio',
      svg: flowSVG([
        { tag: 'PROPIETARIO', title: 'Windows', lines: ['Dominio en oficina,', 'hogar y juegos PC', 'Sistema NTFS / .exe'], fill: '#EFF6FF', stroke: '#2563EB' },
        { tag: 'BASE UNIX', title: 'macOS', lines: ['Ecosistema Apple', 'Integrado hardware/SO', 'Estética y producción'], fill: '#F3F4F6', stroke: '#4B5563' },
        { tag: 'CÓDIGO ABIERTO', title: 'GNU/Linux', lines: ['Kernel Linux común', 'Distros: Mint, Ubuntu,', 'Fedora, Arch, Kali'], fill: '#ECFDF5', stroke: '#16A34A' }
      ], '#16A34A', 'Familias principales y enfoque de uso'),
      caption: 'Aunque Windows, macOS y GNU/Linux lucen distintos en escritorio, los tres cumplen el mismo rol: administrar recursos y procesos.',
      extraFundamentals: 'En el mundo GNU/Linux, el núcleo Linux se combina con diferentes entornos de escritorio (GNOME, KDE Plasma, Cinnamon, Xfce) y gestores de paquetes (APT en Debian/Ubuntu/Mint, DNF en Fedora, Pacman en Arch/CachyOS), creando distribuciones especializadas para principiantes, servidores o seguridad.',
      extraExample: 'Un mismo portátil antiguo puede recibir nueva vida con Linux Mint o Xubuntu gracias a su bajo consumo de memoria, mientras un laboratorio de redes puede preferir Kali Linux o Debian por sus herramientas de red integradas.',
      keyCards: [
        { label: 'Windows', value: 'Amplia compatibilidad PC' },
        { label: 'macOS', value: 'Base UNIX + hardware Apple' },
        { label: 'GNU/Linux', value: 'Libre, modular y versátil' }
      ]
    },
    'so-i-1': {
      visualTitle: 'Ciclo de vida de un proceso y reparto de CPU (Multitarea)',
      svg: flowSVG([
        { tag: 'EN DISCO', title: 'Programa (.exe / bin)', lines: ['Archivo estático', 'No consume CPU', 'ni memoria RAM aún'], fill: '#F3F4F6', stroke: '#6B7280' },
        { tag: 'EN RAM', title: 'Proceso Listo', lines: ['Código + datos + PID', 'Espera su turno del', 'planificador del SO'], fill: '#EFF6FF', stroke: '#2563EB' },
        { tag: 'EN CPU', title: 'En Ejecución', lines: ['Recibe rodajas de ms', 'Alterna rápido entre', 'varios procesos'], fill: '#ECFDF5', stroke: '#16A34A' },
        { tag: 'ESPERA / FIN', title: 'Bloqueado / Cerrado', lines: ['Espera disco o red', 'Al cerrar, el SO', 'libera su RAM'], fill: '#FFFBEB', stroke: '#D97706' }
      ], '#2563EB', 'De archivo en disco a proceso activo en ejecución'),
      caption: 'El planificador del sistema operativo alterna procesos en milisegundos para que varios programas parezcan correr a la vez.',
      extraFundamentals: 'Cada instancia abierta recibe un identificador único (PID) y un espacio de memoria aislado para que un programa defectuoso no sobrescriba los datos de otro. Desde el Administrador de tareas (Windows) o Monitor del sistema / `htop` (Linux) puedes inspeccionar qué proceso consume más CPU o RAM.',
      extraExample: 'Si una pestaña del navegador queda atrapada en un bucle y deja de responder, finalizar solo ese proceso desde el Administrador de tareas recupera la fluidez del equipo sin arriesgar los archivos abiertos en otras apps.',
      keyCards: [
        { label: 'Programa', value: 'Archivo pasivo en disco' },
        { label: 'Proceso', value: 'Instancia activa con PID' },
        { label: 'Planificador', value: 'Reparte tiempo de CPU' }
      ]
    },
    'so-i-2': {
      visualTitle: 'Principio de mínimo privilegio: Estándar vs. Administrador',
      svg: compareSVG(
        {
          badge: 'USO DIARIO RECOMENDADO',
          title: 'Cuenta Estándar',
          bg: '#F0FDF4',
          stroke: '#16A34A',
          bullets: [
            'Navegar, estudiar y guardar documentos',
            'No altera carpetas críticas del sistema',
            'Limita daños de malware o clics erróneos',
            'Pide confirmación UAC / sudo para cambios'
          ]
        },
        {
          badge: 'SOLO MANTENIMIENTO',
          title: 'Administrador / root',
          bg: '#FEF2F2',
          stroke: '#DC2626',
          bullets: [
            'Instala drivers y modifica todo el sistema',
            'Cualquier programa heredaría control total',
            'Un error puede borrar archivos de otros',
            'Úsala solo de forma puntual y verificada'
          ]
        },
        'VS'
      ),
      caption: 'Separar la sesión cotidiana de la cuenta administrativa contiene errores accidentales y frena gran parte del software malicioso.',
      extraFundamentals: 'El principio de mínimo privilegio establece que una persona o programa debe contar únicamente con los permisos estrictamente necesarios para su tarea. Tanto Windows (Control de Cuentas de Usuario / UAC) como Linux (`sudo`) y macOS solicitan elevación puntual cuando una acción afecta a todo el sistema.',
      extraExample: 'Si ejecutas un archivo sospechoso desde una cuenta estándar, el sistema bloqueará su intento de modificar el registro o instalar un servicio oculto, reduciendo drásticamente el alcance del incidente.',
      keyCards: [
        { label: 'Mínimo privilegio', value: 'Solo permisos necesarios' },
        { label: 'Elevación puntual', value: 'UAC (Win) / sudo (Linux)' },
        { label: 'Buena práctica', value: 'Sesión diaria estándar' }
      ]
    },
    'so-a-1': {
      visualTitle: 'Modelo de permisos (r, w, x) y ciclo de parches oficiales',
      svg: `
        <svg viewBox="0 0 640 205" class="lesson-visual-svg" role="img" aria-label="Permisos lectura escritura ejecucion r w x">
          <rect x="2" y="2" width="636" height="201" rx="14" fill="#FAF8EE" stroke="#E2DBC0" stroke-width="1.5"/>
          <text x="320" y="23" text-anchor="middle" font-size="12" font-weight="900" fill="#1A2E2E">Matriz de permisos sobre archivos y carpetas</text>
          <rect x="24" y="38" width="184" height="112" rx="11" fill="#EFF6FF" stroke="#2563EB" stroke-width="2"/>
          <text x="116" y="64" text-anchor="middle" font-size="18" font-weight="900" fill="#1D4ED8">r (4)</text>
          <text x="116" y="86" text-anchor="middle" font-size="13" font-weight="800" fill="#1A2E2E">Lectura (Read)</text>
          <text x="116" y="108" text-anchor="middle" font-size="11" font-weight="600" fill="#475569">Ver contenido del archivo</text>
          <text x="116" y="126" text-anchor="middle" font-size="11" font-weight="600" fill="#475569">o listar una carpeta</text>

          <rect x="228" y="38" width="184" height="112" rx="11" fill="#FFFBEB" stroke="#D97706" stroke-width="2"/>
          <text x="320" y="64" text-anchor="middle" font-size="18" font-weight="900" fill="#B45309">w (2)</text>
          <text x="320" y="86" text-anchor="middle" font-size="13" font-weight="800" fill="#1A2E2E">Escritura (Write)</text>
          <text x="320" y="108" text-anchor="middle" font-size="11" font-weight="600" fill="#475569">Modificar o guardar</text>
          <text x="320" y="126" text-anchor="middle" font-size="11" font-weight="600" fill="#475569">cambios en el recurso</text>

          <rect x="432" y="38" width="184" height="112" rx="11" fill="#ECFDF5" stroke="#16A34A" stroke-width="2"/>
          <text x="524" y="64" text-anchor="middle" font-size="18" font-weight="900" fill="#15803D">x (1)</text>
          <text x="524" y="86" text-anchor="middle" font-size="13" font-weight="800" fill="#1A2E2E">Ejecución (Exec)</text>
          <text x="524" y="108" text-anchor="middle" font-size="11" font-weight="600" fill="#475569">Lanzar como programa</text>
          <text x="524" y="126" text-anchor="middle" font-size="11" font-weight="600" fill="#475569">o entrar a un directorio</text>

          <rect x="24" y="160" width="592" height="32" rx="8" fill="#1E293B"/>
          <text x="320" y="180" text-anchor="middle" font-size="11.5" font-weight="700" fill="#FFE247">Ejemplo POSIX: -rw-r--r-- (644) → Propietario lee/escribe · Grupo y Otros solo leen · Evita 777</text>
        </svg>
      `,
      caption: 'Cada archivo distingue permisos para Propietario, Grupo y Otros; además, mantener repositorios oficiales actualizados cierra brechas.',
      extraFundamentals: 'Tanto los permisos ACL de Windows como el esquema propietario/grupo/otros (rwx) de sistemas tipo UNIX garantizan que solo cuentas autorizadas alteren archivos sensibles. Por otro lado, instalar programas desde tiendas o repositorios oficiales firmados evita código alterado.',
      extraExample: 'En un archivo de configuración compartido con el aula, el docente tiene `rw-` (lectura y escritura) y los estudiantes `r--` (solo lectura): pueden consultarlo para practicar, pero no dañarlo por accidente.',
      keyCards: [
        { label: 'r / w / x', value: 'Leer / Escribir / Ejecutar' },
        { label: 'Evitar 777', value: 'Expone archivos a cualquiera' },
        { label: 'Parches oficiales', value: 'Corrigen fallos y bugs' }
      ]
    },
    'so-a-2': {
      visualTitle: 'Tablero de diagnóstico de lentitud (sin formatear a ciegas)',
      svg: flowSVG([
        { tag: '1. CPU', title: '¿Al 90-100%?', lines: ['Identifica qué app', 'satura núcleos o', 'si hay throttling'], fill: '#FEF2F2', stroke: '#DC2626' },
        { tag: '2. RAM', title: '¿Sin memoria libre?', lines: ['Cierra pestañas o', 'apps pesadas para', 'frenar el swap'], fill: '#F5F3FF', stroke: '#7C3AED' },
        { tag: '3. DISCO', title: '¿Disco al 100%?', lines: ['Indexación, HDD', 'fragmentado o espacio', 'casi lleno (<10%)'], fill: '#FFFBEB', stroke: '#D97706' },
        { tag: '4. INICIO', title: 'Autoarranque', lines: ['Desactiva programas', 'innecesarios al iniciar', 'sin borrar datos'], fill: '#ECFDF5', stroke: '#16A34A' }
      ], '#0284C7', 'Cuatro métricas clave del Monitor de Recursos antes de reinstalar'),
      caption: 'Medir primero CPU, RAM, Disco y programas de inicio revela casi siempre el origen real de la lentitud.',
      extraFundamentals: 'Formatear un computador suele ser el último recurso y conlleva riesgo de perder archivos. En la mayoría de casos, un equipo lento responde a un SSD casi lleno (sin margen para caché), demasiados servicios iniciando al encender o una sola aplicación bloqueada.',
      extraExample: 'Abrir el Administrador de tareas → pestaña "Inicio" y deshabilitar lanzadores automáticos innecesarios acelera el encendido de forma inmediata y reversible sin tocar tus documentos.',
      keyCards: [
        { label: 'Disco lleno', value: 'Deja al menos 15% libre' },
        { label: 'RAM saturada', value: 'Reduce pestañas / apps' },
        { label: 'Reinstalación', value: 'Solo tras diagnóstico y backup' }
      ]
    },
    'so-e-1': {
      visualTitle: 'Criterios técnicos para seleccionar el Sistema Operativo adecuado',
      svg: flowSVG([
        { tag: 'SERVIDOR / CLOUD', title: 'GNU/Linux Server', lines: ['Estabilidad y CLI SSH', 'Bajo consumo RAM', 'Contenedores / Web'], fill: '#ECFDF5', stroke: '#16A34A' },
        { tag: 'ESTACIÓN / AULA', title: 'Windows Desktop', lines: ['Software CAD/Office', 'Compatibilidad juegos', 'Gestión Active Dir.'], fill: '#EFF6FF', stroke: '#2563EB' },
        { tag: 'AUDIO / VIDEO', title: 'macOS', lines: ['Integración hardware', 'Suite audiovisual', 'Base UNIX certificada'], fill: '#F3F4F6', stroke: '#4B5563' }
      ], '#2563EB', 'La elección depende de requisitos de software, hardware y soporte'),
      caption: 'No existe un único "mejor sistema operativo universal": el criterio experto evalúa compatibilidad, recursos y administración.',
      extraFundamentals: 'Al recomendar un SO para un proyecto, analiza cuatro ejes: aplicaciones obligatorias (y si tienen versión nativa), especificaciones del hardware disponible, facilidad de automatización/mantenimiento remoto y ciclo de soporte de actualizaciones de seguridad.',
      extraExample: 'Para un servidor web educativo en una máquina con 2 GB de RAM, Debian o Ubuntu Server sin interfaz gráfica deja casi toda la memoria libre para el servicio, mientras que para un laboratorio de diseño 3D específico de Windows conviene mantener Windows Pro.',
      keyCards: [
        { label: 'Requisito #1', value: 'Compatibilidad de software' },
        { label: 'Requisito #2', value: 'Consumo vs. hardware' },
        { label: 'Requisito #3', value: 'Soporte y mantenimiento' }
      ]
    },
    'so-e-2': {
      visualTitle: 'Estrategia de respaldo Regla 3-2-1 y mantenimiento ordenado',
      svg: flowSVG([
        { tag: '3 COPIAS', title: 'Original + 2 copias', lines: ['Nunca dependas de', 'un único archivo', 'en un solo disco'], fill: '#EFF6FF', stroke: '#2563EB' },
        { tag: '2 MEDIOS', title: 'Soportes distintos', lines: ['Ej.: SSD interno +', 'disco externo USB', 'o NAS de red'], fill: '#FFFBEB', stroke: '#D97706' },
        { tag: '1 EXTERNA', title: 'Fuera del sitio', lines: ['Nube cifrada o copia', 'en otra ubicación', 'ante robo/incendio'], fill: '#ECFDF5', stroke: '#16A34A' }
      ], '#16A34A', 'Regla 3-2-1 de copias de seguridad antes de cambios mayores'),
      caption: 'Actualizar sin respaldo previo convierte cualquier fallo eléctrico o incompatibilidad de controlador en pérdida de información.',
      extraFundamentals: 'Además de aplicar la regla 3-2-1, un respaldo solo es confiable cuando se ha probado restaurarlo alguna vez. Complementa los respaldos con cierre ordenado del equipo (para vaciar cachés de escritura del sistema de archivos) y bitácora de cambios.',
      extraExample: 'Antes de migrar un aula a una nueva versión del sistema operativo, el administrador exporta perfiles y bases de datos a un disco externo y valida que la copia abre correctamente.',
      keyCards: [
        { label: 'Regla 3-2-1', value: '3 copias · 2 medios · 1 externa' },
        { label: 'Prueba clave', value: 'Verificar restauración' },
        { label: 'Cierre seguro', value: 'Evita corrupción de discos' }
      ]
    },

    /* ================= REDES E INTERNET ================= */
    'red-n-1': {
      visualTitle: 'Topología básica: Host (PC), Switch (LAN) y Router (Entre redes)',
      svg: flowSVG([
        { tag: 'HOST / FINAL', title: 'PC A y PC B', lines: ['Generan y reciben', 'datos de usuario', 'Tienen MAC e IP'], fill: '#EFF6FF', stroke: '#2563EB' },
        { tag: 'CAPA 2 · LAN', title: 'Switch', lines: ['Une equipos en la', 'misma red local', 'Usa direcciones MAC'], fill: '#ECFDF5', stroke: '#16A34A' },
        { tag: 'CAPA 3 · WAN', title: 'Router', lines: ['Conecta subredes', 'distintas e Internet', 'Enruta por IP'], fill: '#FFFBEB', stroke: '#D97706' }
      ], '#2563EB', 'Cada dispositivo cumple una función diferente en la red'),
      caption: 'El switch conmuta tramas dentro de una misma red local; el router decide rutas entre redes distintas.',
      extraFundamentals: 'Los dispositivos domésticos "todo-en-uno" integran módem, router, switch de 4 puertos y punto de acceso Wi-Fi en una sola caja, lo cual suele confundir sus funciones. En redes profesionales y en el simulador Cisco, cada equipo se configura por separado según su capa.',
      extraExample: 'Si conectas PC A y PC B al Switch S1 con direcciones de la misma subred, ya pueden compartir archivos e intercambiar `ping` sin necesidad de ningún router ni conexión a Internet.',
      keyCards: [
        { label: 'Host (PC)', value: 'Origen y destino final' },
        { label: 'Switch', value: 'Red local (MAC)' },
        { label: 'Router', value: 'Entre redes (IP)' }
      ]
    },
    'red-n-2': {
      visualTitle: 'Medios de transmisión físicos y verificación de enlace (Capa 1)',
      svg: flowSVG([
        { tag: 'COBRE UTP', title: 'Par trenzado RJ45', lines: ['Señales eléctricas', 'Hasta 100 m por tramo', 'Económico en LAN'], fill: '#EFF6FF', stroke: '#2563EB' },
        { tag: 'FIBRA ÓPTICA', title: 'Pulsos de luz', lines: ['Kilómetros sin pérdida', 'Inmune a ruido EMI', 'Backbone / Internet'], fill: '#FEF3C7', stroke: '#D97706' },
        { tag: 'INALÁMBRICO', title: 'Wi-Fi (RF)', lines: ['Ondas de radio', 'Movilidad en aula', 'Sensible a obstáculos'], fill: '#F5F3FF', stroke: '#7C3AED' },
        { tag: 'ESTADO ENLACE', title: 'UP vs. DOWN', lines: ['LED verde = enlace OK', 'Sin capa física,', 'no hay TCP/IP'], fill: '#ECFDF5', stroke: '#16A34A' }
      ], '#16A34A', 'Primero verifica el medio físico; luego la configuración lógica'),
      caption: 'Un cable desconectado o una interfaz apagada impide toda comunicación IP sin importar lo bien configurada que esté.',
      extraFundamentals: 'El cable de par trenzado UTP gira sus pares de cobre entre sí para cancelar interferencias electromagnéticas (crosstalk). Antes de sospechar de direcciones IP o servidores DNS, el primer paso siempre es mirar si el cable está firme en el puerto y si la interfaz figura en estado activo (`UP`).',
      extraExample: 'Si en el simulador de red el cable entre PC A y el Switch está desconectado (rojo o discontinuo), `ping` fallará de inmediato por ausencia de enlace físico.',
      keyCards: [
        { label: 'UTP Cat5e/6', value: 'Hasta 100 metros (cobre)' },
        { label: 'Fibra óptica', value: 'Luz · Largas distancias' },
        { label: 'Diagnóstico #1', value: 'Comprobar cable y LED' }
      ]
    },
    'red-i-1': {
      visualTitle: 'Anatomía de una dirección IPv4 y su Máscara /24 (255.255.255.0)',
      svg: `
        <svg viewBox="0 0 640 205" class="lesson-visual-svg" role="img" aria-label="Octetos IPv4 y mascara de subred">
          <rect x="2" y="2" width="636" height="201" rx="14" fill="#FAF8EE" stroke="#E2DBC0" stroke-width="1.5"/>
          <text x="320" y="24" text-anchor="middle" font-size="12.5" font-weight="900" fill="#1A2E2E">Dirección IPv4 (32 bits = 4 octetos de 0 a 255)</text>

          <rect x="34" y="42" width="418" height="106" rx="12" fill="#EFF6FF" stroke="#2563EB" stroke-width="2.2"/>
          <text x="243" y="63" text-anchor="middle" font-size="11.5" font-weight="900" fill="#1D4ED8">PORCIÓN DE RED (Máscara 255 . 255 . 255)</text>

          <rect x="48" y="76" width="118" height="58" rx="8" fill="#FFFFFF" stroke="#93C5FD" stroke-width="1.8"/>
          <text x="107" y="109" text-anchor="middle" font-size="22" font-weight="900" fill="#1E3A8A">192</text>
          <text x="107" y="126" text-anchor="middle" font-size="10" font-weight="700" fill="#64748B">Octeto 1</text>

          <rect x="184" y="76" width="118" height="58" rx="8" fill="#FFFFFF" stroke="#93C5FD" stroke-width="1.8"/>
          <text x="243" y="109" text-anchor="middle" font-size="22" font-weight="900" fill="#1E3A8A">168</text>
          <text x="243" y="126" text-anchor="middle" font-size="10" font-weight="700" fill="#64748B">Octeto 2</text>

          <rect x="320" y="76" width="118" height="58" rx="8" fill="#FFFFFF" stroke="#93C5FD" stroke-width="1.8"/>
          <text x="379" y="109" text-anchor="middle" font-size="22" font-weight="900" fill="#1E3A8A">1</text>
          <text x="379" y="126" text-anchor="middle" font-size="10" font-weight="700" fill="#64748B">Octeto 3</text>

          <rect x="468" y="42" width="138" height="106" rx="12" fill="#ECFDF5" stroke="#16A34A" stroke-width="2.2"/>
          <text x="537" y="63" text-anchor="middle" font-size="11.5" font-weight="900" fill="#15803D">HOST (0)</text>
          <rect x="482" y="76" width="110" height="58" rx="8" fill="#FFFFFF" stroke="#86EFAC" stroke-width="1.8"/>
          <text x="537" y="109" text-anchor="middle" font-size="22" font-weight="900" fill="#14532D">10</text>
          <text x="537" y="126" text-anchor="middle" font-size="10" font-weight="700" fill="#64748B">Único (.1–.254)</text>

          <rect x="34" y="160" width="572" height="30" rx="8" fill="#1E293B"/>
          <text x="320" y="179" text-anchor="middle" font-size="11" font-weight="700" fill="#FFE247">Regla: Cada octeto ocupa 8 bits (0..255). Nunca asignes la misma IP a dos equipos ni valores &gt; 255.</text>
        </svg>
      `,
      caption: 'Con máscara 255.255.255.0 (/24), los 3 primeros números nombran el barrio (subred) y el 4.º nombra la casa (host único).',
      extraFundamentals: 'Cada octeto representa 8 bits en binario (de `00000000` = 0 hasta `11111111` = 255), razón por la que ningún octeto válido supera 255. Además, en una red `/24` se reservan `.0` (identificador de red) y `.255` (broadcast), dejando disponibles de `.1` a `.254` para equipos y routers.',
      extraExample: '192.168.1.10 y 192.168.1.25 comparten la subred `192.168.1.0/24` y conversan directo vía switch; en cambio, 192.168.2.10 pertenece a otra subred y requiere un router.',
      keyCards: [
        { label: 'Rango por octeto', value: '0 a 255 (8 bits)' },
        { label: 'Hosts útiles /24', value: '.1 hasta .254' },
        { label: 'Error común', value: 'IP duplicada o > 255' }
      ]
    },
    'red-i-2': {
      visualTitle: 'Cuándo interviene el Gateway y cómo interpretar mensajes de Ping',
      svg: flowSVG([
        { tag: 'MISMA SUBRED', title: '192.168.1.10 → .20', lines: ['Switch entrega directo', 'No necesita Gateway', 'TTL=128 · 1 ms'], fill: '#ECFDF5', stroke: '#16A34A' },
        { tag: 'OTRA SUBRED', title: '192.168.1.10 → 2.10', lines: ['PC envía al Gateway', '192.168.1.1 (Router)', 'Router reenvía a .2.10'], fill: '#EFF6FF', stroke: '#2563EB' },
        { tag: 'FALLOS PING', title: 'Lectura diagnóstica', lines: ['Timeout = ruta caída', 'Conflicto = IP duplicada', 'Gateway = fuera subred'], fill: '#FEF2F2', stroke: '#DC2626' }
      ], '#2563EB', 'Tráfico local vs. tráfico enrutado por Puerta de Enlace'),
      caption: 'La puerta de enlace actúa como salida de emergencia de tu subred hacia cualquier otra red.',
      extraFundamentals: 'Cuando una PC desea enviar un paquete, compara primero su IP y la IP destino aplicando la máscara de subred. Si coinciden en red, pregunta por la MAC destino en la LAN; si difieren, envía el paquete a la dirección MAC del Gateway configurado para que el router se encargue del siguiente salto.',
      extraExample: 'Si PC A tiene IP `192.168.1.10/24`, su puerta de enlace debe comenzar también por `192.168.1.` (típicamente `192.168.1.1`). Poner `192.168.2.1` como gateway es como indicar una puerta de salida ubicada en otro edificio.',
      keyCards: [
        { label: 'Gateway', value: 'IP del router en tu subred' },
        { label: 'Ping exitoso', value: 'Ida y vuelta confirmadas' },
        { label: 'Ping fallido', value: 'Indica capa o tramo roto' }
      ]
    },
    'red-a-1': {
      visualTitle: 'Código de colores ANSI/TIA-568B (el más utilizado en LAN)',
      svg: rj45NormSVG('Norma T568B', [
        { code: 'BN', short: 'Tx+' },
        { code: 'N',  short: 'Tx-' },
        { code: 'BV', short: 'Rx+' },
        { code: 'A',  short: 'Par 1' },
        { code: 'BA', short: 'Par 1' },
        { code: 'V',  short: 'Rx-' },
        { code: 'BM', short: 'Par 4' },
        { code: 'M',  short: 'Par 4' }
      ]),
      caption: 'Observa el truco visual: el par Verde (3 y 6) abraza al par Azul (4 y 5); en T568A solo se intercambian Naranja y Verde.',
      extraFundamentals: '¿Por qué los hilos 3 y 6 van separados abrazando a los pines 4 y 5 en lugar de ir ordenados por pares continuos? Para mantener el trenzado equilibrado en los pines de transmisión (1-2) y recepción (3-6) reduciendo interferencia electromagnética.',
      extraExample: 'Cable Directo (PC ↔ Switch): ambos extremos con T568B (o ambos T568A). Cable Cruzado didáctico (para equipos iguales antiguos sin Auto-MDIX): un extremo T568A y el otro T568B, cruzando los pares 1-2 y 3-6.',
      keyCards: [
        { label: 'T568B (pines 1-3-6)', value: 'BN, N, BV … V' },
        { label: 'T568A (pines 1-3-6)', value: 'BV, V, BN … N' },
        { label: 'Fijos en ambas', value: '4:A · 5:BA · 7:BM · 8:M' }
      ]
    },
    'red-a-2': {
      visualTitle: 'Proceso de ponchado RJ45 y diagnóstico con Tester de 8 pines',
      svg: flowSVG([
        { tag: '1. PELAR', title: 'Cubierta (12-16 mm)', lines: ['Sin morder el cobre', 'Mantén trenzado hasta', 'entrar al conector'], fill: '#EFF6FF', stroke: '#2563EB' },
        { tag: '2. ALINEAR', title: 'Corte recto', lines: ['8 hilos planos al ras', 'Llegar hasta el tope', 'del plug RJ45'], fill: '#FFFBEB', stroke: '#D97706' },
        { tag: '3. PONCHAR', title: 'Crimpadora', lines: ['Presión firme fija', 'cuchillas doradas y', 'seguro plástico'], fill: '#F5F3FF', stroke: '#7C3AED' },
        { tag: '4. TESTER', title: 'Prueba 1→8', lines: ['Secuencia igual = OK', 'Pin apagado = abierto', 'Salto 1↔3 = cruzado'], fill: '#ECFDF5', stroke: '#16A34A' }
      ], '#7C3AED', 'De cable en bruto a verificación de continuidad pin a pin'),
      caption: 'El tester comprueba continuidad eléctrica y orden de pines, aunque la certificación de ancho de banda real requiere equipo analizador.',
      extraFundamentals: 'Dos fallos frecuentes arruinan un ponchado: cortar demasiado corta la cubierta dejando cables sin aislar fuera del conector (pérdida de sujeción mecánica), o dejar un hilo milímetros atrás sin tocar la cuchilla de cobre (circuito abierto en ese pin).',
      extraExample: 'Si en el tester Maestro los LEDs encienden `1-2-3-4-5-6-7-8` y en el Remoto encienden `3-6-1-4-5-2-7-8`, el cable tiene continuidad en todos los hilos pero está armado como cable cruzado (A↔B), no directo.',
      keyCards: [
        { label: 'Corte óptimo', value: '12 a 16 mm al ras' },
        { label: 'Pin sin luz', value: 'Circuito abierto (mal inserto)' },
        { label: 'Orden 1-8 igual', value: 'Cable directo continuo' }
      ]
    },
    'red-e-1': {
      visualTitle: 'Enrutamiento entre dos subredes distintas mediante Router R1',
      svg: flowSVG([
        { tag: 'SUBRED A', title: '192.168.1.0/24', lines: ['PC A: .1.10', 'GW: 192.168.1.1', 'Conectada a G0/0'], fill: '#EFF6FF', stroke: '#2563EB' },
        { tag: 'ROUTER R1', title: 'Dos interfaces UP', lines: ['G0/0: 192.168.1.1', 'G0/1: 192.168.2.1', 'Comando: no shutdown'], fill: '#FFFBEB', stroke: '#D97706' },
        { tag: 'SUBRED B', title: '192.168.2.0/24', lines: ['PC B: .2.10', 'GW: 192.168.2.1', 'Conectada a G0/1'], fill: '#ECFDF5', stroke: '#16A34A' }
      ], '#D97706', 'Cada interfaz del router actúa como Gateway de su respectiva subred'),
      caption: 'Un router tiene una IP distinta en cada interfaz porque cada puerto conecta a una red diferente.',
      extraFundamentals: 'Por seguridad de fábrica, las interfaces de un router profesional inician administrativamente apagadas (`administratively down`). Por eso, incluso después de asignar `ip address <ip> <mascara>`, la interfaz no responderá hasta ejecutar `no shutdown` dentro del modo interfaz.',
      extraExample: 'Secuencia típica en CLI simulada: `enable` → `configure terminal` → `interface g0/1` → `ip address 192.168.2.1 255.255.255.0` → `no shutdown` → verificar con `show ip interface brief`.',
      keyCards: [
        { label: 'Estado inicial', value: 'administratively down' },
        { label: 'Activar puerto', value: 'no shutdown' },
        { label: 'Verificar', value: 'show ip interface brief' }
      ]
    },
    'red-e-2': {
      visualTitle: 'Método de diagnóstico por capas (de abajo hacia arriba)',
      svg: layersSVG([
        { tag: 'PASO 4 · RUTA REMOTA', bg: '#F5F3FF', stroke: '#7C3AED', desc: 'Ping a PC2 remota → comprueba interfaz G0/1 y gateway de destino' },
        { tag: 'PASO 3 · GATEWAY', bg: '#FFFBEB', stroke: '#D97706', desc: 'Ping a tu propia puerta de enlace (192.168.1.1) → valida enlace al router' },
        { tag: 'PASO 2 · IP / LAN', bg: '#EFF6FF', stroke: '#2563EB', desc: 'ipconfig + ping a otro host local → descarta IP duplicada o máscara errónea' },
        { tag: 'PASO 1 · FÍSICO', bg: '#ECFDF5', stroke: '#16A34A', desc: 'Cables conectados + show ip interface brief en UP/UP' }
      ], 'Aislamiento sistemático de fallos sin adivinar'),
      caption: 'Probar por saltos cortos (propia IP → LAN → Gateway → Destino) señala exactamente en qué frontera se detienen los paquetes.',
      extraFundamentals: 'Intentar hacer ping directamente a un servidor lejano solo dice "falló", pero no dónde. Dividir la ruta en tramos permite comprobar primero la tarjeta de red local, luego el switch, después el router propio y finalmente la subred de destino.',
      extraExample: 'Si `ping 192.168.1.1` (tu router) responde en 2 ms pero `ping 192.168.2.10` falla, sabes al instante que tu cable, tu IP y la interfaz G0/0 están sanos: el problema está en G0/1, en el enlace hacia PC2 o en la configuración de PC2.',
      keyCards: [
        { label: 'Tramo 1', value: 'Cables y estado UP' },
        { label: 'Tramo 2', value: 'Subred local y Gateway' },
        { label: 'Tramo 3', value: 'Interfaz y host remoto' }
      ]
    },

    /* ================= PROGRAMACIÓN ================= */
    'pr-n-1': {
      visualTitle: 'Equivalencia visual: Pseudocódigo PSeInt ↔ Python',
      svg: compareSVG(
        {
          badge: 'PSEUDOCÓDIGO (PSeInt)',
          title: 'Entrada, Variable y Salida',
          bg: '#FFFBEB',
          stroke: '#D97706',
          bullets: [
            'Escribir "Ingresa edad:"',
            'Leer edad',
            'total <- edad + 5',
            'Escribir "En 5 años:", total'
          ]
        },
        {
          badge: 'LENGUAJE PYTHON',
          title: 'print(), input() e int()',
          bg: '#EFF6FF',
          stroke: '#2563EB',
          bullets: [
            'print("Ingresa edad:")',
            'edad = int(input())',
            'total = edad + 5',
            'print("En 5 años:", total)'
          ]
        },
        '↔'
      ),
      caption: 'La lógica secuencial es idéntica; solo cambia la sintaxis y la necesidad explícita de int() para convertir texto de input() a número.',
      extraFundamentals: 'En Python, la función `input()` siempre devuelve una cadena de texto (`str`), incluso si la persona tecleó dígitos como `15`. Si intentas sumar `"15" + "5"`, Python concatena texto dando `"155"`; envolver la lectura con `int(input())` convierte el texto en entero operable.',
      extraExample: 'Observa cómo ambos lenguajes siguen el mismo flujo Entrada → Proceso → Salida: primero capturan el dato en una caja con nombre (variable), luego calculan el nuevo valor y finalmente muestran el resultado en consola.',
      keyCards: [
        { label: 'Salida', value: 'Escribir ↔ print()' },
        { label: 'Entrada texto', value: 'Leer ↔ input()' },
        { label: 'Entrada número', value: 'int(input()) en Python' }
      ]
    },
    'pr-n-2': {
      visualTitle: 'Traza paso a paso: cómo cambia una variable en memoria',
      svg: flowSVG([
        { tag: 'LÍNEA 1', title: 'x = 4', lines: ['Crea caja "x"', 'Guarda valor 4', 'Memoria: {x: 4}'], fill: '#EFF6FF', stroke: '#2563EB' },
        { tag: 'LÍNEA 2', title: 'y = 3', lines: ['Crea caja "y"', 'Guarda valor 3', 'Memoria: {x:4, y:3}'], fill: '#ECFDF5', stroke: '#16A34A' },
        { tag: 'LÍNEA 3', title: 'x = x + y', lines: ['Evalúa derecha: 4+3', 'Sobrescribe x con 7', 'Memoria: {x:7, y:3}'], fill: '#FFFBEB', stroke: '#D97706' },
        { tag: 'LÍNEA 4', title: 'print(x)', lines: ['Lee valor actual (7)', 'Muestra 7 en consola', 'Fin del programa'], fill: '#F5F3FF', stroke: '#7C3AED' }
      ], '#2563EB', 'Ejecución secuencial línea a línea y tabla de variables'),
      caption: 'El operador de asignación (= o <-) calcula primero el lado derecho y luego reemplaza el contenido de la variable izquierda.',
      extraFundamentals: 'Una computadora ejecuta las instrucciones en orden estricto de arriba hacia abajo (salvo saltos por condicionales o ciclos). Cada variable conserva su último valor asignado: los valores anteriores desaparecen si no se copiaron antes a otra variable.',
      extraExample: 'En `x = x + 2`, un estudiante acostumbrado al álgebra podría pensar "eso es imposible porque x no puede ser igual a x+2". En programación no es una igualdad matemática, sino la orden: "toma el valor actual de x, súmale 2 y guárdalo de nuevo en x".',
      keyCards: [
        { label: 'Flujo secuencial', value: 'De arriba hacia abajo' },
        { label: 'Asignación (=)', value: 'Derecha → se guarda en Izquierda' },
        { label: 'Traza', value: 'Seguimiento por línea' }
      ]
    },
    'pr-i-1': {
      visualTitle: 'Árbol de decisión condicional y verificación de valores frontera',
      svg: flowSVG([
        { tag: 'ENTRADA', title: 'ping = 60', lines: ['Valor frontera exacto', 'del criterio "óptima', 'hasta 60 ms"'], fill: '#EFF6FF', stroke: '#2563EB' },
        { tag: '¿ping < 0?', title: 'Rama Inválida', lines: ['60 < 0 es Falso', 'Pasa a la siguiente', 'condición elif'], fill: '#FEF2F2', stroke: '#DC2626' },
        { tag: '¿ping <= 60?', title: 'Rama Óptima ✓', lines: ['60 <= 60 es Verdadero', 'Con "<" habría fallado', 'Imprime "Óptima"'], fill: '#ECFDF5', stroke: '#16A34A' },
        { tag: 'SINO / ELSE', title: 'Aceptable / Revisar', lines: ['Solo se evalúa si las', 'ramas previas fueron', 'Falsas'], fill: '#FFFBEB', stroke: '#D97706' }
      ], '#16A34A', 'Importancia de elegir <= vs < en los límites'),
      caption: 'La mayoría de errores lógicos en condicionales ocurre exactamente en los valores frontera (0, 60, 100, 255).',
      extraFundamentals: 'Además de cuidar los límites (`<` frente a `<=`), en Python es obligatorio respetar la sintaxis de dos puntos (`:`) al final del encabezado `if`/`elif`/`else` y mantener exactamente la misma sangría (4 espacios) en las líneas subordinadas.',
      extraExample: 'Si un reglamento indica "aprobado desde 80 puntos inclusive", escribir `if nota > 80:` rechaza injustamente a quien obtuvo 80; el operador correcto es `>= 80`.',
      keyCards: [
        { label: 'Comparar', value: '== (doble igual)' },
        { label: 'Asignar', value: '= (un igual)' },
        { label: 'Casos borde', value: 'Probar valores exactos' }
      ]
    },
    'pr-i-2': {
      visualTitle: 'Selección múltiple: Segun (PSeInt) ↔ if / elif / else (Python)',
      svg: compareSVG(
        {
          badge: 'PSEUDOCÓDIGO (Segun)',
          title: 'Menú de opciones',
          bg: '#FFFBEB',
          stroke: '#D97706',
          bullets: [
            'Segun opcion Hacer',
            '  1: Escribir "Conectar"',
            '  2: Escribir "Diagnosticar"',
            '  De Otro Modo: Escribir "Error"'
          ]
        },
        {
          badge: 'PYTHON (if / elif / else)',
          title: 'Ramas mutuamente excluyentes',
          bg: '#EFF6FF',
          stroke: '#2563EB',
          bullets: [
            'if opcion == 1:',
            '    print("Conectar")',
            'elif opcion == 2:',
            '    print("Diagnosticar")',
            'else: print("Error")'
          ]
        },
        '↔'
      ),
      caption: 'Con elif solo se ejecuta la primera rama verdadera; el bloque final else captura cualquier entrada fuera de catálogo.',
      extraFundamentals: 'Usar varios `if` seguidos en lugar de `if / elif / else` no solo hace evaluar condiciones innecesarias: puede provocar que se ejecute un `else` equivocado o que dos bloques se disparen a la vez si una variable cambia dentro del primero.',
      extraExample: 'En un menú de consola con opciones 1, 2 y 3, si el usuario digita `9` o `-1`, la rama `else` (`De Otro Modo` en PSeInt) evita que el programa falle silenciosamente mostrando un mensaje claro de opción inválida.',
      keyCards: [
        { label: 'elif', value: 'Rama alternativa excluyente' },
        { label: 'else', value: 'Equivalente a De Otro Modo' },
        { label: 'Entrada errónea', value: 'Siempre debe manejarse' }
      ]
    },
    'pr-a-1': {
      visualTitle: 'Comparativa de ciclos: Cantidad fija (for) vs. Condición (while)',
      svg: compareSVG(
        {
          badge: 'NÚMERO CONOCIDO DE VUELTAS',
          title: 'Para / for i in range()',
          bg: '#EFF6FF',
          stroke: '#2563EB',
          bullets: [
            'PSeInt: Para i <- 1 Hasta 5 Hacer',
            'Python: for i in range(1, 6):',
            'range(1, 6) produce: 1, 2, 3, 4, 5',
            'Termina automáticamente al acabar rango'
          ]
        },
        {
          badge: 'MIENTRAS CONDICIÓN SEA CIERTA',
          title: 'Mientras / while',
          bg: '#ECFDF5',
          stroke: '#16A34A',
          bullets: [
            'PSeInt: Mientras temp > 65 Hacer',
            'Python: while temp > 65:',
            'Requiere actualizar temp dentro del ciclo',
            'Sin cambio de estado → ciclo infinito'
          ]
        },
        'VS'
      ),
      caption: 'Usa for cuando sabes de antemano cuántas repeticiones habrá; usa while cuando dependes de una condición dinámica.',
      extraFundamentals: 'En Python `range(inicio, fin)` incluye el valor inicial pero excluye el límite final (`range(1, 5)` entrega `1, 2, 3, 4`). En ciclos `while`, la regla de oro de terminación exige que alguna instrucción del cuerpo modifique las variables de la condición acercándola a `False`.',
      extraExample: 'En el laboratorio de enfriamiento de CPU (`while temp > 65:`), si por error escribes `temp = temp + 10` en lugar de `temp = temp - 10`, la temperatura sube sin parar y solo el límite de seguridad detiene el bucle infinito.',
      keyCards: [
        { label: 'range(1, 6)', value: '1, 2, 3, 4, 5 (excluye 6)' },
        { label: 'while seguro', value: 'Actualiza variable de control' },
        { label: 'Bucle infinito', value: 'Condición nunca pasa a False' }
      ]
    },
    'pr-a-2': {
      visualTitle: 'Cómo la sangría (indentación) define el alcance de un bloque',
      svg: `
        <svg viewBox="0 0 640 205" class="lesson-visual-svg" role="img" aria-label="Indentacion en Python dentro y fuera del ciclo">
          <rect x="2" y="2" width="636" height="201" rx="14" fill="#FAF8EE" stroke="#E2DBC0" stroke-width="1.5"/>
          <rect x="20" y="18" width="290" height="170" rx="12" fill="#1E293B" stroke="#334155" stroke-width="2"/>
          <text x="36" y="42" font-size="11" font-weight="800" fill="#94A3B8">CÓDIGO PYTHON CON SANGRÍA (4 ESP.)</text>
          <text x="36" y="70" font-family="monospace" font-size="13" fill="#E2E8F0">suma = 0</text>
          <text x="36" y="92" font-family="monospace" font-size="13" fill="#38BDF8">for i in range(1, 4):</text>
          <rect x="34" y="101" width="256" height="30" rx="6" fill="#14532D" stroke="#4ADE80" stroke-width="1.2"/>
          <text x="42" y="121" font-family="monospace" font-size="13" fill="#BBF7D0">    suma = suma + i</text>
          <rect x="34" y="142" width="256" height="30" rx="6" fill="#78350F" stroke="#FBBF24" stroke-width="1.2"/>
          <text x="42" y="162" font-family="monospace" font-size="13" fill="#FEF08A">print("Total:", suma)</text>

          <rect x="330" y="18" width="290" height="170" rx="12" fill="#FFFFFF" stroke="#D1C9A8" stroke-width="2"/>
          <text x="475" y="42" text-anchor="middle" font-size="12" font-weight="900" fill="#1A2E2E">EFECTO EN LA EJECUCIÓN</text>
          <rect x="346" y="56" width="258" height="54" rx="8" fill="#ECFDF5" stroke="#16A34A" stroke-width="1.5"/>
          <text x="356" y="76" font-size="11.5" font-weight="800" fill="#15803D">Con sangría (dentro del for):</text>
          <text x="356" y="96" font-size="11" font-weight="600" fill="#334155">Se repite 3 veces (0+1=1, +2=3, +3=6)</text>

          <rect x="346" y="120" width="258" height="54" rx="8" fill="#FFFBEB" stroke="#D97706" stroke-width="1.5"/>
          <text x="356" y="140" font-size="11.5" font-weight="800" fill="#B45309">Sin sangría (fuera del for):</text>
          <text x="356" y="160" font-size="11" font-weight="600" fill="#334155">Se ejecuta 1 sola vez al final → Total: 6</text>
        </svg>
      `,
      caption: 'A diferencia de otros lenguajes que usan llaves { }, en Python los espacios iniciales determinan la jerarquía de bloques.',
      extraFundamentals: 'Mezclar tabulaciones con espacios o mover por descuido una línea hacia la derecha la incorpora dentro del ciclo, multiplicando su ejecución sin lanzar ningún error de sintaxis. Por ello conviene leer la alineación vertical de cada bloque.',
      extraExample: 'Si pones `return True` indentado dentro del bucle que revisa 4 octetos IPv4, la función saldrá en la primera vuelta validando únicamente el primer octeto e ignorando los otros tres.',
      keyCards: [
        { label: 'Bloque interno', value: '4 espacios de sangría' },
        { label: 'Fin del bloque', value: 'Volver al margen izquierdo' },
        { label: 'Bug clásico', value: 'return o print mal indentado' }
      ]
    },
    'pr-e-1': {
      visualTitle: 'Anatomía de una función con validación defensiva y return',
      svg: flowSVG([
        { tag: 'PARÁMETRO', title: 'def validar(n):', lines: ['Recibe entrada externa', 'Ej.: -1, 0, 255, 300', 'No asume dato sano'], fill: '#EFF6FF', stroke: '#2563EB' },
        { tag: 'GUARDIA', title: 'if 0 <= n <= 255:', lines: ['Comprueba rango', 'y límites válidos', 'antes de operar'], fill: '#FFFBEB', stroke: '#D97706' },
        { tag: 'RETORNO', title: 'return True / False', lines: ['Devuelve resultado', 'reutilizable al código', '(print ≠ return)'], fill: '#ECFDF5', stroke: '#16A34A' }
      ], '#16A34A', 'Entrada + Validación de frontera + Valor de retorno'),
      caption: 'Una función bien diseñada valida entradas inesperadas y devuelve un valor con return para poder probarse automáticamente.',
      extraFundamentals: 'La programación defensiva parte de una idea simple: cualquier dato proveniente de teclado, archivo o red puede venir vacío, fuera de rango o con formato erróneo. Separar la validación en funciones puras (`return True/False`) facilita escribir pruebas automatizadas.',
      extraExample: 'Al validar un octeto IPv4, probar solo `192` es insuficiente; la batería de pruebas debe incluir los límites exactos (`0` y `255` → True) y los desbordamientos inmediatos (`-1` y `256` → False).',
      keyCards: [
        { label: 'print()', value: 'Solo muestra en pantalla' },
        { label: 'return', value: 'Entrega valor reutilizable' },
        { label: '3 pruebas mínimas', value: 'Normal · Borde · Inválido' }
      ]
    },
    'pr-e-2': {
      visualTitle: 'Estrategia metódica de depuración (Caza de Bugs)',
      svg: flowSVG([
        { tag: '1. LEER ERROR', title: 'Número de línea', lines: ['Ubica la línea reportada', 'y la línea anterior', '(cierres o ":")'], fill: '#FEF2F2', stroke: '#DC2626' },
        { tag: '2. CLASIFICAR', title: 'Sintaxis vs. Lógica', lines: ['Sintaxis: no ejecuta', 'Lógica: corre pero da', 'resultado incorrecto'], fill: '#FFFBEB', stroke: '#D97706' },
        { tag: '3. TRAZAR', title: 'Inspeccionar caso', lines: ['¿Con qué entrada falla?', 'Revisa valores de', 'variables paso a paso'], fill: '#EFF6FF', stroke: '#2563EB' },
        { tag: '4. VERIFICAR', title: 'Re-probar todo', lines: ['Corrige causa raíz', 'Pasa casos antiguos', 'y casos límite nuevos'], fill: '#ECFDF5', stroke: '#16A34A' }
      ], '#DC2626', 'Ciclo profesional de depuración antes de editar código'),
      caption: 'Depurar no es probar cambios al azar: es observar qué caso falla, localizar la línea responsable y verificar la corrección.',
      extraFundamentals: 'Los errores de sintaxis (`SyntaxError`, `IndentationError`) impiden siquiera iniciar el programa y son detectados rápido por el intérprete. Los errores de lógica son más sutiles porque el programa termina sin caerse, pero entrega respuestas incorrectas en ciertos casos límite.',
      extraExample: 'En `if estado = "OK"`, el intérprete señala error de sintaxis en la línea del `if` porque `=` asigna en vez de comparar (`==`) y además falta `:` al final.',
      keyCards: [
        { label: 'Error Sintaxis', value: 'Falta ":", "=" o sangría' },
        { label: 'Error Lógica', value: 'Corre pero calcula mal' },
        { label: 'Regresión', value: 'Reprobar todos los casos' }
      ]
    },

    /* ================= CIBERSEGURIDAD ================= */
    'cb-n-1': {
      visualTitle: 'Radiografía de un mensaje de Phishing: 4 banderas rojas',
      svg: `
        <svg viewBox="0 0 640 205" class="lesson-visual-svg" role="img" aria-label="Banderas rojas de un correo de phishing ficticio">
          <rect x="2" y="2" width="636" height="201" rx="14" fill="#FAF8EE" stroke="#E2DBC0" stroke-width="1.5"/>
          <rect x="22" y="20" width="358" height="165" rx="12" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="2"/>
          <rect x="22" y="20" width="358" height="32" rx="10" fill="#FEF2F2"/>
          <text x="36" y="40" font-size="11.5" font-weight="800" fill="#991B1B">De: soporte@banc0-segur0.xyz  ⚠️</text>
          <text x="36" y="72" font-size="12" font-weight="900" fill="#1E293B">Asunto: ¡URGENTE! Cierre de cuenta en 1h</text>
          <text x="36" y="96" font-size="11" font-weight="600" fill="#475569">"Estimado cliente, detectamos un acceso.</text>
          <text x="36" y="113" font-size="11" font-weight="600" fill="#475569">Ingresa tu contraseña y PIN aquí ahora:"</text>
          <rect x="36" y="128" width="248" height="36" rx="8" fill="#FEE2E2" stroke="#EF4444" stroke-width="1.5"/>
          <text x="160" y="150" text-anchor="middle" font-size="11" font-weight="800" fill="#B91C1C">http://login-banca-verificacion.info</text>

          <rect x="396" y="20" width="222" height="165" rx="12" fill="#FFFBEB" stroke="#D97706" stroke-width="2"/>
          <text x="507" y="44" text-anchor="middle" font-size="12" font-weight="900" fill="#92400E">4 SEÑALES DE ALERTA</text>
          <text x="410" y="70" font-size="11" font-weight="700" fill="#1A2E2E">1. Dominio suplantado ("0" por "o")</text>
          <text x="410" y="96" font-size="11" font-weight="700" fill="#1A2E2E">2. Urgencia artificial ("1 hora")</text>
          <text x="410" y="122" font-size="11" font-weight="700" fill="#1A2E2E">3. Petición de clave / PIN directo</text>
          <text x="410" y="148" font-size="11" font-weight="700" fill="#1A2E2E">4. Enlace externo sospechoso</text>
          <text x="507" y="174" text-anchor="middle" font-size="10.5" font-weight="800" fill="#15803D">✓ Verifica entrando por web oficial</text>
        </svg>
      `,
      caption: 'Nunca evalúes la legitimidad por el logotipo o los colores: inspecciona el dominio real y no cedas a la prisa.',
      extraFundamentals: 'La ingeniería social busca provocar miedo, prisa o falsa recompensa para que actúes antes de pensar. El mismo patrón aparece por correo electrónico, SMS (smishing) o llamadas (vishing): una entidad legítima jamás necesita que le envíes tu contraseña por un enlace.',
      extraExample: 'Si llega un aviso ficticio de multa o bloqueo bancario, cierra el mensaje sin tocar el enlace, abre tu navegador manualmente y escribe la dirección oficial conocida (o usa tu marcador guardado) para comprobar si existe notificación real.',
      keyCards: [
        { label: 'Dominio real', value: 'Mirar texto tras la "@"' },
        { label: 'Presión de tiempo', value: 'Táctica de manipulación' },
        { label: 'Acción segura', value: 'Ir al portal oficial directo' }
      ]
    },
    'cb-n-2': {
      visualTitle: 'Efecto dominó de reutilizar contraseñas (Credential Stuffing)',
      svg: flowSVG([
        { tag: 'FORO DE JUEGOS', title: 'Filtración externa', lines: ['Atacantes roban tabla', 'correo + clave usada', 'en ese sitio menor'], fill: '#FFFBEB', stroke: '#D97706' },
        { tag: 'ATAQUE AUTO', title: 'Relleno automático', lines: ['Bots prueban ese par', 'en miles de bancos,', 'correos y redes'], fill: '#FEF2F2', stroke: '#DC2626' },
        { tag: 'IMPACTO', title: 'Efecto dominó', lines: ['Todas las cuentas con', 'la misma clave caen', 'en minutos'], fill: '#FEF2F2', stroke: '#B91C1C' },
        { tag: 'DEFENSA', title: 'Unicidad total', lines: ['1 cuenta = 1 clave única', 'Si cae el foro, el resto', 'permanece aislado'], fill: '#ECFDF5', stroke: '#16A34A' }
      ], '#DC2626', 'Por qué una sola clave compartida rompe la seguridad de todas tus cuentas'),
      caption: 'La seguridad de una contraseña repetida equivale a la seguridad del sitio web más descuidado donde la hayas usado.',
      extraFundamentals: 'El correo electrónico principal suele ser la llave maestra para restablecer contraseñas en otras plataformas. Si compartes la misma clave entre servicios secundarios y tu correo, comprometer cualquiera de ellos abre las puertas de toda tu identidad digital.',
      extraExample: 'Variar únicamente un dígito al final ("Aula2025", "Aula2026") tampoco resuelve el problema: las herramientas automatizadas aplican reglas simples que prueban esas mutaciones en fracciones de segundo.',
      keyCards: [
        { label: 'Credential stuffing', value: 'Prueba automática de fugas' },
        { label: 'Falsa solución', value: 'Cambiar solo el año final' },
        { label: 'Regla de oro', value: 'Clave única por servicio' }
      ]
    },
    'cb-i-1': {
      visualTitle: 'Comparativa moderna (NIST / OWASP): Trucos obvios vs. Frase de paso',
      svg: compareSVG(
        {
          badge: 'PATRÓN PREDECIBLE (DÉBIL)',
          title: 'P@ssw0rd26!',
          bg: '#FEF2F2',
          stroke: '#DC2626',
          bullets: [
            '11 caracteres con sustituciones típicas',
            'Palabra de diccionario + año + "!" final',
            'Los diccionarios conocen "@" = "a", "0" = "o"',
            'Difícil de escribir, rápida para atacantes'
          ]
        },
        {
          badge: 'FRASE LARGA FICTICIA (FUERTE)',
          title: 'nube-teclado-rio-farol!',
          bg: '#F0FDF4',
          stroke: '#16A34A',
          bullets: [
            '23 caracteres de longitud elevada',
            'Palabras no relacionadas entre sí',
            'Fácil de recordar sin anotarla en papel',
            'Espacio de búsqueda inmensamente mayor'
          ]
        },
        'VS'
      ),
      caption: 'Las guías NIST SP 800-63B-4 y OWASP priorizan longitud (12–16+ caracteres) y bloqueo de listas filtradas sobre reglas rígidas de símbolos.',
      extraFundamentals: 'Durante años se exigió cambiar claves cada 90 días y mezclar mayúscula-número-símbolo, lo que empujó a las personas a crear patrones predecibles ("Verano2025!"). Hoy sabemos que aumentar la longitud real con palabras independientes o cadenas generadas por gestor ofrece mucha mayor resistencia.',
      extraExample: 'Comparación didáctica: pasar de 8 a 16 caracteres aleatorios multiplica exponencialmente el espacio de búsqueda mucho más que cambiar "a" por "@" en una palabra corta.',
      keyCards: [
        { label: 'Prioridad #1', value: 'Longitud (≥ 12–16 chars)' },
        { label: 'Prioridad #2', value: 'Sin diccionario / filtradas' },
        { label: 'Frase de paso', value: '4+ palabras independientes' }
      ]
    },
    'cb-i-2': {
      visualTitle: 'Frontera ética y técnica en laboratorios de contraseñas',
      svg: flowSVG([
        { tag: 'NUNCA', title: 'Claves reales', lines: ['Jamás pruebes tu', 'clave bancaria o de', 'correo en demos'], fill: '#FEF2F2', stroke: '#DC2626' },
        { tag: 'SIEMPRE', title: 'Ejemplos ficticios', lines: ['Usa cadenas inventadas', 'exclusivamente para el', 'ejercicio de clase'], fill: '#EFF6FF', stroke: '#2563EB' },
        { tag: 'EN MEMORIA', title: 'Sin persistencia', lines: ['Se evalúa al instante', 'y se descarta al salir', 'del laboratorio'], fill: '#ECFDF5', stroke: '#16A34A' }
      ], '#2563EB', 'Cómo protege TI Quest tu privacidad en Fortaleza Digital'),
      caption: 'En herramientas educativas y medidores web, cualquier texto ingresado debe ser ficticio y descartarse tras la práctica.',
      extraFundamentals: 'Introducir una contraseña personal en sitios de Internet que prometen "medir tu seguridad" conlleva el riesgo de enviarla por red o dejarla en registros del navegador. En TI Quest el cálculo ocurre localmente solo en memoria RAM temporal y nunca se guarda en `localStorage`.',
      extraExample: 'Prueba el laboratorio con ejemplos inventados como `cometa-laguna-tren-84` para observar cómo reaccionan los indicadores de longitud, patrones y tasa de intentos sin exponer ningún secreto propio.',
      keyCards: [
        { label: 'Regla ética', value: 'Solo ejemplos ficticios' },
        { label: 'Almacenamiento', value: '0 bytes guardados de clave' },
        { label: 'Registro', value: 'Solo estado de práctica OK' }
      ]
    },
    'cb-a-1': {
      visualTitle: 'Escala de riesgo: Ataque en línea vs. Ataque fuera de línea (r)',
      svg: compareSVG(
        {
          badge: 'CONTRA SERVIDOR WEB (EN LÍNEA)',
          title: 'Tasa r baja (10² – 10³/s)',
          bg: '#EFF6FF',
          stroke: '#2563EB',
          bullets: [
            'Cada intento viaja por la red al servidor',
            'Límites de velocidad (rate limiting) y bloqueo',
            'Retrasos progresivos tras intentos fallidos',
            'Protegido por alertas de inicio de sesión'
          ]
        },
        {
          badge: 'HASH FILTRADO EN GPU (FUERA DE LÍNEA)',
          title: 'Tasa r masiva (10⁸ – 10⁹+/s)',
          bg: '#FEF2F2',
          stroke: '#DC2626',
          bullets: [
            'El atacante tiene copia local de la base',
            'Sin bloqueo de cuentas ni espera de red',
            'Clústeres de GPU prueban miles de millones/s',
            'Exige claves largas y hashes lentos (Argon2)'
          ]
        },
        'VS'
      ),
      caption: 'La velocidad r del atacante cambia en seis órdenes de magnitud entre un formulario web protegido y una base de hashes robada.',
      extraFundamentals: 'Por esta razón no tiene sentido afirmar "esta clave tarda 200 años en romperse" sin declarar dos supuestos: qué tasa de intentos por segundo (`r`) se asume y si el atacante usa fuerza bruta pura o diccionarios optimizados.',
      extraExample: 'En Fortaleza Digital desliza el control de tasa `r` de `10^2` a `10^9`: verás cómo una clave media que parecía aguantar meses en línea cae en segundos bajo un ataque fuera de línea.',
      keyCards: [
        { label: 'En línea', value: 'Limitado por el servidor' },
        { label: 'Fuera de línea', value: 'Limitado solo por GPU' },
        { label: 'Defensa lado servidor', value: 'Hashes lentos con sal' }
      ]
    },
    'cb-a-2': {
      visualTitle: 'Qué mide H = L × log₂(N) y por qué NO aplica a claves humanas',
      svg: flowSVG([
        { tag: 'MODELO TEÓRICO', title: 'H = L × log₂(N)', lines: ['L: longitud', 'N: tamaño alfabeto', 'T = 2^(H-1) / r'], fill: '#EFF6FF', stroke: '#2563EB' },
        { tag: 'SUPUESTO CLAVE', title: 'Azar uniforme', lines: ['Cada carácter elegido', 'independientemente', 'sin palabras ni orden'], fill: '#FFFBEB', stroke: '#D97706' },
        { tag: 'REALIDAD HUMANA', title: 'Palabras y años', lines: ['"Ecuador2026!" tiene', 'mucho menos azar real', 'que lo que dice H'], fill: '#FEF2F2', stroke: '#DC2626' }
      ], '#D97706', 'Alcance ilustrativo del modelo uniforme frente a ataques con diccionario'),
      caption: 'La fórmula uniforme sobreestima la resistencia si la clave contiene nombres, fechas o sustituciones humanas predecibles.',
      extraFundamentals: 'Cuando una persona crea una contraseña pensando en una ciudad, su equipo favorito y un año actual, los atacantes no prueban todas las combinaciones posibles de letras de la A a la Z: prueban primero listas de palabras, fechas y reglas comunes, reduciendo la entropía efectiva drásticamente.',
      extraExample: 'Dos cadenas de 12 caracteres pueden dar exactamente el mismo valor en `L × log2(N)`, por ejemplo `q7!mP9#vL2$x` (aleatoria real) y `Password2026` (humana), pero la segunda caerá casi al instante ante un diccionario.',
      keyCards: [
        { label: 'L y N', value: 'Longitud y alfabeto posible' },
        { label: 'Condición', value: 'Solo vale si es 100% azar' },
        { label: 'Solución real', value: 'Generador aleatorio en gestor' }
      ]
    },
    'cb-e-1': {
      visualTitle: 'Defensa en profundidad para cuentas personales',
      svg: layersSVG([
        { tag: 'CAPA 3 · RECUPERACIÓN', bg: '#FFFBEB', stroke: '#D97706', desc: 'Códigos de respaldo guardados en lugar seguro y alertas activas' },
        { tag: 'CAPA 2 · FACTOR MFA', bg: '#ECFDF5', stroke: '#16A34A', desc: 'App autenticadora (TOTP) o llave física FIDO2 (evita SMS si es posible)' },
        { tag: 'CAPA 1 · GESTOR', bg: '#EFF6FF', stroke: '#2563EB', desc: 'Clave única aleatoria de 16+ caracteres por sitio protegida por clave maestra' }
      ], 'Combinar gestor + MFA frena casi todos los robos de credenciales'),
      caption: 'Aunque una contraseña se filtre en una brecha externa, el segundo factor MFA bloquea el acceso al atacante.',
      extraFundamentals: 'El ser humano no está diseñado para memorizar 80 contraseñas largas y verdaderamente aleatorias. Un gestor de contraseñas cifra todas esas claves bajo una única frase maestra robusta (que sí memorizas), permitiéndote tener contraseñas distintas y aleatorias en cada servicio.',
      extraExample: 'Si combinas una clave única generada por gestor con una aplicación autenticadora (o llave FIDO resistente a phishing), incluso un fallo en un sitio secundario no comprometerá tus cuentas importantes.',
      keyCards: [
        { label: 'Gestor', value: 'Claves largas, únicas y al azar' },
        { label: 'MFA', value: 'Algo que sabes + que tienes' },
        { label: 'Antiphishing', value: 'Llaves FIDO verifican dominio' }
      ]
    },
    'cb-e-2': {
      visualTitle: 'Simulación formativa vs. Seguridad operativa real',
      svg: compareSVG(
        {
          badge: 'SIMULADOR EDUCATIVO',
          title: '100/100 en TI Quest',
          bg: '#EFF6FF',
          stroke: '#2563EB',
          bullets: [
            'Mide comprensión de conceptos del curso',
            'Evalúa supuestos didácticos de laboratorio',
            'No audita tus cuentas ni redes reales',
            'Es el punto de partida, no una garantía'
          ]
        },
        {
          badge: 'SEGURIDAD REAL CONTINUA',
          title: 'Defensa Integral',
          bg: '#ECFDF5',
          stroke: '#16A34A',
          bullets: [
            'Actualizaciones constantes de SO y navegador',
            'Gestor + MFA en cuentas reales críticas',
            'Respaldos verificados (Regla 3-2-1)',
            'Criterio crítico frente a enlaces y permisos'
          ]
        },
        '≠'
      ),
      caption: 'Ninguna puntuación ni herramienta aislada hace invulnerable un sistema: la ciberseguridad es un proceso continuo por capas.',
      extraFundamentals: 'Comprender los límites de un indicador evita la falsa sensación de seguridad. Puedes tener una contraseña excelente de 24 caracteres y perder acceso igualmente si descargas software pirata con troyanos o entregas un código MFA en un sitio falso de phishing.',
      extraExample: 'Obtener 100/100 en Fortaleza Digital certifica que dominas los criterios de longitud, diccionarios y tasa `r`, y te prepara para aplicar hábitos reales sostenibles en tu vida digital.',
      keyCards: [
        { label: '100/100 en clase', value: 'Comprensión verificada' },
        { label: 'Seguridad real', value: 'Hábitos + parches + MFA' },
        { label: 'Principio final', value: 'Defensa en profundidad' }
      ]
    },

    /* ================= NUEVAS 24 LECCIONES (-3) EN LOS 6 TEMAS ================= */
    'h-n-3': {
      visualTitle: 'Pioneros previos a la electricidad: Ábaco → Pascalina → Ada Lovelace',
      svg: flowSVG([
        { tag: '2400 a.C.', title: 'Ábaco Posicional', lines: ['Cuentas móviles', 'en varillas para', 'sumar y restar'], fill: '#FFFBEB', stroke: '#D97706' },
        { tag: '1642', title: 'La Pascalina', lines: ['Engranajes con', 'acarreo decimal', 'automático'], fill: '#EFF6FF', stroke: '#2563EB' },
        { tag: '1843', title: 'Ada Lovelace', lines: ['Primer algoritmo', 'documentado para', 'máquina analítica'], fill: '#ECFDF5', stroke: '#16A34A' }
      ], '#D97706', 'Raíces históricas antes del primer chip de silicio'),
      caption: 'La lógica de automatizar cuentas nació siglos antes de que existieran cables, enchufes o pantallas.',
      extraFundamentals: 'Mucho antes de ENIAC, la humanidad ideó formas físicas de descargar la memoria humana al calcular. Babbage imaginó separar memoria y procesador en su Máquina Analítica, y Ada Lovelace describió los primeros pasos lógicos programables.',
      extraExample: 'La Nota G de Ada Lovelace ya incluía bucles repetitivos sobre tarjetas perforadas para calcular números de Bernoulli sin intervención manual paso a paso.',
      keyCards: [
        { label: 'Pascal (1642)', value: 'Cálculo con engranajes' },
        { label: 'Babbage (1837)', value: 'Memoria + unidad lógica' },
        { label: 'Lovelace (1843)', value: 'Primer algoritmo' }
      ]
    },
    'h-i-3': {
      visualTitle: 'Del texto crudo al escritorio doméstico: GUI, Ratón y Disquete',
      svg: flowSVG([
        { tag: 'COMANDOS', title: 'MS-DOS / Apple II', lines: ['Líneas de texto', 'y disquetes de', '5.25" o 3.5"'], fill: '#FFFBEB', stroke: '#D97706' },
        { tag: 'INTERFAZ GUI', title: 'Ratón y Ventanas', lines: ['Xerox PARC inspiró', 'escritorios con', 'iconos clicables'], fill: '#EFF6FF', stroke: '#2563EB' },
        { tag: 'HOGAR DIGITAL', title: 'PC Multimedia', lines: ['Sonido, color,', 'impresoras y', 'uso cotidiano'], fill: '#ECFDF5', stroke: '#16A34A' }
      ], '#2563EB', 'Cómo las interfaces gráficas acercaron la informática a cualquier persona'),
      caption: 'El paso de memorizar comandos en texto a señalar iconos con el ratón transformó la computadora en herramienta familiar.',
      extraFundamentals: 'Antes de los años 80, usar una computadora exigía teclear comandos exactos sin margen de error. La combinación del ratón (Engelbart) con la interfaz gráfica de ventanas abrió la computación a escuelas, diseñadores y hogares.',
      extraExample: 'Un solo disquete de 3.5 pulgadas guardaba 1.44 MB: allí cabían cientos de páginas de texto o trabajos escolares enteros que llevabas de casa al laboratorio.',
      keyCards: [
        { label: 'Disquete 3.5"', value: '1.44 MB portátiles' },
        { label: 'Ratón + GUI', value: 'Adiós a solo texto' },
        { label: 'IBM PC 5150', value: 'Arquitectura abierta' }
      ]
    },
    'h-a-3': {
      visualTitle: 'De ARPANET a la World Wide Web y Fibra Submarina',
      svg: flowSVG([
        { tag: '1969 · RED', title: 'ARPANET', lines: ['Paquetes sin ruta', 'única fija entre', 'universidades'], fill: '#EFF6FF', stroke: '#2563EB' },
        { tag: '1989 · WEB', title: 'HTTP + HTML', lines: ['Tim Berners-Lee', 'enlaza documentos', 'por URL en CERN'], fill: '#ECFDF5', stroke: '#16A34A' },
        { tag: 'HOY · GLOBAL', title: 'Fibra Submarina', lines: ['95% del tráfico', 'viaja como luz', 'bajo el océano'], fill: '#FAF5FF', stroke: '#7C3AED' }
      ], '#7C3AED', 'Infraestructura de red (Internet) vs. servicio de hipertexto (Web)'),
      caption: 'Internet existía veinte años antes de la Web; Tim Berners-Lee regaló HTML/HTTP al mundo sin patentes.',
      extraFundamentals: 'Distinguir Internet (carretera TCP/IP) de la World Wide Web (páginas enlazadas por HTTP) aclara por qué por la misma red viajan correos, videollamadas, juegos y páginas web a la vez.',
      extraExample: 'Cuando abres un sitio alojado en otro continente, tu petición cruza cables submarinos de fibra óptica gruesos como una manguera protegida a ~200,000 km/s.',
      keyCards: [
        { label: '1989 CERN', value: 'Nace HTML, HTTP y URL' },
        { label: 'Licencia Web', value: 'Abierta y sin regalías' },
        { label: 'Tráfico mundial', value: '+95% por fibra óptica' }
      ]
    },
    'h-e-3': {
      visualTitle: 'Convergencia actual: Chips de 3 nm, Nube Elástica e IA',
      svg: layersSVG([
        { tag: 'CAPA 3 · IA & NUBE', bg: '#FAF5FF', stroke: '#7C3AED', desc: 'Modelos acelerados en GPU/TPU y servicios elásticos globales' },
        { tag: 'CAPA 2 · DATOS Y RED', bg: '#EFF6FF', stroke: '#2563EB', desc: 'Fibra óptica, Wi-Fi 6/7, TLS 1.3 y centros de datos verdes' },
        { tag: 'CAPA 1 · SILICIO 3nm', bg: '#ECFDF5', stroke: '#16A34A', desc: 'Decenas de miles de millones de transistores en tu bolsillo' }
      ], 'Cómo convergen hardware nanométrico, conectividad y software inteligente'),
      caption: 'Hoy llevas en el bolsillo millones de veces más cómputo que la misión lunar Apolo, conectado en milisegundos.',
      extraFundamentals: 'La computación moderna combina chips altamente paralelos (CPU+GPU+NPU) en dispositivos móviles con clústeres remotos en centros de datos replicados en varios continentes.',
      extraExample: 'Al traducir voz en tiempo real o diagnosticar una foto médica, parte del cálculo corre en la NPU de tu teléfono y otra parte consulta modelos alojados en la nube.',
      keyCards: [
        { label: 'Litografía actual', value: 'Escala ~3 nanómetros' },
        { label: 'Cómputo móvil', value: 'CPU + GPU + NPU en SoC' },
        { label: 'Desafío ético', value: 'Privacidad y energía' }
      ]
    },

    /* HARDWARE -3 */
    'hw-n-3': {
      visualTitle: 'La Fuente PSU: De 110V/240V AC a líneas estables para chips',
      svg: flowSVG([
        { tag: 'ENCHUFE', title: 'Corriente Alterna', lines: ['110V – 240V AC', 'con picos de red', 'eléctrica urbana'], fill: '#FFFBEB', stroke: '#D97706' },
        { tag: 'FUENTE PSU', title: 'Conversión 80+', lines: ['Rectifica y regula', 'con filtros y', 'protección OVP'], fill: '#EFF6FF', stroke: '#2563EB' },
        { tag: 'COMPONENTES', title: '+12V / +5V / +3.3V', lines: ['Corriente Continua', 'limpia para CPU,', 'GPU, SSD y fans'], fill: '#ECFDF5', stroke: '#16A34A' }
      ], '#16A34A', 'Por qué la fuente de poder protege cada dólar invertido en tu PC'),
      caption: 'Una fuente PSU de buena calidad evita picos eléctricos dañinos, apagones inesperados y exceso de calor.',
      extraFundamentals: 'La línea de +12V entrega la mayor parte de la potencia para procesador y tarjeta gráfica, mientras +5V y +3.3V alimentan discos SSD, memorias y puertos USB.',
      extraExample: 'Una certificación 80 Plus indica que al menos el 80% de la energía tomada de la pared llega útil al PC en vez de desperdiciarse en calor dentro de la fuente.',
      keyCards: [
        { label: 'Riel principal', value: '+12V (CPU y GPU)' },
        { label: 'Eficiencia', value: 'Certificación 80 Plus' },
        { label: 'Protección', value: 'OVP / OCP / SCP integrados' }
      ]
    },
    'hw-i-3': {
      visualTitle: 'CPU vs. GPU y Puertos de Alta Velocidad (PCIe / USB-C)',
      svg: compareSVG(
        {
          badge: 'PROCESAMIENTO SECUENCIAL',
          title: 'CPU (8–16 Núcleos)',
          bg: '#EFF6FF',
          stroke: '#2563EB',
          bullets: [
            'Núcleos grandes para decisiones lógicas',
            'Gestiona Sistema Operativo y apps',
            'Altísima velocidad por hilo individual',
            'Baja latencia de salto condicional'
          ]
        },
        {
          badge: 'PROCESAMIENTO PARALELO',
          title: 'GPU (Miles de Núcleos)',
          bg: '#FAF5FF',
          stroke: '#7C3AED',
          bullets: [
            'Miles de unidades aritméticas juntas',
            'Calcula millones de píxeles a la vez',
            'Memoria VRAM de altísimo ancho banda',
            'Acelera 3D, edición 4K y redes IA'
          ]
        },
        'VS'
      ),
      caption: 'CPU y GPU no compiten: se reparten el trabajo conectadas por hasta 16 carriles PCI Express.',
      extraFundamentals: 'Una tarjeta gráfica dedicada se inserta en la ranura PCIe x16 más cercana al procesador y entrega video hacia monitores mediante puertos digitales DisplayPort o HDMI.',
      extraExample: 'En un simulador 3D, la CPU calcula las reglas físicas y colisiones, mientras la GPU colorea millones de triángulos y sombras 60 o 120 veces por segundo.',
      keyCards: [
        { label: 'Bus gráfico', value: 'PCI Express x16' },
        { label: 'Video digital', value: 'HDMI 2.1 / DisplayPort' },
        { label: 'Puerto versátil', value: 'USB-C (datos + energía)' }
      ]
    },
    'hw-a-3': {
      visualTitle: 'Jerarquía de Caché L1/L2/L3, Dual Channel y Fases VRM',
      svg: layersSVG([
        { tag: 'CACHÉ L1 / L2', bg: '#ECFDF5', stroke: '#16A34A', desc: 'Dentro del silicio de CPU · Respuesta ~1 a 4 nanosegundos' },
        { tag: 'CACHÉ L3', bg: '#EFF6FF', stroke: '#2563EB', desc: 'Compartida entre núcleos · Decenas de MB de alta velocidad' },
        { tag: 'RAM DUAL CHANNEL', bg: '#FFFBEB', stroke: '#D97706', desc: 'Dos módulos idénticos duplican el ancho de banda hacia CPU' },
        { tag: 'FASES VRM', bg: '#FAF5FF', stroke: '#7C3AED', desc: 'Bajan 12V a ~1.2V ultra estables con disipación en placa' }
      ], 'Ingeniería de latencia cero y estabilidad eléctrica en placas base'),
      caption: 'Cuanto más cerca está la memoria del núcleo de cálculo, más veloz y costosa es por megabyte.',
      extraFundamentals: 'Colocar dos módulos de RAM en los zócalos recomendados (A2 y B2) habilita dos canales paralelos de comunicación, evitando que una gráfica integrada o CPU pesada pierda hasta un 25% de rendimiento.',
      extraExample: 'Las fases VRM alrededor del socket convierten 12V constantes en microvoltajes estables para que el procesador mantenga sus frecuencias Turbo sin sobrecalentarse.',
      keyCards: [
        { label: 'Dual Channel', value: '2 módulos en A2 + B2' },
        { label: 'Caché L1', value: '< 2 ns en el núcleo' },
        { label: 'VRM robusto', value: 'Menos calor y caídas' }
      ]
    },
    'hw-e-3': {
      visualTitle: 'Diagnóstico con Códigos POST, Termodinámica y Equilibrio',
      svg: flowSVG([
        { tag: '1. ARRANQUE', title: 'Chequeo POST', lines: ['LEDs CPU/DRAM/VGA', 'o códigos hex en', 'placa base'], fill: '#EFF6FF', stroke: '#2563EB' },
        { tag: '2. TÉRMICA', title: 'Flujo de Aire', lines: ['Aire frío frontal', '→ disipador CPU →', 'salida trasera'], fill: '#ECFDF5', stroke: '#16A34A' },
        { tag: '3. EQUILIBRIO', title: 'Sin Cuello Botella', lines: ['CPU, GPU, RAM y', 'PSU equilibrados', 'para la tarea real'], fill: '#FFFBEB', stroke: '#D97706' }
      ], '#059669', 'Metodología profesional de ensamblaje y diagnóstico hardware'),
      caption: 'Observar los 4 LEDs de diagnóstico POST y controlar temperaturas evita cambiar piezas sanas a ciegas.',
      extraFundamentals: 'Si una CPU alcanza su límite térmico (~95–100 °C), reduce automáticamente su reloj (thermal throttling) para no dañarse, provocando tirones repentinos en juegos o renderizado.',
      extraExample: 'Si el PC enciende ventiladores pero no da imagen y queda encendido el LED DRAM en la placa, reasentar los módulos de RAM resuelve el problema sin tocar la GPU ni la fuente.',
      keyCards: [
        { label: '4 LEDs POST', value: 'CPU · DRAM · VGA · BOOT' },
        { label: 'Throttling', value: 'Caída por calor >95 °C' },
        { label: 'Flujo óptimo', value: 'Frontal entra · atrás sale' }
      ]
    },

    /* SISTEMAS OPERATIVOS -3 */
    'so-n-3': {
      visualTitle: 'Secuencia de encendido: UEFI → Bootloader → Kernel → Escritorio',
      svg: flowSVG([
        { tag: 'PASO 1 · CHIP', title: 'Firmware UEFI', lines: ['Revisa memoria,', 'teclado y disco', 'con test POST'], fill: '#FFFBEB', stroke: '#D97706' },
        { tag: 'PASO 2 · DISCO', title: 'Bootloader', lines: ['GRUB o Windows', 'Boot Manager elige', 'qué SO cargar'], fill: '#EFF6FF', stroke: '#2563EB' },
        { tag: 'PASO 3 · RAM', title: 'Kernel y Drivers', lines: ['Toma control de', 'hardware y abre', 'tu escritorio'], fill: '#ECFDF5', stroke: '#16A34A' }
      ], '#2563EB', 'Qué ocurre en los primeros segundos tras pulsar el botón de encendido'),
      caption: 'Si falla el firmware ves pantalla negra; si falla el arranque del disco ves "No bootable device".',
      extraFundamentals: 'El firmware UEFI vive en un chip de memoria no volátil soldado en la placa base y sabe leer particiones GPT del SSD para iniciar el sistema operativo.',
      extraExample: 'En equipos con Windows y Linux instalados en paralelo (dual-boot), el gestor GRUB aparece segundos tras el logo del fabricante para elegir con qué sistema trabajar.',
      keyCards: [
        { label: 'UEFI moderno', value: 'Soporta discos >2 TB GPT' },
        { label: 'Bootloader', value: 'Puente disco → Kernel' },
        { label: 'Driver (HAL)', value: 'Traduce app ↔ dispositivo' }
      ]
    },
    'so-i-3': {
      visualTitle: 'Sistemas de Archivos y Rutas: NTFS, ext4 y APFS',
      svg: compareSVG(
        {
          badge: 'ESTILO WINDOWS (NTFS)',
          title: 'Unidades C:\\ y D:\\',
          bg: '#EFF6FF',
          stroke: '#2563EB',
          bullets: [
            'Cada partición recibe una letra (C:, D:)',
            'Rutas separadas por barra invertida \\',
            'NTFS guarda permisos ACL y diario',
            'No distingue mayúsculas en rutas'
          ]
        },
        {
          badge: 'ESTILO UNIX / LINUX (ext4)',
          title: 'Árbol único desde /',
          bg: '#ECFDF5',
          stroke: '#16A34A',
          bullets: [
            'Todo cuelga de raíz / (hasta USBs)',
            'Rutas con barra diagonal normal /',
            'Distingue /Notas de /notas',
            'Journaling evita daños tras corte de luz'
          ]
        },
        'FS'
      ),
      caption: 'Sin sistema de archivos, un SSD sería un bloque gigante de ceros y unos sin nombres ni carpetas.',
      extraFundamentals: 'El journaling (registro por diario) anota cada escritura pendiente antes de mover bloques en disco, permitiendo recuperar la estructura intacta si se va la electricidad.',
      extraExample: 'Formatear un pendrive en exFAT permite leer archivos mayores a 4 GB tanto en Windows como en macOS y Linux sin incompatibilidades de formato.',
      keyCards: [
        { label: 'Windows', value: 'NTFS · Unidades C:\\' },
        { label: 'Linux', value: 'ext4 / Btrfs · Raíz /' },
        { label: 'Pendrives cruzados', value: 'exFAT sin límite 4 GB' }
      ]
    },
    'so-a-3': {
      visualTitle: 'Memoria Virtual, Paginación y Aislamiento por Proceso (PID)',
      svg: layersSVG([
        { tag: 'PROCESO A · PID 104', bg: '#EFF6FF', stroke: '#2563EB', desc: 'Ve su propia RAM virtual aislada; no puede leer claves de App B' },
        { tag: 'MMU · PAGINACIÓN', bg: '#FFFBEB', stroke: '#D97706', desc: 'Traduce páginas de 4 KB a RAM física o Swap temporal en SSD' },
        { tag: 'KERNEL · RING 0', bg: '#ECFDF5', stroke: '#16A34A', desc: 'Protege hardware real e interrumpe procesos bloqueados sin colgar el PC' }
      ], 'Cómo la MMU mantiene seguras y estables decenas de aplicaciones a la vez'),
      caption: 'Si una pestaña del navegador se congela, el aislamiento de memoria evita que todo el sistema colapse.',
      extraFundamentals: 'Cuando la memoria RAM física se acerca al 100%, el sistema operativo mueve páginas poco usadas hacia un archivo Swap en el SSD; útil en emergencias, pero mucho más lento que la RAM real.',
      extraExample: 'En el Administrador de Tareas o `htop`, cada fila posee su identificador numérico PID único y muestra cuánta memoria privada consume realmente.',
      keyCards: [
        { label: 'Unidad página', value: 'Bloques de 4 KB' },
        { label: 'Swap / Paginación', value: 'Respaldo de emergencia en SSD' },
        { label: 'Aislamiento', value: 'Evita fugas entre apps' }
      ]
    },
    'so-e-3': {
      visualTitle: 'Terminal CLI, Permisos rwx, sudo y Variables de Entorno',
      svg: flowSVG([
        { tag: 'PERMISO rwx', title: '4 + 2 + 1 Octal', lines: ['r=Leer(4), w=Escribir(2)', 'x=Ejecutar(1)', 'chmod 750 script.sh'], fill: '#FFFBEB', stroke: '#D97706' },
        { tag: 'ELEVACIÓN', title: 'Uso de sudo', lines: ['Trabaja sin privilegio', 'y eleva solo una', 'orden puntual'], fill: '#EFF6FF', stroke: '#2563EB' },
        { tag: 'ENTORNO', title: '$PATH y Tuberías', lines: ['Conecta salida con |', 'como ps aux | grep', 'para filtrar en vivo'], fill: '#ECFDF5', stroke: '#16A34A' }
      ], '#7C3AED', 'Control administrativo preciso en terminales UNIX, Linux y PowerShell'),
      caption: 'Comprender permisos octales y tuberías multiplica tu velocidad para diagnosticar servidores y scripts.',
      extraFundamentals: 'La variable de entorno `$PATH` enumera las carpetas donde la terminal busca automáticamente programas cuando escribes un comando sin escribir su ruta completa.',
      extraExample: 'Dar `chmod +x respaldo.sh` convierte un archivo de texto en ejecutable, mientras evitar `chmod 777` protege configuraciones sensibles contra modificaciones no autorizadas.',
      keyCards: [
        { label: 'chmod 750', value: 'Dueño rwx · Grupo rx · Otros —' },
        { label: 'Tubería |', value: 'Encadena comandos CLI' },
        { label: '$PATH', value: 'Rutas de comandos del SO' }
      ]
    },

    /* REDES -3 */
    'red-n-3': {
      visualTitle: 'Medios físicos: Cable UTP RJ45, Wi-Fi y Fibra Óptica',
      svg: flowSVG([
        { tag: 'COBRE RJ45', title: 'Par Trenzado UTP', lines: ['8 hilos T568A/B', 'hasta 100 metros', 'sin pérdida notable'], fill: '#EFF6FF', stroke: '#2563EB' },
        { tag: 'INALÁMBRICO', title: 'Wi-Fi (2.4 / 5 GHz)', lines: ['Movilidad total;', '2.4 atraviesa muros,', '5/6 GHz da velocidad'], fill: '#FFFBEB', stroke: '#D97706' },
        { tag: 'LUZ PURA', title: 'Fibra Óptica', lines: ['Pulsos láser en', 'vidrio inmune a', 'ruido eléctrico'], fill: '#ECFDF5', stroke: '#16A34A' }
      ], '#0284C7', 'Elegir el medio físico correcto según distancia, movilidad y velocidad'),
      caption: 'Las tres tecnologías conviven en la misma red: fibra hasta tu edificio, cable hacia servidores y Wi-Fi hacia tu móvil.',
      extraFundamentals: 'El cable UTP trenza los pares de hilos precisamente para cancelar interferencias electromagnéticas externas de cables eléctricos cercanos.',
      extraExample: 'Conectar una PC de escritorio o consola por cable Ethernet Cat6 evita interferencias de microondas o vecinos y mantiene estable el ping en videollamadas.',
      keyCards: [
        { label: 'Límite UTP', value: 'Hasta 100 m por tramo' },
        { label: 'Wi-Fi 5/6 GHz', value: 'Más veloz, menor alcance' },
        { label: 'Fibra óptica', value: 'Cero ruido eléctrico' }
      ]
    },
    'red-i-3': {
      visualTitle: 'Resolución DNS y Puertos Lógicos (80 HTTP · 443 HTTPS · 53 DNS)',
      svg: flowSVG([
        { tag: '1. DNS (:53)', title: 'Agenda de Red', lines: ['Traduce tiquest.edu', 'a IP numérica real', 'en ~15 ms'], fill: '#FFFBEB', stroke: '#D97706' },
        { tag: '2. TCP (:443)', title: 'Saludo y Candado', lines: ['SYN → SYN-ACK → ACK', 'negocia TLS cifrado', 'en puerto 443'], fill: '#EFF6FF', stroke: '#2563EB' },
        { tag: '3. CLIENTE-SERV.', title: 'Respuesta HTTP', lines: ['200 OK entrega', 'HTML/CSS/JS a tu', 'navegador'], fill: '#ECFDF5', stroke: '#16A34A' }
      ], '#2563EB', 'Cómo llegan páginas web exactas a la aplicación correcta de tu dispositivo'),
      caption: 'Si falla el DNS puedes hacer ping a una IP numérica, pero las direcciones web por nombre no abrirán.',
      extraFundamentals: 'Mientras la dirección IP identifica a la computadora en la red, el número de puerto identifica a qué programa específico dentro de esa computadora entregar el paquete.',
      extraExample: 'El servidor web responde por el puerto 443 (HTTPS), mientras el servidor SSH administrativo escucha aparte en el puerto 22 sin mezclarse.',
      keyCards: [
        { label: 'Puerto 53', value: 'Consultas DNS' },
        { label: 'Puerto 443', value: 'Web cifrada HTTPS' },
        { label: 'Puerto 80', value: 'HTTP sin cifrar' }
      ]
    },
    'red-a-3': {
      visualTitle: 'Subredes IPv4, Máscara CIDR (/24) y Rango de Hosts Útiles',
      svg: layersSVG([
        { tag: 'DIRECCIÓN IP', bg: '#EFF6FF', stroke: '#2563EB', desc: '192.168.10.25/24 → 24 bits de red (192.168.10) + 8 bits de host (.25)' },
        { tag: 'ID DE RED Y BROAD.', bg: '#FFFBEB', stroke: '#D97706', desc: '.0 identifica toda la red y .255 difunde a todos; no van en PCs' },
        { tag: 'HOSTS ÚTILES', bg: '#ECFDF5', stroke: '#16A34A', desc: 'De .1 a .254 → 2⁸ − 2 = 254 dispositivos configurables en la LAN' }
      ], 'Anatomía práctica de una subred /24 (máscara 255.255.255.0)'),
      caption: 'La máscara separa dónde termina el nombre de la calle (red) y dónde empieza el número de casa (host).',
      extraFundamentals: 'Dos dispositivos en la misma subred comparten los bits marcados en `1` por su máscara; si uno tiene máscara errónea, enviará por error tráfico local hacia el router o no encontrará al vecino.',
      extraExample: 'Si una subred `/24` aloja 3 aulas de 60 PCs, dividirla en `/26` (62 hosts útiles cada una) reduce dominios de difusión y organiza el laboratorio.',
      keyCards: [
        { label: '/24 (255.255.255.0)', value: '254 hosts útiles' },
        { label: '/26 (255.255.255.192)', value: '62 hosts útiles' },
        { label: 'Reservadas siempre', value: 'Primera (red) y última (bcast)' }
      ]
    },
    'red-e-3': {
      visualTitle: 'IPv6 (128 bits), Traducción NAT y Calidad de Servicio (QoS)',
      svg: compareSVG(
        {
          badge: 'IPV4 + NAT DOMÉSTICO',
          title: '32 bits (~4.3B direcciones)',
          bg: '#FFFBEB',
          stroke: '#D97706',
          bullets: [
            'Se agotaron las direcciones públicas globales',
            'NAT comparte 1 IP pública entre varios PCs',
            'Usa 4 octetos decimales (ej. 192.168.1.1)',
            'Requiere port-forwarding para servicios internos'
          ]
        },
        {
          badge: 'IPV6 MODERNO',
          title: '128 bits (Inagotable)',
          bg: '#ECFDF5',
          stroke: '#16A34A',
          bullets: [
            '340 sextillones de direcciones únicas',
            'Enrutamiento limpio sin depender de NAT',
            '8 grupos hexadecimales (ej. 2001:db8::1)',
            'Autoconfiguración SLAAC e IPsec nativo'
          ]
        },
        '→'
      ),
      caption: 'NAT alargó la vida de IPv4 en hogares, mientras IPv6 prepara Internet para miles de millones de nodos conectados.',
      extraFundamentals: 'En redes congestionadas, QoS (Quality of Service) marca paquetes de voz y videollamada con mayor prioridad que descargas masivas para evitar cortes de audio.',
      extraExample: 'Tu router de casa recibe una única IPv4 pública de tu proveedor y traduce decenas de teléfonos y laptops con IP privadas `192.168.x.x` mediante NAT.',
      keyCards: [
        { label: 'IPv4 vs IPv6', value: '32 bits vs 128 bits' },
        { label: 'Función NAT', value: 'IP privada ↔ IP pública' },
        { label: 'QoS en red', value: 'Prioriza voz y tiempo real' }
      ]
    },

    /* PROGRAMACIÓN -3 */
    'pr-n-3': {
      visualTitle: 'Tipos de Datos Fundamentales en PSeInt y Python',
      svg: flowSVG([
        { tag: 'NÚMEROS', title: 'int y float', lines: ['edad = 18 (Entero)', 'nota = 9.5 (Real)', 'Aritmética: + - * /'], fill: '#EFF6FF', stroke: '#2563EB' },
        { tag: 'TEXTO', title: 'str (Cadenas)', lines: ['nombre = "Ada"', 'Entre comillas;', 'len() mide longitud'], fill: '#FFFBEB', stroke: '#D97706' },
        { tag: 'LÓGICO', title: 'bool (Verdad)', lines: ['activo = True / False', 'Nace de comparar', '==, !=, >=, <'], fill: '#ECFDF5', stroke: '#16A34A' }
      ], '#7C3AED', 'Elegir el tipo correcto evita errores como intentar sumar "10" + 5'),
      caption: 'Para la computadora no es igual el número 15 que el texto "15": uno suma aritméticamente y el otro concatena.',
      extraFundamentals: 'Al leer datos con `input()` en Python, la entrada llega siempre como cadena `str`; convertirla con `int()` o `float()` antes de calcular evita errores de tipo `TypeError`.',
      extraExample: 'En PSeInt declaras `Definir edad Como Entero`, mientras Python deduce el tipo automáticamente al asignar `edad = 18` o `precio = 4.99`.',
      keyCards: [
        { label: 'int / float', value: 'Enteros y decimales' },
        { label: 'str', value: 'Texto entre comillas' },
        { label: 'bool', value: 'Solo True o False' }
      ]
    },
    'pr-i-3': {
      visualTitle: 'Listas Indexadas vs. Diccionarios Clave-Valor',
      svg: compareSVG(
        {
          badge: 'ACCESO POR POSICIÓN [0..N]',
          title: 'Lista / Arreglo',
          bg: '#EFF6FF',
          stroke: '#2563EB',
          bullets: [
            'Orden secuencial empezando en índice [0]',
            'Ejemplo: notas = [90, 85, 100]',
            'Ideal para recorrer elementos en orden',
            'Buscar sin índice puede recorrer todo O(n)'
          ]
        },
        {
          badge: 'ACCESO POR CLAVE O(1)',
          title: 'Diccionario (Hash)',
          bg: '#FAF5FF',
          stroke: '#7C3AED',
          bullets: [
            'Asocia clave única con su valor',
            'Ejemplo: perfil = {"xp": 450, "nivel": 3}',
            'Encuentra perfil["xp"] al instante',
            'Equivalente directo de objetos JSON'
          ]
        },
        'VS'
      ),
      caption: 'Usar la estructura de datos adecuada vuelve tu código más corto, claro y cientos de veces más rápido.',
      extraFundamentals: 'Los conjuntos (`set`) almacenan elementos sin duplicados y verifican pertenencia al instante; los diccionarios (`dict`) permiten modelar fichas completas de usuarios, inventarios o configuraciones.',
      extraExample: 'Si buscas un estudiante entre 10,000 registros por su carné, un diccionario lo ubica en un paso directo en lugar de revisar fila por fila.',
      keyCards: [
        { label: 'Índice inicial', value: 'Siempre [0] en listas' },
        { label: 'Diccionario', value: 'Búsqueda directa por clave' },
        { label: 'Set (Conjunto)', value: 'Elimina duplicados auto' }
      ]
    },
    'pr-a-3': {
      visualTitle: 'Recursividad con Caso Base y Complejidad Algorítmica',
      svg: flowSVG([
        { tag: 'DIVIDIR', title: 'Caso Recursivo', lines: ['La función se llama', 'con un problema', 'más pequeño'], fill: '#EFF6FF', stroke: '#2563EB' },
        { tag: 'FRENO', title: 'Caso Base', lines: ['Condición clara de', 'parada obligatoria', 'sin más llamadas'], fill: '#FEF2F2', stroke: '#DC2626' },
        { tag: 'EFICIENCIA', title: 'Notación Big-O', lines: ['Búsqueda binaria:', '1M datos en solo', '20 pasos O(log n)'], fill: '#ECFDF5', stroke: '#16A34A' }
      ], '#2563EB', 'Pensar en eficiencia y casos límite al diseñar algoritmos reales'),
      caption: 'Toda función recursiva sin caso base claro llena la pila de llamadas (`RecursionError`) en milisegundos.',
      extraFundamentals: 'La notación Big-O mide cómo crece el tiempo de ejecución al crecer la entrada `n`: mientras un bucle anidado `O(n²)` se vuelve lento con 10,000 datos, un algoritmo `O(n log n)` o `O(log n)` responde al instante.',
      extraExample: 'Para buscar un nombre en una lista ordenada alfabéticamente de 1,000,000 elementos, la búsqueda binaria parte a la mitad en cada paso y termina en a lo sumo 20 comparaciones.',
      keyCards: [
        { label: 'Regla recursión', value: 'Siempre tener caso base' },
        { label: 'Búsqueda lineal', value: 'O(n) · paso a paso' },
        { label: 'Búsqueda binaria', value: 'O(log n) · divide mitades' }
      ]
    },
    'pr-e-3': {
      visualTitle: 'Control de Versiones con Git, Pruebas Assert y Código Limpio',
      svg: flowSVG([
        { tag: '1. RAMA GIT', title: 'git branch / commit', lines: ['Guarda historial', 'reversibles por', 'cambio verificado'], fill: '#FAF5FF', stroke: '#7C3AED' },
        { tag: '2. PRUEBAS', title: 'assert Casos Límite', lines: ['Valida entradas 0,', 'vacías, extremas y', 'normales'], fill: '#ECFDF5', stroke: '#16A34A' },
        { tag: '3. REVISIÓN', title: 'Refactor Limpio', lines: ['Nombres claros,', 'cero duplicación,', 'funciones cortas'], fill: '#EFF6FF', stroke: '#2563EB' }
      ], '#16A34A', 'Flujo profesional para no perder código ni romper funciones existentes'),
      caption: 'Git te protege si rompes algo experimentando; las pruebas automáticas te avisan al segundo si una edición rompe una regla.',
      extraFundamentals: 'Evitar nombres crípticos (`x1`, `tmp`) y dividir responsabilidades en funciones cortas permite que cualquier compañero —o tú mismo dentro de seis meses— entienda el código sin esfuerzo.',
      extraExample: 'Antes de fusionar una mejora, ejecutar `assert puerto_valido(0) == False` y `assert puerto_valido(443) == True` garantiza que la validación no fallará en producción.',
      keyCards: [
        { label: 'git commit', value: 'Foto segura de cambios' },
        { label: 'assert', value: 'Prueba automática rápida' },
        { label: 'Código limpio', value: 'Legible antes que críptico' }
      ]
    },

    /* CIBERSEGURIDAD -3 */
    'cb-n-3': {
      visualTitle: 'Candado HTTPS, Dominio Real y Actualizaciones al Día',
      svg: layersSVG([
        { tag: 'VERIFICAR DOMINIO', bg: '#FEF2F2', stroke: '#DC2626', desc: 'El candado cifra el túnel, pero debes leer el dominio real (ej. .gob vs .xyz)' },
        { tag: 'CIFRADO HTTPS', bg: '#EFF6FF', stroke: '#2563EB', desc: 'Impide que redes Wi-Fi públicas lean tus mensajes o sesiones abiertas' },
        { tag: 'PARCHES AL DÍA', bg: '#ECFDF5', stroke: '#16A34A', desc: 'Actualizar navegador y sistema cierra agujeros explotados automáticamente' }
      ], 'Tres hábitos esenciales de higiene digital diaria'),
      caption: 'Un sitio fraudulento puede tener candado HTTPS válido: el candado solo cifra la tubería, no certifica honestidad.',
      extraFundamentals: 'Muchas personas creen que ver el icono de candado garantiza que una tienda o banco es auténtico. En realidad, cualquiera puede sacar un certificado gratuito para un dominio engañoso si el usuario no lee la dirección completa.',
      extraExample: 'Si un enlace dice `soporte-banco-seguro.com` con candado verde, los datos viajan cifrados... ¡directamente al servidor del estafador! Verifica siempre el dominio raíz oficial.',
      keyCards: [
        { label: 'Candado HTTPS', value: 'Cifra el transporte' },
        { label: 'Dominio real', value: 'Siempre va antes de la 1ª /' },
        { label: 'Parches', value: 'Cierra fallos conocidos' }
      ]
    },
    'cb-i-3': {
      visualTitle: 'Cómo protegen tus claves los servidores: Hash SHA-256 + Sal',
      svg: flowSVG([
        { tag: 'TU CLAVE', title: 'Entrada Secreta', lines: ['Nunca debe quedar', 'guardada en texto', 'legible en BD'], fill: '#FFFBEB', stroke: '#D97706' },
        { tag: '+ SALT ÚNICO', title: 'Aleatoriedad Extra', lines: ['Cada cuenta suma', 'una cadena al azar', 'propia irrepetible'], fill: '#EFF6FF', stroke: '#2563EB' },
        { tag: 'HASH LENTO', title: 'Argon2 / bcrypt', lines: ['Huella fija de', '1 sola dirección', 'irreversible'], fill: '#ECFDF5', stroke: '#16A34A' }
      ], '#2563EB', 'Por qué dos personas con la misma clave generan hashes distintos en servidores bien hechos'),
      caption: 'Si una plataforma te envía tu contraseña olvidada por correo tal como la creaste, NO la está protegiendo con hash.',
      extraFundamentals: 'Un hash criptográfico es un camino matemático de sentido único: comprobar una clave al iniciar sesión calcula el hash de nuevo y compara huellas, sin poder revertirlo jamás al texto original.',
      extraExample: 'Añadir sal única por usuario evita que tablas precalculadas (rainbow tables) descifren millones de cuentas comunes de un solo golpe.',
      keyCards: [
        { label: 'Hash', value: 'Irreversible (1 sentido)' },
        { label: 'Salt por cuenta', value: 'Anula tablas precalculadas' },
        { label: 'Algoritmo actual', value: 'Argon2id o bcrypt' }
      ]
    },
    'cb-a-3': {
      visualTitle: 'Firewall Perimetral, Túnel VPN y Segmentación de Red',
      svg: compareSVG(
        {
          badge: 'CONTROL DE PUERTOS',
          title: 'Firewall (Cortafuegos)',
          bg: '#EFF6FF',
          stroke: '#2563EB',
          bullets: [
            'Filtra paquetes según IP, puerto y estado',
            'Cierra servicios internos innecesarios',
            'Separa red de invitados de equipos clave',
            'Bloquea escaneos automáticos externos'
          ]
        },
        {
          badge: 'TÚNEL EN REDES PÚBLICAS',
          title: 'VPN Cifrada',
          bg: '#ECFDF5',
          stroke: '#16A34A',
          bullets: [
            'Cifra todo tráfico en Wi-Fi de aeropuertos',
            'Impide husmeo local en la misma red',
            'Oculta tu actividad frente al operador Wi-Fi',
            'Complementa —no sustituye— a HTTPS y MFA'
          ]
        },
        '+'
      ),
      caption: 'El firewall decide qué puertas permanecen abiertas; la VPN envuelve tu conexión en un túnel privado en redes ajenas.',
      extraFundamentals: 'En redes hogareñas y escolares, crear una red Wi-Fi separada para visitantes o dispositivos IoT (segmentación) evita que un foco inteligente comprometido alcance tu computadora personal.',
      extraExample: 'Al conectar desde una cafetería al portal interno de la universidad, el túnel VPN cifra toda tu sesión como si estuvieras cableado en el campus.',
      keyCards: [
        { label: 'Firewall', value: 'Filtra puertas y puertos' },
        { label: 'VPN', value: 'Túnel cifrado en Wi-Fi ajeno' },
        { label: 'Segmentación', value: 'Aísla invitados e IoT' }
      ]
    },
    'cb-e-3': {
      visualTitle: 'Estrategia Anti-Ransomware: Regla 3-2-1 y Passkeys FIDO2',
      svg: flowSVG([
        { tag: '3 COPIAS', title: 'Original + 2 Backups', lines: ['No dependas de', 'un único disco', 'o nube aislada'], fill: '#EFF6FF', stroke: '#2563EB' },
        { tag: '2 SOPORTES', title: 'Medios Distintos', lines: ['Ej. SSD interno +', 'disco USB externo', 'o servidor NAS'], fill: '#FFFBEB', stroke: '#D97706' },
        { tag: '1 OFFLINE', title: 'Desconectada (3-2-1)', lines: ['Fuera de línea o', 'inmutable ante', 'cifrado ransomware'], fill: '#ECFDF5', stroke: '#16A34A' }
      ], '#16A34A', 'La copia desconectada garantiza recuperar todo aunque un ataque cifre tu equipo'),
      caption: 'Incluso si pierdes o se cifra tu laptop, una copia desconectada y probada restaura tus proyectos intactos.',
      extraFundamentals: 'Las llaves Passkeys (FIDO2/WebAuthn) firman cada inicio de sesión vinculándolo criptográficamente al dominio legítimo exacto, volviéndose inmunes a sitios clonados de phishing.',
      extraExample: 'Si el ransomware infecta tu PC y borra carpetas sincronizadas en la nube por reflejo automático, solo el disco USB desconectado en tu mochila conserva intactos tus archivos.',
      keyCards: [
        { label: 'Regla 3-2-1', value: '3 copias · 2 medios · 1 offline' },
        { label: 'Passkeys FIDO2', value: 'Resisten phishing por dominio' },
        { label: 'Prueba de restore', value: 'Backup no probado no cuenta' }
      ]
    }
  };

  const LESSON_MEDIA_META = {
    // HISTORIA (12 lecciones variadas con fotos propias y analogía distinta en c/u)
    'h-n-1': {
      image: 'assets/museum/hist-eniac.jpg',
      imageAlt: 'ENIAC de 1945 con bastidores de tubos de vacío',
      imageCaption: 'ENIAC (1945): 18,000 válvulas reemplazaron engranajes lentos por impulsos eléctricos.',
      beginnerAnalogy: 'Imagina pasar de contar moviendo ruedas pesadas de relojería a encender y apagar interruptores de luz miles de veces por segundo.',
      animTitle: 'Salto de válvulas al microchip actual'
    },
    'h-n-2': {
      image: 'assets/theory/historia.jpg',
      imageAlt: 'Línea temporal de válvulas, PC, microchip y smartphone',
      imageCaption: 'Hardware (soporte físico), software almacenado (Von Neumann) y redes formando el computador completo.',
      beginnerAnalogy: 'Tu cerebro y tus manos son el hardware; la receta escrita que lees es el software; y hablar por teléfono con un amigo es la red.',
      animTitle: 'Von Neumann: instrucciones en memoria'
    },
    'h-n-3': {
      image: 'assets/museum/hist-abacus.jpg',
      imageAlt: 'Ábaco tradicional de cuentas para cálculo posicional',
      imageCaption: 'Del ábaco y la Pascalina (1642) hasta el primer algoritmo escrito por Ada Lovelace (1843).',
      beginnerAnalogy: 'Antes de que existiera la electricidad ya inventábamos herramientas con cuentas y engranajes para no equivocarnos al hacer sumas largas de memoria.',
      animTitle: 'Pioneros antes de la era eléctrica'
    },
    'h-i-1': {
      image: 'assets/museum/hw-cpu.jpg',
      imageAlt: 'Microprocesador de silicio moderno con contactos dorados',
      imageCaption: 'El transistor de silicio (1947) permitió integrar miles de millones de interruptores en una uña.',
      beginnerAnalogy: 'Si la ENIAC hubiera tenido tantos tubos como transistores lleva tu teléfono hoy, necesitaría una ciudad entera llena de plantas de energía solo para encender.',
      animTitle: 'Miniaturización del transistor al chip'
    },
    'h-i-2': {
      image: 'assets/museum/hist-apple2.jpg',
      imageAlt: 'Computadora personal histórica Apple II con pantalla y teclado',
      imageCaption: 'Décadas de 1970 y 1980: la computadora llega a escritorios escolares y hogares.',
      beginnerAnalogy: 'Las computadoras dejaron de ser cajas secretas en sótanos universitarios para convertirse en cuadernos electrónicos personales sobre tu escritorio.',
      animTitle: 'Nacimiento de la computadora personal'
    },
    'h-i-3': {
      image: 'assets/museum/hist-mouse.jpg',
      imageAlt: 'Prototipo del primer ratón de madera diseñado por Douglas Engelbart',
      imageCaption: 'Del ratón de madera (1964) y el disquete portátil a las ventanas gráficas cotidianas.',
      beginnerAnalogy: 'Pasar de escribir comandos secretos en pantalla negra a mover una flechita con la mano hizo que cualquiera pudiera usar una computadora en minutos.',
      animTitle: 'Interfaz gráfica, ratón y almacenamiento portátil'
    },
    'h-a-1': {
      image: 'assets/museum/net-modem.jpg',
      imageAlt: 'Módem clásico de telecomunicaciones para envío de datos por línea',
      imageCaption: 'ARPANET demostró que dividir mensajes en paquetes evita depender de un único cable central.',
      beginnerAnalogy: 'En vez de mandar una enciclopedia entera en un solo camión gigante que si se pincha se pierde todo, la envías en 100 sobres numerados por distintas carreteras.',
      animTitle: 'Conmutación de paquetes sin ruta fija'
    },
    'h-a-2': {
      image: 'assets/museum/net-switch.jpg',
      imageAlt: 'Switch y cableado estructurado interconectando redes mediante TCP/IP',
      imageCaption: 'TCP/IP permitió que redes distintas dialogaran usando direcciones y nombres legibles DNS.',
      beginnerAnalogy: 'TCP/IP fue el idioma universal común que permitió que computadoras de distintas marcas y países se entendieran como usando un mismo formato de sobres postales.',
      animTitle: 'Protocolos universales TCP/IP y DNS'
    },
    'h-a-3': {
      image: 'assets/museum/net-fiber.jpg',
      imageAlt: 'Haces de luz viajando a través de hilos de fibra óptica',
      imageCaption: 'La World Wide Web (1989) sobre cables submarinos de fibra óptica unió el conocimiento mundial.',
      beginnerAnalogy: 'Internet son las autopistas y cables bajo el océano; la World Wide Web son las tiendas, bibliotecas y páginas que visitamos viajando por esas carreteras.',
      animTitle: 'De ARPANET a la World Wide Web global'
    },
    'h-e-1': {
      image: 'assets/museum/net-datacenter.jpg',
      imageAlt: 'Centro de datos moderno con bastidores de servidores conectados',
      imageCaption: 'Cada clic moderno integra arquitectura de hardware, sistemas operativos, código y red en milisegundos.',
      beginnerAnalogy: 'Abrir una app en tu celular orquesta al instante a decenas de computadoras trabajando juntas en centros de datos a miles de kilómetros.',
      animTitle: 'Convergencia de hardware, SO, código y red'
    },
    'h-e-2': {
      image: 'assets/museum/sec-nsoc.jpg',
      imageAlt: 'Centro de monitoreo y arquitectura segura de servicios en red',
      imageCaption: 'Analizar un servicio digital completo exige pensar simultáneamente en capas, latencia y seguridad.',
      beginnerAnalogy: 'Como construir un puente moderno: no basta saber pintar; importa el acero, el peso que soporta, los carriles de tráfico y las barandas de seguridad.',
      animTitle: 'Diseño crítico en sistemas distribuidos'
    },
    'h-e-3': {
      image: 'assets/museum/hw-gpu-nic.jpg',
      imageAlt: 'Tarjeta aceleradora GPU y adaptador de red de alta velocidad',
      imageCaption: 'Chips de escala nanométrica (3 nm), nube elástica e inteligencia artificial acelerada en GPU.',
      beginnerAnalogy: 'Hoy los teléfonos tienen cerebros dedicados solo para gráficos e IA, conectados a supercomputadoras compartidas en la nube cuando hace falta fuerza extra.',
      animTitle: 'Silicio nanométrico, Nube e IA'
    },

    // HARDWARE (12 lecciones)
    'hw-n-1': {
      image: 'assets/museum/hw-cpu.jpg',
      imageAlt: 'Procesador de computadora con contactos y núcleo central',
      imageCaption: 'La CPU realiza miles de millones de operaciones por segundo buscando e interpretando instrucciones.',
      beginnerAnalogy: 'La CPU es el chef principal de la cocina: lee cada paso de la receta y ejecuta cálculos sin descansar a velocidad eléctrica.',
      animTitle: 'CPU ejecutando ciclos en gigahercios'
    },
    'hw-n-2': {
      image: 'assets/museum/hw-ram.jpg',
      imageAlt: 'Módulos de memoria RAM DDR junto a almacenamiento SSD',
      imageCaption: 'La RAM sostiene lo abierto en este momento (volátil); el SSD guarda tus archivos sin energía.',
      beginnerAnalogy: 'La RAM es la mesa de trabajo donde pones el cuaderno abierto ahora mismo; el SSD es el armario con llave donde guardas todo al apagar la luz.',
      animTitle: 'Mesa de trabajo (RAM) vs. alacena (SSD)'
    },
    'hw-n-3': {
      image: 'assets/museum/hw-psu.jpg',
      imageAlt: 'Fuente de alimentación PSU con cables y protecciones de voltaje',
      imageCaption: 'La fuente PSU convierte la corriente del enchufe en líneas limpias +12V, +5V y +3.3V.',
      beginnerAnalogy: 'Es como el filtro y regulador de presión de agua de una casa: recibe energía fuerte y desordenada de la calle y la entrega suave para no quemar los chips.',
      animTitle: 'Energía regulada PSU 80+ y enfriamiento'
    },
    'hw-i-1': {
      image: 'assets/museum/hw-motherboard.jpg',
      imageAlt: 'Placa base ATX mostrando socket del procesador, ranuras RAM y PCIe',
      imageCaption: 'La placa base conecta físicamente socket, ranuras DIMM de memoria, M.2 y alimentación ATX.',
      beginnerAnalogy: 'La placa base es como la calle principal de una ciudad con tomas eléctricas y carriles exactos donde cada edificio (pieza) debe encajar en su terreno compatible.',
      animTitle: 'Autopistas y ranuras de la placa base'
    },
    'hw-i-2': {
      image: 'assets/museum/hw-storage.jpg',
      imageAlt: 'Comparación física entre unidad SSD M.2 NVMe y disco mecánico HDD',
      imageCaption: 'Un SSD NVMe no tiene agujas móviles y responde decenas de veces más rápido que un HDD giratorio.',
      beginnerAnalogy: 'Un disco mecánico HDD busca datos moviendo una aguja sobre discos que giran como un tocadiscos; un SSD enciende recuerdos directo en chips como un rayo.',
      animTitle: 'SSD sólido vs. disco magnético giratorio'
    },
    'hw-i-3': {
      image: 'assets/museum/hw-gpu-nic.jpg',
      imageAlt: 'Tarjeta gráfica dedicada GPU PCIe con ventiladores',
      imageCaption: 'La tarjeta gráfica (GPU) reúne miles de micro-núcleos paralelos para 3D, video e IA.',
      beginnerAnalogy: 'Si la CPU es un premio Nobel resolviendo acertijos complejos uno por uno, la GPU son cinco mil pintores coloreando juntos toda la pantalla en una milésima de segundo.',
      animTitle: 'CPU secuencial vs. GPU paralela'
    },
    'hw-a-1': {
      image: 'assets/theory/hardware.jpg',
      imageAlt: 'Interior de PC armado evaluando flujo entre CPU, RAM, GPU y SSD',
      imageCaption: 'Un cuello de botella ocurre cuando una pieza frena a las demás (ej. poca RAM o HDD lento).',
      beginnerAnalogy: 'De nada sirve poner un motor de avión en un auto si las llantas son de bicicleta o la carretera tiene un solo carril estrecho.',
      animTitle: 'Detectando cuellos de botella en el sistema'
    },
    'hw-a-2': {
      image: 'assets/museum/hw-nvme.jpg',
      imageAlt: 'Módulo de almacenamiento M.2 NVMe mostrando chips NAND Flash',
      imageCaption: 'Ancho de banda en buses PCIe y selección de piezas con criterio técnico.',
      beginnerAnalogy: 'Cuando amplías una computadora vieja, cambiar un disco lento por SSD y subir la RAM es como despejar un pasillo atascado de golpe.',
      animTitle: 'Carriles PCIe y ampliación inteligente'
    },
    'hw-a-3': {
      image: 'assets/museum/hw-ram.jpg',
      imageAlt: 'Dos módulos de RAM instalados en configuración Dual Channel',
      imageCaption: 'Caché L1/L2/L3 dentro de la CPU, Dual Channel en RAM y fases VRM reguladoras.',
      beginnerAnalogy: 'Usar dos módulos de RAM en Dual Channel es abrir dos cajas de cobro en paralelo en el supermercado: la fila hacia la CPU avanza el doble de rápido.',
      animTitle: 'Caché L1/L2/L3, Dual Channel y VRM'
    },
    'hw-e-1': {
      image: 'assets/museum/hw-motherboard.jpg',
      imageAlt: 'Zona de diagnóstico POST y conectores de alimentación en motherboard',
      imageCaption: 'Códigos LED POST (CPU, DRAM, VGA, BOOT) para aislar fallos reales sin adivinar.',
      beginnerAnalogy: 'Los LEDs de la placa base son como los testigos luminosos del tablero de un carro: te dicen exactamente qué sistema revisar antes de desarmar todo.',
      animTitle: 'Diagnóstico sistemático con POST'
    },
    'hw-e-2': {
      image: 'assets/museum/hw-psu.jpg',
      imageAlt: 'Cables de potencia y ventilación optimizada dentro del chasis',
      imageCaption: 'Balance energético, voltajes limpios y mantenimiento preventivo térmico.',
      beginnerAnalogy: 'Igual que limpias los filtros de aire o revisas el aceite antes de un viaje largo, cambiar pasta térmica y limpiar polvo evita apagones por calor.',
      animTitle: 'Termodinámica y balance energético'
    },
    'hw-e-3': {
      image: 'assets/theory/hardware.jpg',
      imageAlt: 'PC equilibrada con refrigeración correcta y sin cuellos de botella',
      imageCaption: 'Integración experta: equilibrio CPU/GPU/RAM, flujo de aire y verificación térmica.',
      beginnerAnalogy: 'Una buena máquina no es la que gasta más en una sola pieza cara, sino la que armoniza energía, enfriamiento y velocidad sin puntos débiles.',
      animTitle: 'Arquitectura completa libre de throttling'
    },

    // SISTEMAS OPERATIVOS (12 lecciones)
    'so-n-1': {
      image: 'assets/theory/os.jpg',
      imageAlt: 'Escritorio moderno con navegador, gestor de carpetas y terminal',
      imageCaption: 'El Sistema Operativo traduce tus clics y ventanas para que la computadora responda sin programar cables.',
      beginnerAnalogy: 'El sistema operativo es el director de orquesta y traductor del equipo: sin él, los programas no sabrían hablar ni con la pantalla ni con el teclado.',
      animTitle: 'El Kernel coordinando aplicaciones'
    },
    'so-n-2': {
      image: 'assets/museum/os-ubuntu.png',
      imageAlt: 'Escritorio de Ubuntu Linux junto a entornos populares',
      imageCaption: 'Windows, macOS, GNU/Linux, Android e iOS comparten principios, cambiando licencia y público.',
      beginnerAnalogy: 'Todos los automóviles tienen volante, freno y acelerador aunque cambie la marca; igual todos los sistemas operativos gestionan apps, archivos y redes con estilos propios.',
      animTitle: 'Familia de sistemas: Windows, macOS y Linux'
    },
    'so-n-3': {
      image: 'assets/museum/os-win11.png',
      imageAlt: 'Escritorio iniciado tras el arranque UEFI y carga de controladores',
      imageCaption: 'Del botón físico de encendido (UEFI POST → Bootloader → Kernel) hasta tu escritorio listo.',
      beginnerAnalogy: 'Al encender tu PC ocurre una cadena de relevos en segundos: el chip UEFI despierta las piezas, busca el disco, despierta al Kernel y pinta las ventanas.',
      animTitle: 'Ruta de arranque UEFI hasta escritorio'
    },
    'so-i-1': {
      image: 'assets/museum/os-mint.png',
      imageAlt: 'Entorno de escritorio Linux Mint administrando archivos y apps',
      imageCaption: 'Cada aplicación abierta crea procesos (PID) que compiten ordenadamente por turnos de CPU.',
      beginnerAnalogy: 'Parece que escuchas música y navegas al mismo instante porque el planificador del Kernel cambia de turno miles de veces por segundo con orden impecable.',
      animTitle: 'Multitarea y turnos en milisegundos'
    },
    'so-i-2': {
      image: 'assets/museum/os-win10.png',
      imageAlt: 'Control de cuentas de usuario y separación entre usuario estándar y administrador',
      imageCaption: 'Separar cuenta estándar de administrador o root frena modificaciones accidentales o maliciosas.',
      beginnerAnalogy: 'No manejas un camión cisterna solo para ir a comprar pan: usar una cuenta diaria sin poderes totales evita que un error o archivo malo borre todo el sistema.',
      animTitle: 'Cuentas estándar vs. privilegios admin'
    },
    'so-i-3': {
      image: 'assets/museum/os-macos.png',
      imageAlt: 'Sistema de archivos jerárquico y carpetas en escritorio UNIX/macOS',
      imageCaption: 'Sistemas de archivos (NTFS, ext4, APFS): cómo se guardan carpetas, permisos y diarios seguros.',
      beginnerAnalogy: 'El sistema de archivos es el bibliotecario del disco: etiqueta cada estante, recuerda dónde empieza cada archivo y anota en libreta para no perder nada si se va la luz.',
      animTitle: 'Árbol de archivos NTFS vs. ext4'
    },
    'so-a-1': {
      image: 'assets/museum/desk-arch.png',
      imageAlt: 'Terminal Linux en Arch Linux mostrando monitor de procesos y sistema',
      imageCaption: 'Las distribuciones GNU/Linux combinan un mismo núcleo con gestores de paquetes y escritorios distintos.',
      beginnerAnalogy: 'Piensa en el núcleo Linux como el chasis del motor: encima puedes armar un auto familiar cómodo (Mint/Ubuntu), un todoterreno de seguridad (Kali) o uno deportivo a tu medida (Arch).',
      animTitle: 'Distribuciones GNU/Linux y entornos'
    },
    'so-a-2': {
      image: 'assets/museum/desk-redhat.png',
      imageAlt: 'Sistema operativo empresarial administrando servicios e instaladores',
      imageCaption: 'Elegir familia (Debian APT, Fedora/RHEL DNF o Arch Pacman) según estabilidad, ciclos y soporte.',
      beginnerAnalogy: 'Si administras servidores hospitalarios prefieres actualizaciones súper probadas que no sorprendan; en un portátil personal moderno puedes buscar paquetes más recientes.',
      animTitle: 'Criterios de soporte y ciclo de paquetes'
    },
    'so-a-3': {
      image: 'assets/museum/os-android.png',
      imageAlt: 'Aislamiento por aplicación y memoria protegida en sistemas modernos',
      imageCaption: 'Memoria virtual, paginación de 4 KB y aislamiento MMU entre procesos.',
      beginnerAnalogy: 'Cada programa vive dentro de una burbuja de dirección virtual privada: cree tener toda la memoria para sí, sin poder espiar ni dañar la burbuja vecina.',
      animTitle: 'Búnker de memoria virtual y MMU'
    },
    'so-e-1': {
      image: 'assets/museum/desk-parrot.png',
      imageAlt: 'Sistema operativo de auditoría y análisis con consola técnica',
      imageCaption: 'Monitoreo real de CPU, RAM, discos y puertos desde herramientas del sistema.',
      beginnerAnalogy: 'Igual que un médico revisa pulso, presión y temperatura antes de recetar, en sistemas miras uso de CPU, RAM y disco antes de reiniciar o culpar al hardware.',
      animTitle: 'Diagnóstico en vivo de recursos del SO'
    },
    'so-e-2': {
      image: 'assets/museum/desk-templeos.png',
      imageAlt: 'Arquitectura singular sin protección de anillos frente a diseños modernos',
      imageCaption: 'Comparación crítica entre arquitecturas experimentales y protección moderna por anillos.',
      beginnerAnalogy: 'Ver un sistema sin anillos de aislamiento demuestra por qué los sistemas actuales protegen el núcleo (Ring 0) lejos de las apps cotidianas.',
      animTitle: 'Privilegios Ring 0 vs. espacio de usuario'
    },
    'so-e-3': {
      image: 'assets/museum/code-unix.png',
      imageAlt: 'Terminal clásica UNIX y comandos encadenados en consola',
      imageCaption: 'Permisos octales `rwx`, elevación `sudo`, tuberías `|` y variables `$PATH`.',
      beginnerAnalogy: 'Con la terminal conectas herramientas pequeñas como piezas de Lego usando tuberías (`|`), automatizando en segundos tareas que tomarían cientos de clics.',
      animTitle: 'Terminal CLI, permisos rwx y sudo'
    },

    // REDES E INTERNET (12 lecciones)
    'red-n-1': {
      image: 'assets/theory/redes.jpg',
      imageAlt: 'Router Wi-Fi, switch y cables conectando laptop y PC en red local',
      imageCaption: 'LAN une tu habitación o laboratorio (Switch); WAN enlaza redes hacia todo Internet (Router).',
      beginnerAnalogy: 'Tu Switch es el timbre interno de un edificio para hablar entre departamentos; el Router es la puerta de salida hacia las avenidas de la ciudad (Internet).',
      animTitle: 'Switch en LAN vs. Router hacia Internet'
    },
    'red-n-2': {
      image: 'assets/museum/net-modem.jpg',
      imageAlt: 'Equipo de enlace de red mostrando indicadores de puerta de enlace e IP',
      imageCaption: 'Dirección IP como identificador numérico en red y Gateway como salida hacia afuera.',
      beginnerAnalogy: 'Si no sabes la IP de tu puerta de enlace (Gateway), tus datos saben caminar por la sala de tu casa, pero no encuentran la puerta principal para salir a la calle.',
      animTitle: 'Dirección IP, máscara y Gateway'
    },
    'red-n-3': {
      image: 'assets/museum/net-rj45.jpg',
      imageAlt: 'Conector Ethernet RJ45 y cable de red trenzado de colores',
      imageCaption: 'Cables UTP RJ45 (normas T568A/B), ondas Wi-Fi y fibra óptica trabajando juntos.',
      beginnerAnalogy: 'Elegir cable, Wi-Fi o fibra es como elegir tren, moto o avión: el cable da estabilidad firme en casa, el Wi-Fi da libertad sin hilos y la fibra cruza océanos a velocidad luz.',
      animTitle: 'Cobre RJ45, Wi-Fi y Fibra Óptica'
    },
    'red-i-1': {
      image: 'assets/museum/net-switch.jpg',
      imageAlt: 'Switch de red administrado conectando puertos Ethernet por tabla MAC',
      imageCaption: 'Conmutación por tabla MAC en LAN frente a enrutamiento IP entre subredes distintas.',
      beginnerAnalogy: 'Un Switch recuerda en qué enchufe físico vive cada vecino (dirección MAC); el Router mira el código postal (IP) para enviarlo hacia otro barrio.',
      animTitle: 'Tabla MAC en Switch vs. Tabla IP en Router'
    },
    'red-i-2': {
      image: 'assets/museum/net-rj45.jpg',
      imageAlt: 'Orden de los 8 pines de colores ANSI/TIA-568 en conector RJ45',
      imageCaption: 'Normas T568A y T568B: si ambas puntas usan el mismo estándar, el enlace funciona recto.',
      beginnerAnalogy: 'Ponchar un cable RJ45 es como numerar del 1 al 8 los carriles de un puente: si el carril 1 y 2 intercambian lados sin querer, los autos chocan y la red falla.',
      animTitle: 'Estándares de colores T568A / T568B'
    },
    'red-i-3': {
      image: 'assets/museum/net-datacenter.jpg',
      imageAlt: 'Servidores web respondiendo peticiones DNS y HTTPS en centro de datos',
      imageCaption: 'DNS (puerto 53) traduce nombres a IPs; HTTP (:80) y HTTPS (:443) entregan páginas web.',
      beginnerAnalogy: 'El DNS es la agenda de contactos de tu celular: marcas "Mamá" (el nombre del sitio) y la agenda busca el número exacto (la IP) para iniciar la llamada.',
      animTitle: 'DNS, puertos lógicos y Cliente-Servidor'
    },
    'red-a-1': {
      image: 'assets/museum/net-switch.jpg',
      imageAlt: 'Consola de configuración de interfaces en router y switch',
      imageCaption: 'Enrutadores Cisco/IOS inician interfaces apagadas (`administratively down`) hasta `no shutdown`.',
      beginnerAnalogy: 'Un puerto de router profesional viene apagado con llave de seguridad por defecto: aunque enchufes bien el cable, necesitas darle "no shutdown" para encenderlo.',
      animTitle: 'Activando interfaces en simulador CLI'
    },
    'red-a-2': {
      image: 'assets/theory/redes.jpg',
      imageAlt: 'Prueba de conectividad paso a paso desde PC hacia switch y router',
      imageCaption: 'Diagnóstico ordenado: capa física (cable) → IP/máscara → Gateway → ruta remota.',
      beginnerAnalogy: 'Cuando falla Internet, revisar primero el cable, luego tu router de casa y al último el sitio lejano te dice en 30 segundos dónde está el corte.',
      animTitle: 'Diagnóstico por capas sin adivinar'
    },
    'red-a-3': {
      image: 'assets/museum/net-fiber.jpg',
      imageAlt: 'Enlace troncal de red segmentado por subredes IPv4 y máscaras CIDR',
      imageCaption: 'Cómo divide una máscara CIDR (/24, /26) la porción de red y los hosts configurables.',
      beginnerAnalogy: 'La máscara de subred es como el tamaño de un código postal: decide qué casas pertenecen al mismo vecindario directo y cuáles requieren pasar por el router.',
      animTitle: 'Subredes CIDR y cálculo de hosts'
    },
    'red-e-1': {
      image: 'assets/museum/net-datacenter.jpg',
      imageAlt: 'Topología de múltiples subredes interconectadas mediante routers',
      imageCaption: 'Validar extremo a extremo cuando dos redes distintas se cruzan por un router central.',
      beginnerAnalogy: 'Para que dos salones hablen por un pasillo común, cada salón necesita su propia numeración única y ambos deben conocer la puerta del pasillo.',
      animTitle: 'Enrutamiento entre subredes distintas'
    },
    'red-e-2': {
      image: 'assets/museum/net-switch.jpg',
      imageAlt: 'Verificación técnica con ipconfig, ping y show ip interface brief',
      imageCaption: 'Leer estados `UP/UP` frente a errores sutiles de máscara o puerta de enlace.',
      beginnerAnalogy: 'Que la luz verde del cable prenda (enlace físico UP) no significa que puedas navegar si la IP escrita pertenece a otra calle distinta.',
      animTitle: 'Verificación CLI y tablas de interfaz'
    },
    'red-e-3': {
      image: 'assets/museum/net-fiber.jpg',
      imageAlt: 'Tráfico IPv6 moderno y priorización de paquetes QoS',
      imageCaption: 'IPv6 de 128 bits, traducción doméstica NAT y priorización de tráfico QoS.',
      beginnerAnalogy: 'Como se acabaron los teléfonos de 7 dígitos en una ciudad gigante, IPv6 agrega números tan enormes que cada sensor o reloj del planeta puede tener su dirección única.',
      animTitle: 'IPv6, NAT doméstico y prioridad QoS'
    },

    // PROGRAMACIÓN (12 lecciones)
    'pr-n-1': {
      image: 'assets/theory/programacion.jpg',
      imageAlt: 'Laptop mostrando diagrama de flujo paso a paso y pseudocódigo claro',
      imageCaption: 'Todo algoritmo sigue tres pasos claros: Entrada de datos, Proceso y Salida.',
      beginnerAnalogy: 'Un algoritmo es una receta exacta de cocina: recibes ingredientes (Entrada), los mezclas en orden (Proceso) y obtienes el platillo listo (Salida).',
      animTitle: 'Entrada → Proceso → Salida en algoritmos'
    },
    'pr-n-2': {
      image: 'assets/museum/code-guido.jpg',
      imageAlt: 'Pseudocódigo legible traducido directamente a instrucciones Python',
      imageCaption: 'La lógica de PSeInt (`Escribir`, `Leer`, `Si`) se traduce casi directa a Python (`print`, `input`, `if`).',
      beginnerAnalogy: 'Aprender la lógica en español con PSeInt es como aprender música leyendo ritmo antes de tocar piano o guitarra: luego cambiar de lenguaje cuesta minutos.',
      animTitle: 'Equivalencia directa PSeInt ↔ Python'
    },
    'pr-n-3': {
      image: 'assets/museum/code-punchcard.jpg',
      imageAlt: 'Representación clara de tipos de datos numéricos, cadenas y booleanos',
      imageCaption: 'Diferenciar números (`int`/`float`), texto (`str`) y verdad lógica (`bool`).',
      beginnerAnalogy: 'Para una computadora no es igual guardar el número 10 que guardar la palabra "10": con uno puedes sumar precios; con el otro solo pegar letras.',
      animTitle: 'Cajas de tipos: int, float, str y bool'
    },
    'pr-i-1': {
      image: 'assets/theory/programacion.jpg',
      imageAlt: 'Bifurcación condicional Si-Entonces-Sino evaluando una regla lógica',
      imageCaption: 'Las estructuras `if / elif / else` eligen un solo camino ganador según condiciones booleanas.',
      beginnerAnalogy: 'Un condicional es como un cruce con letrero: "Si está lloviendo, lleva paraguas; si no, ponte gafas de sol". Nunca tomas ambos caminos en el mismo instante.',
      animTitle: 'Condicionales if / elif / else en acción'
    },
    'pr-i-2': {
      image: 'assets/museum/code-cobol.jpg',
      imageAlt: 'Bucles repetitivos automatizando iteraciones en programación',
      imageCaption: 'Los bucles `for` y `while` automatizan repeticiones acumulando resultados sin copiar código.',
      beginnerAnalogy: 'Un bucle es pedirle a un robot que barra los 10 escalones uno por uno con una sola instrucción en lugar de escribir "barre el escalón" diez veces seguidas.',
      animTitle: 'Ciclos for y while acumulando valores'
    },
    'pr-i-3': {
      image: 'assets/museum/code-vscode.png',
      imageAlt: 'Editor mostrando listas ordenadas y diccionarios clave-valor',
      imageCaption: 'Listas con índice base 0 frente a diccionarios de acceso instantáneo por clave.',
      beginnerAnalogy: 'Una lista es como buscar una página leyendo un libro desde la hoja 1; un diccionario es usar el índice alfabético para ir directo al tema exacto.',
      animTitle: 'Listas indexadas vs. Diccionarios O(1)'
    },
    'pr-a-1': {
      image: 'assets/museum/code-vscode.png',
      imageAlt: 'Traza paso a paso de variables durante ejecución en editor moderno',
      imageCaption: 'Seguir una prueba de escritorio línea por línea detecta errores ocultos antes de ejecutar.',
      beginnerAnalogy: 'Hacer una prueba de escritorio es seguir el código con papel y lápiz anotando cómo cambia cada variable, como un detective reconstruyendo cada paso.',
      animTitle: 'Traza de variables y prueba de escritorio'
    },
    'pr-a-2': {
      image: 'assets/museum/code-unix.png',
      imageAlt: 'Depuración de errores de sintaxis, indentación y casos límite',
      imageCaption: 'Distinguir si falló la escritura (`SyntaxError`) o la fórmula lógica (`>=` vs `>`).',
      beginnerAnalogy: 'Un error de sintaxis es escribir mal una palabra para que nadie te entienda; un error lógico es hablar perfecto pero dar mal la dirección de tu casa.',
      animTitle: 'Caza de bugs: sintaxis vs. lógica'
    },
    'pr-a-3': {
      image: 'assets/museum/code-guido.jpg',
      imageAlt: 'Diseño algorítmico modular con recursividad y notación Big-O',
      imageCaption: 'Recursividad con caso base obligatorio y comparación de eficiencia Big-O.',
      beginnerAnalogy: 'Abrir muñecas rusas una dentro de otra es recursividad: siempre debes saber cuándo llegas a la muñeca más pequeña (caso base) para detenerte.',
      animTitle: 'Recursividad y búsqueda binaria O(log n)'
    },
    'pr-e-1': {
      image: 'assets/museum/code-vscode.png',
      imageAlt: 'Funciones modulares reutilizables en entorno de desarrollo',
      imageCaption: 'Encapsular lógica en `def funcion(param): return ...` hace programas modulares y reutilizables.',
      beginnerAnalogy: 'Una función es como una licuadora: metes fruta por arriba (parámetros), presionas un botón (su nombre) y sale jugo listo (`return`) sin rearmar el motor cada vez.',
      animTitle: 'Funciones puras, parámetros y return'
    },
    'pr-e-2': {
      image: 'assets/museum/code-unix.png',
      imageAlt: 'Validación defensiva con casos normales y extremos en consola',
      imageCaption: 'Probar valores frontera (`0`, `65535`, `-1`, cadenas vacías) blinda tu software.',
      beginnerAnalogy: 'Probar solo casos fáciles no basta: un buen constructor prueba el puente con viento fuerte y carga máxima (casos límite) antes de abrirlo al público.',
      animTitle: 'Validación defensiva en fronteras'
    },
    'pr-e-3': {
      image: 'assets/theory/programacion.jpg',
      imageAlt: 'Flujo profesional con Git commits y suite automática de pruebas',
      imageCaption: 'Control de versiones con Git, pruebas `assert` y código limpio sin duplicación.',
      beginnerAnalogy: 'Git es como tener puntos de guardado infinitos en un videojuego: si pruebas una idea y algo sale mal, regresas al instante al último punto estable.',
      animTitle: 'Git commits, pruebas assert y refactor'
    },

    // CIBERSEGURIDAD (12 lecciones)
    'cb-n-1': {
      image: 'assets/theory/ciberseguridad.jpg',
      imageAlt: 'Verificación de phishing con candado HTTPS y código 2FA',
      imageCaption: 'El phishing imita correos urgentes o premios para robar cuentas; inspecciona remitente y enlace.',
      beginnerAnalogy: 'Si alguien toca tu puerta gritando "¡Abre ya o cierran tu cuenta en 5 minutos!" con credencial dudosa, no le das las llaves: verificas primero por teléfono oficial.',
      animTitle: 'Detectando señales de phishing al vuelo'
    },
    'cb-n-2': {
      image: 'assets/museum/sec-yubikey.jpg',
      imageAlt: 'Llave física y protección de identidad digital en cuentas críticas',
      imageCaption: 'Usar claves distintas por servicio y nunca compartir códigos evita robos en cadena.',
      beginnerAnalogy: 'Poner la misma contraseña en todas tus redes es usar la misma llave para tu casa, casillero y bicicleta: si pierdes una, pierdes todo.',
      animTitle: 'Higiene básica de claves únicas'
    },
    'cb-n-3': {
      image: 'assets/theory/ciberseguridad.jpg',
      imageAlt: 'Navegador seguro comprobando dominio auténtico y actualizaciones',
      imageCaption: 'El candado HTTPS cifra tu viaje en red; leer el dominio completo confirma con quién hablas.',
      beginnerAnalogy: 'El candado HTTPS es meter tu carta en un sobre blindado, pero antes de echarla debes leer bien que el destinatario sea el banco real y no una copia.',
      animTitle: 'Candado HTTPS, dominio real y parches'
    },
    'cb-i-1': {
      image: 'assets/museum/sec-enigma.jpg',
      imageAlt: 'Máquina criptográfica histórica Enigma junto a principios de longitud',
      imageCaption: 'La longitud de una contraseña multiplica combinaciones muchísimo más que un solo símbolo.',
      beginnerAnalogy: 'Elegir una clave de 6 letras es poner un candado de 3 rueditas; pasar a una frase de 16 letras es construir una bóveda con millones de años de espera.',
      animTitle: 'Longitud exponencial vs. claves cortas'
    },
    'cb-i-2': {
      image: 'assets/museum/sec-nsoc.jpg',
      imageAlt: 'Análisis de seguridad detectando patrones y palabras filtradas',
      imageCaption: 'Frases de paso fáciles de recordar para ti pero sin fechas ni nombres comunes.',
      beginnerAnalogy: 'En vez de `Carlos2005!`, una frase larga de cuatro palabras al azar como `Nube-Tren-Lago-Reloj` es fácil de recordar pero pesadilla para diccionarios de ataque.',
      animTitle: 'Frases de paso frente a diccionarios'
    },
    'cb-i-3': {
      image: 'assets/museum/sec-enigma.jpg',
      imageAlt: 'Cifrado y huellas hash irreversibles SHA-256 con sal aleatoria',
      imageCaption: 'Los servidores responsables almacenan huellas hash únicas + sal, jamás tu contraseña plana.',
      beginnerAnalogy: 'Una función hash es como hacer un licuado de fruta: puedes comprobar que el sabor coincide con la receta, pero nadie puede volver a armar la manzana intacta.',
      animTitle: 'Hashing de un sentido + Salt por cuenta'
    },
    'cb-a-1': {
      image: 'assets/museum/sec-firewall.png',
      imageAlt: 'Firewall filtrando intentos masivos y limitando tasa por segundo',
      imageCaption: 'Un login en línea bloquea tras varios fallos; una base filtrada permite miles de millones por segundo.',
      beginnerAnalogy: 'Adivinar una clave en una página web tiene un guardia que te cierra tras 5 intentos; robar la lista cifrada fuera de línea deja probar millones con tarjetas gráficas.',
      animTitle: 'Ataque en línea vs. fuerza bruta offline'
    },
    'cb-a-2': {
      image: 'assets/museum/sec-nsoc.jpg',
      imageAlt: 'Cálculo crítico de entropía real frente a patrones humanos',
      imageCaption: 'La fórmula teórica `H = L × log2(N)` solo vale si cada símbolo se elige realmente al azar.',
      beginnerAnalogy: 'Una clave como `Password123!` parece compleja a simple vista, pero los atacantes la prueban en el segundo número uno porque todo humano piensa patrones parecidos.',
      animTitle: 'Entropía uniforme vs. patrones humanos'
    },
    'cb-a-3': {
      image: 'assets/museum/sec-firewall.png',
      imageAlt: 'Reglas de firewall perimetral y túnel cifrado VPN en red pública',
      imageCaption: 'Firewall filtrando puertos, VPN cifrada en cafeterías y redes aisladas para invitados.',
      beginnerAnalogy: 'El firewall cierra ventanas innecesarias de tu casa; la VPN construye un pasillo blindado portátil cuando te conectas al Wi-Fi abierto de una plaza.',
      animTitle: 'Firewall, VPN y segmentación de red'
    },
    'cb-e-1': {
      image: 'assets/museum/sec-yubikey.jpg',
      imageAlt: 'Llave de seguridad FIDO2 / YubiKey y gestor de contraseñas',
      imageCaption: 'Gestor de contraseñas + segundo factor (TOTP o llave física FIDO2) protegen tus cuentas.',
      beginnerAnalogy: 'Un gestor guarda todas tus llaves en una caja fuerte; la llave 2FA actúa como huella física extra que un estafador remoto simplemente no tiene en sus manos.',
      animTitle: 'Gestor de claves + MFA / FIDO2'
    },
    'cb-e-2': {
      image: 'assets/museum/sec-nsoc.jpg',
      imageAlt: 'Centro de operaciones SOC vigilando defensa integral en profundidad',
      imageCaption: 'Ningún puntaje aislado reemplaza actualizar software, usar MFA y desconfiar del phishing.',
      beginnerAnalogy: 'Tener la puerta blindada más cara del mundo no sirve de nada si dejas la ventana abierta o abres la puerta cuando alguien toca con excusa falsa.',
      animTitle: 'Defensa en profundidad en la vida real'
    },
    'cb-e-3': {
      image: 'assets/museum/sec-yubikey.jpg',
      imageAlt: 'Respaldos offline 3-2-1 y autenticación sin contraseña con Passkeys',
      imageCaption: 'Regla 3-2-1 con copia desconectada anti-ransomware y Passkeys vinculadas al dominio.',
      beginnerAnalogy: 'La regla 3-2-1 es guardar una copia extra de tus fotos y trabajos en un disco guardado en tu cajón: si algo borra o secuestra tu laptop, no pierdes tu esfuerzo.',
      animTitle: 'Respaldos 3-2-1 y Passkeys FIDO2'
    }
  };

  // Bibliografías sutiles por módulo (fuentes verificadas y canónicas)
  const MODULE_BIBLIOGRAPHIES = {
    'historia-novato': [
      { author: 'Goldstine, H. H. (1972)', title: 'The Computer from Pascal to von Neumann', detail: 'Princeton University Press. Contexto de máquinas electromecánicas, ENIAC y transición electrónica.' },
      { author: 'Von Neumann, J. (1945)', title: 'First Draft of a Report on the EDVAC', detail: 'Moore School of Electrical Engineering, University of Pennsylvania. Modelo de programa almacenado.' }
    ],
    'historia-intermedio': [
      { author: 'Tanenbaum, A. S., & Austin, T.', title: 'Structured Computer Organization', detail: 'Pearson. Evolución de generaciones: válvulas, transistores, circuitos integrados y microprocesadores.' },
      { author: 'Ceruzzi, P. E.', title: 'A History of Modern Computing', detail: 'MIT Press. Aparición de la computadora personal, lenguajes de alto nivel e interfaces gráficas.' }
    ],
    'historia-avanzado': [
      { author: 'Leiner, B. M., Cerf, V. G., Clark, D. D., Kahn, R. E., et al. (1997)', title: 'Brief History of the Internet', detail: 'Internet Society (ISOC). Orígenes de ARPANET, conmutación de paquetes y adopción de TCP/IP.' },
      { author: 'Berners-Lee, T. (1989)', title: 'Information Management: A Proposal', detail: 'CERN. Propuesta fundacional de la World Wide Web (HTTP, HTML, URL) sobre Internet.' }
    ],
    'historia-experto': [
      { author: 'Kurose, J. F., & Ross, K. W.', title: 'Computer Networking: A Top-Down Approach', detail: 'Pearson. Integración moderna entre capas físicas, red, transporte y aplicaciones web.' },
      { author: 'Internet Engineering Task Force (IETF)', title: 'RFC 791 (IP) & RFC 793 / 9293 (TCP)', detail: 'Especificaciones abiertas que sostienen la interoperabilidad global entre fabricantes.' }
    ],

    'hardware-novato': [
      { author: 'Patterson, D. A., & Hennessy, J. L.', title: 'Computer Organization and Design: The Hardware/Software Interface', detail: 'Morgan Kaufmann. Interacción entre procesador, memoria principal y almacenamiento.' },
      { author: 'Mueller, S.', title: 'Upgrading and Repairing PCs', detail: 'Que Publishing. Arquitectura interna del PC, fuentes de alimentación y componentes básicos.' }
    ],
    'hardware-intermedio': [
      { author: 'Mueller, S.', title: 'Upgrading and Repairing PCs', detail: 'Que Publishing. Conectores ATX/EPS/PCIe/DIMM, montaje ordenado y precauciones ESD.' },
      { author: 'ANSI/ESD S20.20', title: 'Protection of Electrical and Electronic Parts, Assemblies and Equipment', detail: 'Estándar de referencia sobre prevención de descargas electrostáticas (ESD).' }
    ],
    'hardware-avanzado': [
      { author: 'Patterson, D. A., & Hennessy, J. L.', title: 'Computer Organization and Design', detail: 'Morgan Kaufmann. Jerarquía de memoria, buses, ancho de banda y análisis de cuellos de botella.' },
      { author: 'Tanenbaum, A. S., & Austin, T.', title: 'Structured Computer Organization', detail: 'Pearson. Compatibilidad arquitectónica entre CPU, conjuntos de chips y memorias DDR.' }
    ],
    'hardware-experto': [
      { author: 'Mueller, S.', title: 'Upgrading and Repairing PCs', detail: 'Que Publishing. Diagnóstico de arranque (POST), códigos de error, térmica y estabilidad eléctrica.' },
      { author: 'Intel / AMD Thermal & Power Design Guides', title: 'Documentación técnica de procesadores y gestión térmica', detail: 'Mecanismos de estrangulamiento térmico (thermal throttling) y corte por protección.' }
    ],

    'so-novato': [
      { author: 'Tanenbaum, A. S., & Bos, H.', title: 'Modern Operating Systems', detail: 'Pearson. Función del núcleo (kernel), abstracción de hardware y familias de sistemas operativos.' },
      { author: 'The Linux Foundation', title: 'The Linux Kernel Documentation', detail: 'kernel.org. Base común del kernel Linux y ecosistema de distribuciones GNU/Linux.' }
    ],
    'so-intermedio': [
      { author: 'Silberschatz, A., Galvin, P. B., & Gagne, G.', title: 'Operating System Concepts', detail: 'Wiley. Procesos, planificación de CPU, memoria y separación de privilegios.' },
      { author: 'Microsoft Learn / The Linux Foundation', title: 'Principio de mínimo privilegio y control de cuentas (UAC / sudo)', detail: 'Documentación oficial de administración de usuarios estándar y administradores.' }
    ],
    'so-avanzado': [
      { author: 'Tanenbaum, A. S., & Bos, H.', title: 'Modern Operating Systems', detail: 'Pearson. Sistemas de archivos, permisos (rwx / ACL) y gestión de recursos.' },
      { author: 'Silberschatz, A., Galvin, P. B., & Gagne, G.', title: 'Operating System Concepts', detail: 'Wiley. Monitoreo de rendimiento (CPU, memoria, E/S) y mantenimiento preventivo.' }
    ],
    'so-experto': [
      { author: 'Silberschatz, A., Galvin, P. B., & Gagne, G.', title: 'Operating System Concepts', detail: 'Wiley. Evaluación comparativa de sistemas operativos según carga de trabajo y seguridad.' },
      { author: 'NIST SP 800-123', title: 'Guide to General Server Security', detail: 'National Institute of Standards and Technology. Respaldos, endurecimiento y parches.' }
    ],

    'redes-novato': [
      { author: 'Kurose, J. F., & Ross, K. W.', title: 'Computer Networking: A Top-Down Approach', detail: 'Pearson. Hosts, conmutadores (switches), enrutadores (routers) y medios físicos.' },
      { author: 'Tanenbaum, A. S., Feamster, N., & Wetherall, D.', title: 'Computer Networks', detail: 'Pearson. Capa física: par trenzado UTP, fibra óptica y enlaces inalámbricos.' }
    ],
    'redes-intermedio': [
      { author: 'IETF (Postel, J., Ed.)', title: 'RFC 791: Internet Protocol (IPv4) & RFC 792: ICMP (ping)', detail: 'Internet Engineering Task Force. Direccionamiento IPv4, máscaras de subred y diagnóstico ICMP.' },
      { author: 'Kurose, J. F., & Ross, K. W.', title: 'Computer Networking: A Top-Down Approach', detail: 'Pearson. Subredes, puerta de enlace predeterminada y resolución local.' }
    ],
    'redes-avanzado': [
      { author: 'ANSI/TIA-568', title: 'Commercial Building Telecommunications Cabling Standard', detail: 'Telecommunications Industry Association. Asignación de pines T568A y T568B para conectores RJ45.' },
      { author: 'IEEE 802.3 Working Group', title: 'IEEE Standard for Ethernet', detail: 'Especificaciones de capa física sobre cableado de par trenzado.' }
    ],
    'redes-experto': [
      { author: 'Cisco Networking Academy', title: 'Introduction to Networks (CCNA Curriculum)', detail: 'Configuración básica de interfaces, comando no shutdown, show ip interface brief y diagnóstico por capas.' },
      { author: 'Tanenbaum, A. S., Feamster, N., & Wetherall, D.', title: 'Computer Networks', detail: 'Pearson. Enrutamiento entre subredes y aislamiento metódico de fallos.' }
    ],

    'prog-novato': [
      { author: 'Joyanes Aguilar, L.', title: 'Fundamentos de programación: Algoritmos, estructura de datos y objetos', detail: 'McGraw-Hill. Variables, asignación y secuencia entrada-proceso-salida.' },
      { author: 'Novara, P. / Python Software Foundation', title: 'Documentación oficial de PSeInt y The Python Tutorial', detail: 'Equivalencias entre pseudocódigo en español (Escribir/Leer) y Python (print/input).' }
    ],
    'prog-intermedio': [
      { author: 'Python Software Foundation', title: 'The Python Tutorial: More Control Flow Tools (if / elif / else)', detail: 'docs.python.org. Estructuras condicionales, operadores relacionales y sangría.' },
      { author: 'Joyanes Aguilar, L.', title: 'Fundamentos de programación', detail: 'McGraw-Hill. Selección múltiple (Según) y análisis de valores frontera.' }
    ],
    'prog-avanzado': [
      { author: 'Python Software Foundation', title: 'Python Language Reference: for, range() y while', detail: 'docs.python.org. Semántica de iteración, límite excluyente en range() e indentación.' },
      { author: 'Cormen, T. H., et al.', title: 'Introduction to Algorithms', detail: 'MIT Press. Condiciones de terminación e invariantes básicos de ciclos.' }
    ],
    'prog-experto': [
      { author: 'Python Software Foundation', title: 'Defining Functions & Errors and Exceptions', detail: 'docs.python.org. Uso de def, return, validación defensiva y lectura de trazas.' },
      { author: 'Zeller, A.', title: 'Why Programs Fail: A Guide to Systematic Debugging', detail: 'Morgan Kaufmann. Clasificación de defectos de sintaxis frente a lógica y casos límite.' }
    ],

    'ciber-novato': [
      { author: 'Stallings, W., & Brown, L.', title: 'Computer Security: Principles and Practice', detail: 'Pearson. Ingeniería social, phishing y riesgos de reutilización de credenciales.' },
      { author: 'OWASP Foundation', title: 'Authentication Cheat Sheet', detail: 'owasp.org. Buenas prácticas frente a suplantación y credential stuffing.' }
    ],
    'ciber-intermedio': [
      { author: 'NIST Special Publication 800-63B / 800-63B-4', title: 'Digital Identity Guidelines: Authentication and Lifecycle Management', detail: 'National Institute of Standards and Technology. Prioridad de longitud, frases de paso y listas de claves filtradas.' },
      { author: 'OWASP Foundation', title: 'Password Storage Cheat Sheet', detail: 'owasp.org. Criterios modernos de robustez sin reglas arbitrarias de composición.' }
    ],
    'ciber-avanzado': [
      { author: 'NIST Special Publication 800-63B', title: 'Digital Identity Guidelines (Limitación de tasa en línea vs. fuerza bruta)', detail: 'NIST. Diferencia de riesgo entre ataques en línea con bloqueo y hashes filtrados fuera de línea.' },
      { author: 'Shannon, C. E. / NIST', title: 'Entropía uniforme frente a distribuciones de contraseñas humanas', detail: 'Alcance teórico de H = L × log2(N) y necesidad de analizar diccionarios y patrones.' }
    ],
    'ciber-experto': [
      { author: 'NIST Special Publication 800-63B-4', title: 'Multi-Factor Authentication (MFA) & FIDO2/WebAuthn', detail: 'NIST. Autenticación multifactor resistente a phishing y uso de gestores de contraseñas.' },
      { author: 'Stallings, W., & Brown, L.', title: 'Computer Security: Principles and Practice', detail: 'Pearson. Principio de defensa en profundidad y límites de las métricas aisladas.' }
    ]
  };

  const TOPIC_MEDIA_META = {
    'historia': {
      image: 'assets/theory/historia.jpg',
      imageAlt: 'Evolución real de las computadoras: válvulas de vacío de 1945, computadora personal de los 80, microchip de silicio y teléfono inteligente',
      imageCaption: 'De izquierda a derecha: válvulas de vacío gigantes (1945) → PC de escritorio (años 80) → microchip moderno → smartphone actual.',
      beginnerAnalogy: 'Imagina pasar de una calculadora del tamaño de una habitación entera (que se calentaba como un horno) a llevar millones de veces esa potencia en la palma de tu mano.',
      animTitle: 'De la ENIAC gigante al chip de tu bolsillo'
    },
    'hardware': {
      image: 'assets/theory/hardware.jpg',
      imageAlt: 'Fotografía real de una placa base de computadora mostrando el procesador con ventilador, memorias RAM, SSD M.2 y tarjeta gráfica',
      imageCaption: 'Piezas reales dentro de una PC: ventilador sobre el procesador (CPU), barras de memoria RAM a la derecha, cables de energía y tarjeta gráfica.',
      beginnerAnalogy: 'Piensa en tu computadora como una cocina: la CPU es el chef que piensa y cocina, la RAM es la mesa donde deja los ingredientes a la mano, el SSD es la alacena donde todo queda guardado al apagar la luz, y la fuente PSU es la electricidad.',
      animTitle: 'Cómo dialogan CPU, RAM y SSD en vivo'
    },
    'sistemas-operativos': {
      image: 'assets/theory/os.jpg',
      imageAlt: 'Pantalla moderna mostrando ventanas abiertas de navegador, gestor de archivos, carpetas y terminal de comandos',
      imageCaption: 'Un sistema operativo organiza ventanas, carpetas, programas abiertos y permisos para que no tengas que hablar directamente con los cables.',
      beginnerAnalogy: 'El Sistema Operativo es como el director de una orquesta o el recepcionista de un hotel: coordina quién usa el procesador, qué archivos puedes abrir y protege que un programa con error no dañe a los demás.',
      animTitle: 'El Kernel repartiendo turnos entre tus apps'
    },
    'redes': {
      image: 'assets/theory/redes.jpg',
      imageAlt: 'Router Wi-Fi blanco y switch de red conectados mediante cables Ethernet RJ45 de colores a una laptop y PC de escritorio',
      imageCaption: 'En casa o en el campus: el switch conecta cables locales (LAN), el router abre la puerta hacia Internet (WAN) y las antenas envían señal Wi-Fi.',
      beginnerAnalogy: 'Enviar un mensaje por Internet es como mandar una carta por correo postal: tu IP es la dirección de tu casa, el Switch reparte cartas dentro del mismo edificio, y el Router decide por qué carretera enviarlas hacia otra ciudad.',
      animTitle: 'Viaje animado de un paquete de datos'
    },
    'programacion': {
      image: 'assets/theory/programacion.jpg',
      imageAlt: 'Laptop en un escritorio mostrando bloques lógicos de colores y un diagrama de flujo paso a paso junto a un cuaderno de apuntes',
      imageCaption: 'Programar empieza ordenando ideas paso a paso (bloques y diagramas de flujo como PSeInt) antes de escribir instrucciones reales en Python.',
      beginnerAnalogy: 'Un algoritmo es exactamente como una receta de cocina clara: primero lees ingredientes (Entrada), sigues pasos en orden o tomas decisiones ("si falta sal, agrega una pizca") y entregas el plato terminado (Salida).',
      animTitle: 'Variables, decisiones y ciclos en movimiento'
    },
    'ciberseguridad': {
      image: 'assets/theory/ciberseguridad.jpg',
      imageAlt: 'Laptop segura con candado verde HTTPS y escudo digital junto a un teléfono mostrando código de verificación 2FA',
      imageCaption: 'Candado HTTPS cifrado en el navegador + verificación en dos pasos (2FA) en tu teléfono: dos cerraduras reales que frenan robos de cuentas.',
      beginnerAnalogy: 'La ciberseguridad funciona como cerrar tu casa con buena puerta y doble llave: usas una frase clave larga que nadie adivine, revisas quién toca antes de abrir (anti-phishing) y pides una segunda confirmación (2FA) en tu celular.',
      animTitle: 'Escudo digital analizando amenazas en vivo'
    }
  };

  let _activeAnimRaf = null;

  function stopLessonAnimation() {
    if (_activeAnimRaf) {
      cancelAnimationFrame(_activeAnimRaf);
      _activeAnimRaf = null;
    }
  }

  function drawTopicAnimationFrame(ctx, w, h, topicId, t) {
    ctx.clearRect(0, 0, w, h);

    // Fondo degradado orgánico suave
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#0F2528');
    bg.addColorStop(1, '#1A3A3D');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Cuadrícula sutil decorativa
    ctx.strokeStyle = 'rgba(255,255,255,0.05)';
    ctx.lineWidth = 1;
    for (let x = 32; x < w; x += 32) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }
    for (let y = 32; y < h; y += 32) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }

    const roundBox = (x, y, bw, bh, r, fill, stroke) => {
      ctx.beginPath();
      ctx.roundRect(x, y, bw, bh, r);
      ctx.fillStyle = fill;
      ctx.fill();
      if (stroke) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 2.5;
        ctx.stroke();
      }
    };

    if (topicId === 'historia') {
      const stages = [
        { x: 34, label: '1945', name: 'ENIAC', sub: '18,000 tubos', col: '#F59E0B' },
        { x: 196, label: '1958', name: 'Chip', sub: 'Silicio', col: '#10B981' },
        { x: 358, label: '1981', name: 'PC', sub: 'Hogar', col: '#38BDF8' },
        { x: 520, label: 'HOY', name: 'Móvil', sub: 'Bolsillo', col: '#A78BFA' }
      ];
      const activeIdx = Math.floor(t * 0.85) % 4;
      ctx.strokeStyle = 'rgba(255,255,255,0.25)';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(95, 130); ctx.lineTo(580, 130); ctx.stroke();

      const beamX = 95 + ((t * 140) % 485);
      ctx.fillStyle = '#FFE247';
      ctx.beginPath(); ctx.arc(beamX, 130, 7, 0, Math.PI * 2); ctx.fill();

      stages.forEach((st, i) => {
        const isAct = i === activeIdx;
        roundBox(st.x, isAct ? 64 : 74, 120, isAct ? 128 : 114, 18, isAct ? '#1E3F42' : '#132B2E', st.col);
        ctx.fillStyle = st.col;
        ctx.font = 'bold 12px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(st.label, st.x + 60, isAct ? 92 : 100);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 18px system-ui, sans-serif';
        ctx.fillText(st.name, st.x + 60, isAct ? 128 : 134);
        ctx.fillStyle = '#CBD5E1';
        ctx.font = '12px system-ui, sans-serif';
        ctx.fillText(st.sub, st.x + 60, isAct ? 156 : 160);
      });
      ctx.fillStyle = '#FFE247';
      ctx.font = 'bold 14px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Cada salto redujo tamaño y consumo multiplicando la velocidad', w / 2, 236);
      return;
    }

    if (topicId === 'hardware') {
      // CPU, RAM, SSD animados con flujo continuo
      roundBox(34, 62, 165, 134, 20, '#133238', '#38BDF8');
      roundBox(246, 62, 165, 134, 20, '#12362B', '#34D399');
      roundBox(458, 62, 165, 134, 20, '#271E47', '#A78BFA');

      // Ventilador girando dentro de CPU
      ctx.save();
      ctx.translate(116, 114);
      ctx.rotate(t * 5);
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 3;
      for (let a = 0; a < 4; a++) {
        ctx.rotate(Math.PI / 2);
        ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(18, 0); ctx.stroke();
      }
      ctx.restore();

      // Orbes viajando CPU <-> RAM y RAM <-> SSD
      const p1 = (Math.sin(t * 3.5) + 1) / 2;
      ctx.fillStyle = '#FFE247';
      ctx.beginPath(); ctx.arc(199 + p1 * 47, 118, 6, 0, Math.PI * 2); ctx.fill();
      const p2 = (Math.cos(t * 2.5) + 1) / 2;
      ctx.fillStyle = '#4ADE80';
      ctx.beginPath(); ctx.arc(411 + p2 * 47, 136, 6, 0, Math.PI * 2); ctx.fill();

      ctx.textAlign = 'center';
      ctx.fillStyle = '#38BDF8'; ctx.font = 'bold 14px system-ui'; ctx.fillText('CPU (Cerebro)', 116, 162);
      ctx.fillStyle = '#CBD5E1'; ctx.font = '11.5px system-ui'; ctx.fillText('Piensa y calcula', 116, 180);

      // Barras animadas RAM
      for (let b = 0; b < 4; b++) {
        ctx.fillStyle = (Math.floor(t * 5) % 4 === b) ? '#4ADE80' : '#064E3B';
        ctx.fillRect(274 + b * 28, 92, 20, 42);
      }
      ctx.fillStyle = '#34D399'; ctx.font = 'bold 14px system-ui'; ctx.fillText('RAM (Mesa rápida)', 328, 162);
      ctx.fillStyle = '#CBD5E1'; ctx.font = '11.5px system-ui'; ctx.fillText('Uso temporal en vivo', 328, 180);

      ctx.fillStyle = '#A78BFA'; ctx.font = 'bold 28px system-ui'; ctx.fillText('💾', 540, 122);
      ctx.fillStyle = '#C4B5FD'; ctx.font = 'bold 14px system-ui'; ctx.fillText('SSD (Alacena)', 540, 162);
      ctx.fillStyle = '#CBD5E1'; ctx.font = '11.5px system-ui'; ctx.fillText('Guarda sin luz', 540, 180);

      ctx.fillStyle = '#FFE247'; ctx.font = 'bold 14px system-ui';
      ctx.fillText('La CPU trabaja rápido usando la RAM; al guardar pasa al SSD', w / 2, 236);
      return;
    }

    if (topicId === 'sistemas-operativos') {
      const activeApp = Math.floor(t * 1.8) % 3;
      roundBox(44, 66, 200, 130, 22, '#133B36', '#2BB3B1');
      ctx.fillStyle = '#5EEAD4'; ctx.font = 'bold 17px system-ui'; ctx.textAlign = 'center';
      ctx.fillText('Núcleo (Kernel)', 144, 118);
      ctx.fillStyle = '#CBD5E1'; ctx.font = '12px system-ui';
      ctx.fillText('Director de orquesta', 144, 144);
      ctx.fillText('Reparte CPU y permisos', 144, 166);

      const apps = ['🎵 Música', '🌐 Navegador', '📝 Documentos'];
      apps.forEach((ap, i) => {
        const y = 48 + i * 54;
        const on = i === activeApp;
        roundBox(340, y, 250, 44, 16, on ? '#14532D' : '#162C30', on ? '#4ADE80' : '#334155');
        ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 14px system-ui'; ctx.textAlign = 'left';
        ctx.fillText(ap, 360, y + 27);
        ctx.textAlign = 'right';
        ctx.fillStyle = on ? '#4ADE80' : '#94A3B8';
        ctx.font = 'bold 11.5px system-ui';
        ctx.fillText(on ? '● ACTIVO' : 'En espera', 572, y + 27);
        if (on) {
          ctx.strokeStyle = '#4ADE80'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(244, 130); ctx.lineTo(340, y + 22); ctx.stroke();
        }
      });
      ctx.fillStyle = '#FFE247'; ctx.font = 'bold 14px system-ui'; ctx.textAlign = 'center';
      ctx.fillText('Cambia turnos en milisegundos para que todo funcione a la vez', w / 2, 238);
      return;
    }

    if (topicId === 'redes') {
      const nodes = [
        { x: 40, icon: '💻', title: 'Tu PC', sub: '192.168.1.10', col: '#38BDF8' },
        { x: 205, icon: '🔀', title: 'Switch', sub: 'Red Local', col: '#10B981' },
        { x: 370, icon: '🧭', title: 'Router', sub: 'Puerta enlace', col: '#F59E0B' },
        { x: 520, icon: '☁️', title: 'Internet', sub: 'Servidor Web', col: '#A78BFA' }
      ];
      ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(95, 120); ctx.lineTo(570, 120); ctx.stroke();

      nodes.forEach((nd) => {
        roundBox(nd.x, 68, 114, 108, 18, '#132D31', nd.col);
        ctx.textAlign = 'center';
        ctx.font = '24px system-ui'; ctx.fillText(nd.icon, nd.x + 57, 104);
        ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 14px system-ui'; ctx.fillText(nd.title, nd.x + 57, 134);
        ctx.fillStyle = '#CBD5E1'; ctx.font = '11px monospace'; ctx.fillText(nd.sub, nd.x + 57, 155);
      });

      const px = 95 + ((t * 150) % 475);
      roundBox(px - 18, 104, 36, 26, 8, '#FFE247', '#D97706');
      ctx.fillStyle = '#1E293B'; ctx.font = 'bold 11px system-ui'; ctx.textAlign = 'center';
      ctx.fillText('DATO', px, 121);

      ctx.fillStyle = '#FFE247'; ctx.font = 'bold 14px system-ui';
      ctx.fillText('Los datos viajan en pequeños paquetes con dirección origen y destino', w / 2, 232);
      return;
    }

    if (topicId === 'programacion') {
      const val = (Math.floor(t) % 3) === 0 ? 15 : 22;
      const isOk = val >= 18;
      roundBox(40, 74, 150, 96, 18, '#1E1B4B', '#818CF8');
      ctx.textAlign = 'center';
      ctx.fillStyle = '#A5B4FC'; ctx.font = 'bold 12px system-ui'; ctx.fillText('CAJA VARIABLE', 115, 102);
      ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 20px monospace'; ctx.fillText(`edad = ${val}`, 115, 138);

      roundBox(245, 74, 165, 96, 18, '#1E293B', '#FACC15');
      ctx.fillStyle = '#FACC15'; ctx.font = 'bold 12px system-ui'; ctx.fillText('DECISIÓN (if)', 327, 102);
      ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 17px monospace'; ctx.fillText('edad >= 18 ?', 327, 138);

      roundBox(460, 52, 165, 58, 16, isOk ? '#14532D' : '#162C30', isOk ? '#4ADE80' : '#475569');
      ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 13px system-ui'; ctx.fillText('SÍ → "Mayor ✓"', 542, 86);

      roundBox(460, 128, 165, 58, 16, !isOk ? '#78350F' : '#162C30', !isOk ? '#FBBF24' : '#475569');
      ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 13px system-ui'; ctx.fillText('NO → "Menor"', 542, 162);

      ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(190, 122); ctx.lineTo(245, 122); ctx.stroke();
      ctx.strokeStyle = isOk ? '#4ADE80' : '#FBBF24';
      ctx.beginPath(); ctx.moveTo(410, 122); ctx.lineTo(460, isOk ? 81 : 157); ctx.stroke();

      ctx.fillStyle = '#FFE247'; ctx.font = 'bold 14px system-ui';
      ctx.fillText('Cambia la variable y el programa elige automáticamente un camino', w / 2, 232);
      return;
    }

    // ciberseguridad
    const scanPhase = Math.floor(t * 0.9) % 2;
    roundBox(44, 62, 240, 132, 20, '#132D31', scanPhase === 0 ? '#EF4444' : '#4ADE80');
    ctx.textAlign = 'left';
    ctx.fillStyle = '#94A3B8'; ctx.font = 'bold 12px system-ui'; ctx.fillText('MENSAJE ENTRANTE:', 64, 90);
    ctx.fillStyle = scanPhase === 0 ? '#FCA5A5' : '#86EFAC';
    ctx.font = 'bold 14px monospace';
    ctx.fillText(scanPhase === 0 ? '@banc0-alerta.net' : 'https://mibanco.edu', 64, 122);
    ctx.fillStyle = '#FFFFFF'; ctx.font = '13px system-ui';
    ctx.fillText(scanPhase === 0 ? '⚠️ Dominio falso (Phishing)' : '🔒 Candado cifrado seguro', 64, 158);

    const pulse = 1 + Math.sin(t * 5) * 0.04;
    ctx.save();
    ctx.translate(475, 128);
    ctx.scale(pulse, pulse);
    roundBox(-125, -66, 250, 132, 22, '#064E3B', '#34D399');
    ctx.textAlign = 'center';
    ctx.font = '28px system-ui'; ctx.fillText('🛡️', 0, -16);
    ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 15px system-ui'; ctx.fillText('Clave Larga + 2FA', 0, 18);
    ctx.fillStyle = '#A7F3D0'; ctx.font = '12px system-ui'; ctx.fillText('Protección activa', 0, 40);
    ctx.restore();

    ctx.fillStyle = '#FFE247'; ctx.font = 'bold 14px system-ui'; ctx.textAlign = 'center';
    ctx.fillText('Verifica quién escribe, usa contraseñas largas y activa 2FA', w / 2, 232);
  }

  function mountLessonAnimation(canvas, topicId) {
    stopLessonAnimation();
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const reduced = document.body?.classList?.contains('reduced-motion');
    const start = performance.now();
    let paused = false;

    const drawOnce = (now) => {
      const t = reduced ? 1.2 : (now - start) / 1000;
      drawTopicAnimationFrame(ctx, canvas.width, canvas.height, topicId, t);
    };

    if (reduced) {
      drawOnce(start);
      return { toggle: () => false, isPaused: () => true };
    }

    const step = (now) => {
      if (!document.body.contains(canvas)) {
        _activeAnimRaf = null;
        return;
      }
      if (!paused) drawOnce(now);
      _activeAnimRaf = requestAnimationFrame(step);
    };
    _activeAnimRaf = requestAnimationFrame(step);

    return {
      toggle: () => {
        paused = !paused;
        return paused;
      },
      isPaused: () => paused
    };
  }

  window.TIQuest.curriculumVisuals = {
    getLessonExtra(lessonId) {
      return LESSON_ENRICHMENT[lessonId] || null;
    },
    getModuleBibliography(moduleId) {
      return MODULE_BIBLIOGRAPHIES[moduleId] || [];
    },
    getTopicMedia(topicId) {
      return TOPIC_MEDIA_META[topicId] || TOPIC_MEDIA_META['historia'];
    },
    getLessonMedia(topicId, lessonId) {
      const base = TOPIC_MEDIA_META[topicId] || TOPIC_MEDIA_META['historia'];
      const over = (lessonId && LESSON_MEDIA_META[lessonId]) ? LESSON_MEDIA_META[lessonId] : null;
      return over ? { ...base, ...over } : base;
    },
    mountLessonAnimation,
    stopLessonAnimation
  };
})();
