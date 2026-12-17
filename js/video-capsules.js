/**
 * TI Quest - Cápsulas de Video Animadas en Tiempo Real (HTML5 Canvas + Narrador Sincronizado)
 * 6 áreas temáticas × 6 escenas dinámicas con animaciones vectoriales a 60 FPS,
 * control de velocidad (1x / 1.2x / 1.5x / 1.8x), saltos por capítulo y cápsulas de datos clave.
 */

(function () {
  'use strict';

  window.TIQuest = window.TIQuest || {};

  function safeSpeak(text, playbackSpeed = 1.2) {
    if (!text) return;
    const rateMultiplier = Math.max(1.05, Math.min(1.68, 1.18 * (playbackSpeed / 1.2)));
    if (window.TIQuest.tts && typeof window.TIQuest.tts.speak === 'function') {
      window.TIQuest.tts.speak(text, {
        rateMultiplier,
        singleChunk: true,
        pauseScale: 0
      });
    } else if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'es-ES';
      utterance.rate = Math.min(1.8, 1.18 * (playbackSpeed / 1.2));
      window.speechSynthesis.speak(utterance);
    }
  }

  function safeStopSpeak() {
    if (window.TIQuest.tts && typeof window.TIQuest.tts.stop === 'function') {
      window.TIQuest.tts.stop();
    } else if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  function safePlayEffect(type) {
    if (window.TIQuest.audio && typeof window.TIQuest.audio.playEffect === 'function') {
      window.TIQuest.audio.playEffect(type);
    }
  }

  // =========================================================================
  // TOOLKIT VECTORIAL REUTILIZABLE DE ALTA ENERGÍA (60 FPS)
  // =========================================================================
  const G = {
    clamp01(v) { return Math.max(0, Math.min(1, v)); },
    easeOutCubic(t) { const x = G.clamp01(t); return 1 - Math.pow(1 - x, 3); },
    easeOutBack(t) {
      const x = G.clamp01(t);
      const c1 = 1.70158;
      const c3 = c1 + 1;
      return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
    },
    lerp(a, b, t) { return a + (b - a) * G.clamp01(t); },

    roundRectPath(ctx, x, y, w, h, r) {
      const rad = Math.min(r, w / 2, h / 2);
      ctx.beginPath();
      ctx.moveTo(x + rad, y);
      ctx.arcTo(x + w, y, x + w, y + h, rad);
      ctx.arcTo(x + w, y + h, x, y + h, rad);
      ctx.arcTo(x, y + h, x, y, rad);
      ctx.arcTo(x, y, x + w, y, rad);
      ctx.closePath();
    },

    drawStudioBg(ctx, w, h, time, topCol, botCol, gridCol, accentCol) {
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, topCol);
      grad.addColorStop(1, botCol);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Orbes volumétricos suaves
      ctx.save();
      const orbX1 = w * 0.2 + Math.sin(time * 0.9) * 55;
      const orbY1 = h * 0.28 + Math.cos(time * 0.7) * 35;
      const rad1 = ctx.createRadialGradient(orbX1, orbY1, 10, orbX1, orbY1, 320);
      rad1.addColorStop(0, accentCol + '28');
      rad1.addColorStop(1, 'transparent');
      ctx.fillStyle = rad1;
      ctx.fillRect(0, 0, w, h);

      const orbX2 = w * 0.8 + Math.cos(time * 0.8) * 50;
      const orbY2 = h * 0.72 + Math.sin(time * 1.1) * 35;
      const rad2 = ctx.createRadialGradient(orbX2, orbY2, 10, orbX2, orbY2, 340);
      rad2.addColorStop(0, gridCol + '24');
      rad2.addColorStop(1, 'transparent');
      ctx.fillStyle = rad2;
      ctx.fillRect(0, 0, w, h);

      // Rejilla tecnológica en movimiento parallax
      ctx.strokeStyle = gridCol;
      ctx.lineWidth = 1;
      ctx.globalAlpha = 0.14;
      const step = 48;
      const offX = (time * 26) % step;
      const offY = (time * 14) % step;
      ctx.beginPath();
      for (let x = -step + offX; x < w; x += step) {
        ctx.moveTo(x, 0); ctx.lineTo(x, h);
      }
      for (let y = -step + offY; y < h; y += step) {
        ctx.moveTo(0, y); ctx.lineTo(w, y);
      }
      ctx.stroke();

      // Barrido luminoso diagonal sutil
      const scanX = ((time * 240) % (w + 500)) - 250;
      const scanGrad = ctx.createLinearGradient(scanX, 0, scanX + 220, 0);
      scanGrad.addColorStop(0, 'transparent');
      scanGrad.addColorStop(0.5, accentCol + '14');
      scanGrad.addColorStop(1, 'transparent');
      ctx.globalAlpha = 1;
      ctx.fillStyle = scanGrad;
      ctx.fillRect(scanX, 0, 220, h);
      ctx.restore();
    },

    drawParticles(ctx, w, h, time, color, count = 24) {
      ctx.save();
      ctx.fillStyle = color;
      for (let i = 0; i < count; i++) {
        const seed = i * 137.5;
        const speed = 18 + (i % 5) * 11;
        const x = ((seed * 3.1 + time * speed) % (w + 40)) - 20;
        const y = ((seed * 1.7 + Math.sin(time * 1.6 + i) * 28) % (h - 140)) + 80;
        const r = 1.6 + (i % 3) * 1.3;
        ctx.globalAlpha = 0.16 + 0.25 * (0.5 + 0.5 * Math.sin(time * 3 + i));
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    },

    drawCard(ctx, x, y, w, h, opts = {}) {
      const {
        bg = 'rgba(15, 23, 42, 0.84)',
        border = '#38BDF8',
        headerBg = null,
        headerText = '',
        headerColor = '#0F172A',
        radius = 16,
        glow = false
      } = opts;
      ctx.save();
      if (glow) {
        ctx.shadowColor = border;
        ctx.shadowBlur = 18;
      }
      G.roundRectPath(ctx, x, y, w, h, radius);
      ctx.fillStyle = bg;
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = border;
      ctx.stroke();

      if (headerBg && headerText) {
        ctx.save();
        G.roundRectPath(ctx, x, y, w, h, radius);
        ctx.clip();
        ctx.fillStyle = headerBg;
        ctx.fillRect(x, y, w, 40);
        ctx.fillStyle = headerColor;
        ctx.font = 'bold 16px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(headerText, x + w / 2, y + 20);
        ctx.restore();
      }
      ctx.restore();
    },

    drawFlowArrow(ctx, x1, y1, x2, y2, time, color = '#38BDF8', speed = 1.8) {
      ctx.save();
      ctx.strokeStyle = color + '66';
      ctx.lineWidth = 4;
      ctx.setLineDash([8, 6]);
      ctx.lineDashOffset = -time * 55;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Punta de flecha
      const angle = Math.atan2(y2 - y1, x2 - x1);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x2, y2);
      ctx.lineTo(x2 - 14 * Math.cos(angle - 0.42), y2 - 14 * Math.sin(angle - 0.42));
      ctx.lineTo(x2 - 14 * Math.cos(angle + 0.42), y2 - 14 * Math.sin(angle + 0.42));
      ctx.closePath();
      ctx.fill();

      // Pulso viajero luminoso
      const t = (time * speed) % 1;
      const px = G.lerp(x1, x2, t);
      const py = G.lerp(y1, y2, t);
      ctx.shadowColor = color;
      ctx.shadowBlur = 14;
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(px, py, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    },

    drawPacket(ctx, x, y, color, label, size = 34) {
      ctx.save();
      ctx.shadowColor = color;
      ctx.shadowBlur = 14;
      G.roundRectPath(ctx, x - size * 0.72, y - size * 0.45, size * 1.44, size * 0.9, 8);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#FFFFFF';
      ctx.stroke();
      if (label) {
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#0F172A';
        ctx.font = 'bold 13px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, x, y);
      }
      ctx.restore();
    },

    drawChip(ctx, cx, cy, size, title, subtitle, time, accent = '#38BDF8') {
      ctx.save();
      const half = size / 2;
      const pinLen = 18;
      const pinCount = 6;
      const pulse = 0.6 + 0.4 * Math.sin(time * 5);

      // Pines metálicos alrededor
      ctx.fillStyle = '#FACC15';
      for (let i = 0; i < pinCount; i++) {
        const offset = -half + (size / (pinCount + 1)) * (i + 1);
        ctx.fillRect(cx + offset - 4, cy - half - pinLen, 8, pinLen);
        ctx.fillRect(cx + offset - 4, cy + half, 8, pinLen);
        ctx.fillRect(cx - half - pinLen, cy + offset - 4, pinLen, 8);
        ctx.fillRect(cx + half, cy + offset - 4, pinLen, 8);
      }

      ctx.shadowColor = accent;
      ctx.shadowBlur = 22 * pulse;
      G.roundRectPath(ctx, cx - half, cy - half, size, size, 16);
      ctx.fillStyle = '#0F172A';
      ctx.fill();
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = accent;
      ctx.stroke();

      // Núcleo interno animado (die)
      const die = size * 0.62;
      G.roundRectPath(ctx, cx - die / 2, cy - die / 2, die, die, 10);
      ctx.fillStyle = '#1E293B';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#94A3B8';
      ctx.stroke();

      ctx.shadowBlur = 0;
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `bold ${Math.round(size * 0.16)}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(title, cx, cy - 10);
      if (subtitle) {
        ctx.fillStyle = accent;
        ctx.font = `bold ${Math.round(size * 0.105)}px monospace`;
        ctx.fillText(subtitle, cx, cy + 18);
      }
      ctx.restore();
    },

    drawMeter(ctx, x, y, w, h, pct, color, label, valText) {
      ctx.save();
      if (label) {
        ctx.fillStyle = '#E2E8F0';
        ctx.font = 'bold 16px system-ui, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(label, x, y - 9);
      }
      if (valText) {
        ctx.fillStyle = color;
        ctx.font = 'bold 16px monospace';
        ctx.textAlign = 'right';
        ctx.fillText(valText, x + w, y - 9);
      }
      G.roundRectPath(ctx, x, y, w, h, h / 2);
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.fill();
      const fillW = Math.max(h, w * G.clamp01(pct));
      G.roundRectPath(ctx, x, y, fillW, h, h / 2);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.restore();
    },

    drawWave(ctx, x, y, w, amp, time, color, freq = 0.04, speed = 8) {
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = 3.5;
      ctx.shadowColor = color;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      for (let i = 0; i <= w; i += 6) {
        const py = y + Math.sin(i * freq - time * speed) * amp * Math.sin((i / w) * Math.PI);
        if (i === 0) ctx.moveTo(x + i, py);
        else ctx.lineTo(x + i, py);
      }
      ctx.stroke();
      ctx.restore();
    },

    drawTopHUD(ctx, title, subline, progress, w, accent = '#FFE247', sceneIdx = 0, totalScenes = 6) {
      ctx.save();
      const enter = G.easeOutCubic(Math.min(1, progress * 4.5));
      ctx.globalAlpha = enter;

      // Encabezado central
      ctx.fillStyle = '#F8FAFC';
      ctx.font = '800 32px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(title, w / 2, 74 - (1 - enter) * 14);

      if (subline) {
        ctx.fillStyle = accent;
        ctx.font = '700 17px system-ui, sans-serif';
        ctx.fillText(subline, w / 2, 104 - (1 - enter) * 10);
      }

      // Indicador de escenas en esquina superior derecha
      const dotR = 6;
      const startX = w - 36 - (totalScenes - 1) * 20;
      for (let i = 0; i < totalScenes; i++) {
        ctx.beginPath();
        ctx.arc(startX + i * 20, 32, i === sceneIdx ? dotR + 1.5 : dotR - 1, 0, Math.PI * 2);
        ctx.fillStyle = i < sceneIdx ? '#4ADE80' : (i === sceneIdx ? accent : 'rgba(255,255,255,0.28)');
        ctx.fill();
      }
      ctx.restore();
    },

    drawBottomFacts(ctx, facts, w, h, progress, accent = '#38BDF8') {
      if (!facts || !facts.length) return;
      ctx.save();
      const count = Math.min(3, facts.length);
      const pillW = 360;
      const gap = 24;
      const totalW = count * pillW + (count - 1) * gap;
      const startX = (w - totalW) / 2;
      const y = h - 78;

      for (let i = 0; i < count; i++) {
        const delay = i * 0.14;
        const p = G.easeOutBack(Math.max(0, (progress - delay) * 3.2));
        if (p <= 0.02) continue;
        const px = startX + i * (pillW + gap);
        const py = y + (1 - p) * 24;
        ctx.globalAlpha = G.clamp01(p);
        G.roundRectPath(ctx, px, py, pillW, 48, 12);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = accent;
        ctx.stroke();

        ctx.fillStyle = '#F8FAFC';
        ctx.font = 'bold 16px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(facts[i], px + pillW / 2, py + 24);
      }
      ctx.restore();
    }
  };

  // =========================================================================
  // CONTENIDO Y ANIMACIONES DE LAS 6 CÁPSULAS (36 ESCENAS RICAS Y ÁGILES)
  // =========================================================================
  const CAPSULES_DATA = {
    'capsule-1': {
      id: 'capsule-1',
      topic: 'historia',
      title: 'De los Tubos de Vacío al Bolsillo',
      subtitle: 'Hitos clave, escala nanométrica y explosión exponencial del cómputo',
      icon: '🏛️',
      totalDuration: 33,
      scenes: [
        {
          start: 0, end: 5.5,
          badge: '1 · Orígenes Mecánicos y Ada Lovelace',
          text: 'Todo comenzó con herramientas como el ábaco y la Máquina Analítica de Babbage en 1837. Allí, Ada Lovelace escribió el primer algoritmo pensado para ejecutarse en una máquina programable.',
          facts: ['🧮 Ábaco: cálculo posicional', '⚙️ Babbage 1837: memoria + ALU', '👩‍💻 Ada Lovelace: primer algoritmo'],
          draw(ctx, progress, time, w, h) {
            G.drawStudioBg(ctx, w, h, time, '#182428', '#0D1518', '#FACC15', '#F59E0B');
            G.drawParticles(ctx, w, h, time, '#FDE047', 22);
            G.drawTopHUD(ctx, 'Del Ábaco a la Máquina Programable', 'El nacimiento de la lógica algorítmica (Siglo XIX)', progress, w, '#FDE047', 0, 6);

            // Ábaco animado a la izquierda
            G.drawCard(ctx, 110, 155, 310, 420, { border: '#F59E0B', headerBg: '#F59E0B', headerText: 'ÁBACO · 2400 a.C.' });
            for (let r = 0; r < 5; r++) {
              const ry = 235 + r * 62;
              ctx.strokeStyle = '#94A3B8';
              ctx.lineWidth = 4;
              ctx.beginPath(); ctx.moveTo(140, ry); ctx.lineTo(390, ry); ctx.stroke();
              for (let b = 0; b < 4; b++) {
                const slide = Math.sin(time * 3 + r * 0.9 + b) * 14;
                const bx = 175 + b * 48 + slide;
                ctx.fillStyle = b % 2 === 0 ? '#FBBF24' : '#FB923C';
                ctx.beginPath(); ctx.arc(bx, ry, 13, 0, Math.PI * 2); ctx.fill();
              }
            }

            G.drawFlowArrow(ctx, 435, 365, 535, 365, time, '#FDE047', 1.6);

            // Engranajes de Babbage + tarjeta perforada de Ada
            G.drawCard(ctx, 550, 155, 620, 420, { border: '#FDE047', headerBg: '#FDE047', headerText: 'MÁQUINA ANALÍTICA & ADA LOVELACE (1843)', glow: true });
            const drawGear = (gx, gy, radius, teeth, dir, col) => {
              ctx.save();
              ctx.translate(gx, gy);
              ctx.rotate(time * dir);
              ctx.fillStyle = col;
              ctx.beginPath(); ctx.arc(0, 0, radius, 0, Math.PI * 2); ctx.fill();
              for (let t = 0; t < teeth; t++) {
                ctx.rotate((Math.PI * 2) / teeth);
                ctx.fillRect(-7, -radius - 11, 14, 15);
              }
              ctx.fillStyle = '#0F172A';
              ctx.beginPath(); ctx.arc(0, 0, radius * 0.36, 0, Math.PI * 2); ctx.fill();
              ctx.restore();
            };
            drawGear(690, 325, 58, 10, 1.3, '#F59E0B');
            drawGear(790, 420, 44, 8, -1.7, '#FBBF24');

            // Tarjeta perforada animada
            G.drawCard(ctx, 880, 235, 255, 280, { bg: '#FFFBEB', border: '#D97706', radius: 10 });
            ctx.fillStyle = '#78350F';
            ctx.font = 'bold 16px monospace';
            ctx.textAlign = 'center';
            ctx.fillText('NOTA G · ALGORITMO', 1007, 265);
            for (let row = 0; row < 6; row++) {
              for (let col = 0; col < 5; col++) {
                const active = ((row + col + Math.floor(time * 2)) % 3) === 0;
                ctx.fillStyle = active ? '#1E293B' : '#FDE68A';
                ctx.fillRect(915 + col * 38, 290 + row * 34, 24, 16);
              }
            }
            G.drawBottomFacts(ctx, this.facts, w, h, progress, '#FDE047');
          }
        },
        {
          start: 5.5, end: 11,
          badge: '2 · 1945: ENIAC y Tubos de Vacío',
          text: 'En 1945 llegó ENIAC, la primera computadora electrónica de propósito general. Usaba 18,000 tubos de vacío como interruptores eléctricos, ocupaba un salón entero y ejecutaba 5,000 sumas por segundo.',
          facts: ['⚡ 18,000 tubos de vacío', '🏢 30 toneladas · 150 kW', '⏱️ 5,000 sumas por segundo'],
          draw(ctx, progress, time, w, h) {
            G.drawStudioBg(ctx, w, h, time, '#1F1B18', '#0F1419', '#FB923C', '#F97316');
            G.drawParticles(ctx, w, h, time, '#FDBA74', 24);
            G.drawTopHUD(ctx, 'ENIAC (1945): Computación sin Engranajes', 'Del movimiento mecánico a pulsos eléctricos de alta velocidad', progress, w, '#FB923C', 1, 6);

            // Gabinetes ENIAC + 6 tubos de vacío brillando
            G.drawCard(ctx, 90, 150, 720, 425, { border: '#FB923C', headerBg: '#FB923C', headerText: 'BASTIDORES DE VÁLVULAS TERMOIÓNICAS', glow: true });
            for (let i = 0; i < 6; i++) {
              const bx = 135 + i * 108;
              const by = 240;
              const isLit = Math.sin(time * 9 + i * 1.4) > -0.15;
              G.roundRectPath(ctx, bx, by, 72, 165, 28);
              ctx.fillStyle = isLit ? 'rgba(255, 190, 90, 0.28)' : 'rgba(148,163,184,0.12)';
              ctx.fill();
              ctx.lineWidth = 3;
              ctx.strokeStyle = isLit ? '#FBBF24' : '#64748B';
              ctx.stroke();

              // Filamento incandescente
              ctx.fillStyle = isLit ? '#FDE047' : '#475569';
              ctx.beginPath(); ctx.arc(bx + 36, by + 95, isLit ? 12 : 7, 0, Math.PI * 2); ctx.fill();
              ctx.fillStyle = '#E2E8F0';
              ctx.font = 'bold 14px monospace';
              ctx.textAlign = 'center';
              ctx.fillText(isLit ? 'BIT 1' : 'BIT 0', bx + 36, by + 195);
            }

            // Panel comparativo lateral
            G.drawCard(ctx, 845, 150, 345, 425, { border: '#F59E0B', headerBg: '#F59E0B', headerText: 'IMPACTO HISTÓRICO' });
            G.drawMeter(ctx, 875, 250, 285, 20, 0.92, '#F97316', 'Consumo eléctrico', '150,000 W');
            G.drawMeter(ctx, 875, 330, 285, 20, 0.85, '#FBBF24', 'Peso físico', '30 Ton.');
            G.drawMeter(ctx, 875, 410, 285, 20, 0.78, '#4ADE80', 'Velocidad vs humana', '1,000x');
            ctx.fillStyle = '#CBD5E1';
            ctx.font = '15px system-ui, sans-serif';
            ctx.textAlign = 'left';
            ctx.fillText('Reprogramar exigía recablear', 875, 480);
            ctx.fillText('paneles físicos enteros.', 875, 505);

            G.drawBottomFacts(ctx, this.facts, w, h, progress, '#FB923C');
          }
        },
        {
          start: 11, end: 16.5,
          badge: '3 · 1947: El Transistor de Silicio',
          text: 'El transistor, inventado en Bell Labs en 1947, reemplazó las frágiles válvulas de cristal por semiconductores sólidos diminutos. Generaba menos calor, casi no fallaba y abrió la puerta a la miniaturización.',
          facts: ['🔬 Semiconductor sólido', '🔋 1,000x menos energía', '❄️ Sin filamentos calientes'],
          draw(ctx, progress, time, w, h) {
            G.drawStudioBg(ctx, w, h, time, '#0B2436', '#091520', '#38BDF8', '#22D3EE');
            G.drawParticles(ctx, w, h, time, '#67E8F9', 26);
            G.drawTopHUD(ctx, '1947 · El Transistor Cambia las Reglas', 'Un interruptor microscópico sin partes frágiles ni calor extremo', progress, w, '#38BDF8', 2, 6);

            // Comparación tubo grande -> transistor diminuto -> chip
            G.drawCard(ctx, 110, 165, 300, 390, { border: '#F97316', headerBg: '#F97316', headerText: 'ANTES · VÁLVULA' });
            G.roundRectPath(ctx, 210, 235, 100, 210, 42);
            ctx.fillStyle = 'rgba(249,115,22,0.25)'; ctx.fill();
            ctx.strokeStyle = '#FB923C'; ctx.lineWidth = 3; ctx.stroke();
            ctx.fillStyle = '#FDBA74'; ctx.font = 'bold 17px system-ui, sans-serif'; ctx.textAlign = 'center';
            ctx.fillText('15 cm · Se quemaba', 260, 495);

            G.drawFlowArrow(ctx, 425, 360, 520, 360, time, '#38BDF8', 2.0);

            G.drawCard(ctx, 535, 165, 635, 390, { border: '#22D3EE', headerBg: '#22D3EE', headerText: 'TRANSISTOR DE ESTADO SÓLIDO (B · C · E)', glow: true });
            const cx = 745, cy = 360;
            const pulse = 0.5 + 0.5 * Math.sin(time * 6);
            ctx.fillStyle = '#0F172A';
            ctx.beginPath(); ctx.arc(cx, cy, 88, 0, Math.PI * 2); ctx.fill();
            ctx.lineWidth = 4; ctx.strokeStyle = '#38BDF8'; ctx.stroke();

            // Flujo de electrones Base -> Colector/Emisor
            for (let k = 0; k < 6; k++) {
              const ep = ((time * 1.4 + k / 6) % 1);
              const ex = G.lerp(590, 900, ep);
              ctx.fillStyle = '#4ADE80';
              ctx.beginPath(); ctx.arc(ex, cy + Math.sin(ep * 8) * 14, 7, 0, Math.PI * 2); ctx.fill();
            }
            ctx.fillStyle = '#F8FAFC'; ctx.font = 'bold 20px monospace'; ctx.textAlign = 'center';
            ctx.fillText(`ESTADO: ${pulse > 0.45 ? 'CONDUCIENDO (1)' : 'CORTE (0)'}`, 980, 345);
            ctx.fillStyle = '#38BDF8'; ctx.font = 'bold 16px system-ui, sans-serif';
            ctx.fillText('Millones por segundo', 980, 385);

            G.drawBottomFacts(ctx, this.facts, w, h, progress, '#22D3EE');
          }
        },
        {
          start: 16.5, end: 22,
          badge: '4 · 1958-1971: Microchips y Ley de Moore',
          text: 'Al integrar miles de transistores en una sola oblea de silicio nació el circuito integrado y, en 1971, el microprocesador Intel 4004. La Ley de Moore duplicó la densidad de transistores cada dos años.',
          facts: ['🔲 1971: Intel 4004 (2,300 tr.)', '📈 Ley de Moore: ×2 cada 2 años', '🧠 CPU completa en 1 chip'],
          draw(ctx, progress, time, w, h) {
            G.drawStudioBg(ctx, w, h, time, '#171C3A', '#0B1020', '#818CF8', '#A78BFA');
            G.drawParticles(ctx, w, h, time, '#C4B5FD', 24);
            G.drawTopHUD(ctx, 'Circuito Integrado y Ley de Moore', 'De piezas sueltas a un cerebro completo de silicio en milímetros', progress, w, '#A78BFA', 3, 6);

            // Chip animado a la izquierda
            G.drawChip(ctx, 310, 355, 220, 'INTEL 4004', '2,300 -> 100B+ tr.', time, '#A78BFA');

            // Gráfica exponencial animada a la derecha
            G.drawCard(ctx, 510, 155, 670, 415, { border: '#818CF8', headerBg: '#818CF8', headerText: 'CRECIMIENTO EXPONENCIAL DE TRANSISTORES', glow: true });
            const gx = 570, gy = 505, gw = 560, gh = 260;
            ctx.strokeStyle = '#64748B'; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(gx, gy - gh); ctx.lineTo(gx, gy); ctx.lineTo(gx + gw, gy); ctx.stroke();

            const drawLimit = G.clamp01(progress * 1.35);
            ctx.strokeStyle = '#4ADE80'; ctx.lineWidth = 5;
            ctx.beginPath();
            for (let i = 0; i <= 40 * drawLimit; i++) {
              const t = i / 40;
              const px = gx + t * gw;
              const py = gy - Math.pow(t, 2.6) * (gh - 25);
              if (i === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.stroke();

            const milestones = [
              { t: 0.12, lbl: '1971\n2.3K' },
              { t: 0.45, lbl: '1995\n5.5M' },
              { t: 0.78, lbl: '2015\n5B' },
              { t: 0.96, lbl: 'HOY\n100B+' }
            ];
            milestones.forEach(m => {
              if (drawLimit >= m.t) {
                const mx = gx + m.t * gw;
                const my = gy - Math.pow(m.t, 2.6) * (gh - 25);
                ctx.fillStyle = '#FDE047';
                ctx.beginPath(); ctx.arc(mx, my, 8, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = '#F8FAFC'; ctx.font = 'bold 14px monospace'; ctx.textAlign = 'center';
                ctx.fillText(m.lbl.split('\n')[0], mx, my - 26);
                ctx.fillStyle = '#4ADE80';
                ctx.fillText(m.lbl.split('\n')[1], mx, my - 10);
              }
            });

            G.drawBottomFacts(ctx, this.facts, w, h, progress, '#A78BFA');
          }
        },
        {
          start: 22, end: 27.5,
          badge: '5 · 1980-1995: PC, Interfaz Gráfica y Web',
          text: 'Las computadoras llegaron al hogar con pantallas gráficas, ventanas y ratón. En 1989 Tim Berners-Lee creó la World Wide Web sobre Internet, conectando documentos y personas en todo el planeta.',
          facts: ['🖥️ PC personal en hogares', '🖱️ GUI: ventanas e iconos', '🌐 1989: HTML, URL y HTTP'],
          draw(ctx, progress, time, w, h) {
            G.drawStudioBg(ctx, w, h, time, '#0F2E2A', '#071717', '#34D399', '#10B981');
            G.drawParticles(ctx, w, h, time, '#6EE7B7', 22);
            G.drawTopHUD(ctx, 'Computadora Personal y World Wide Web', 'Cuando la informática salió de los laboratorios hacia cada escritorio', progress, w, '#34D399', 4, 6);

            // Monitor GUI animado
            G.drawCard(ctx, 110, 160, 480, 390, { border: '#34D399', headerBg: '#34D399', headerText: 'INTERFAZ GRÁFICA (GUI)', glow: true });
            G.drawCard(ctx, 145, 225, 250, 175, { bg: '#1E293B', border: '#60A5FA', headerBg: '#3B82F6', headerText: 'Explorador', headerColor: '#FFF' });
            G.drawCard(ctx, 310, 295, 240, 175, { bg: '#0F172A', border: '#FACC15', headerBg: '#FACC15', headerText: 'Editor.txt' });
            // Cursor móvil
            const curX = 250 + Math.sin(time * 2.5) * 90;
            const curY = 340 + Math.cos(time * 3) * 55;
            ctx.fillStyle = '#FFFFFF';
            ctx.beginPath(); ctx.moveTo(curX, curY); ctx.lineTo(curX + 20, curY + 10); ctx.lineTo(curX + 9, curY + 22); ctx.closePath(); ctx.fill();

            G.drawFlowArrow(ctx, 605, 355, 695, 355, time, '#34D399', 2.2);

            // Red Mundial WWW
            G.drawCard(ctx, 710, 160, 460, 390, { border: '#38BDF8', headerBg: '#38BDF8', headerText: 'WORLD WIDE WEB (HTTP)', glow: true });
            const gcx = 940, gcy = 375;
            ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 2.5;
            ctx.beginPath(); ctx.arc(gcx, gcy, 110, 0, Math.PI * 2); ctx.stroke();
            ctx.beginPath(); ctx.ellipse(gcx, gcy, 52, 110, 0, 0, Math.PI * 2); ctx.stroke();
            ctx.beginPath(); ctx.ellipse(gcx, gcy, 110, 42, 0, 0, Math.PI * 2); ctx.stroke();

            for (let n = 0; n < 5; n++) {
              const ang = time * 1.1 + (n * Math.PI * 2) / 5;
              const nx = gcx + Math.cos(ang) * 110;
              const ny = gcy + Math.sin(ang) * 110;
              ctx.fillStyle = '#FDE047';
              ctx.beginPath(); ctx.arc(nx, ny, 9, 0, Math.PI * 2); ctx.fill();
            }
            ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 20px monospace'; ctx.textAlign = 'center';
            ctx.fillText('http://tiquest.edu', gcx, 232);

            G.drawBottomFacts(ctx, this.facts, w, h, progress, '#34D399');
          }
        },
        {
          start: 27.5, end: 33,
          badge: '6 · Hoy: Smartphones, Nube e IA',
          text: 'Tu celular procesa millones de veces más rápido que la computadora del Apolo 11 gracias a chips de 3 nanómetros. Hoy colaboran sensores móviles, centros de datos en la nube e inteligencia artificial.',
          facts: ['📱 Chips de 3 nanómetros', '☁️ Nube elástica global', '🤖 IA acelerada por GPU/NPU'],
          draw(ctx, progress, time, w, h) {
            G.drawStudioBg(ctx, w, h, time, '#0F1B33', '#1C1036', '#38BDF8', '#C084FC');
            G.drawParticles(ctx, w, h, time, '#E879F9', 28);
            G.drawTopHUD(ctx, 'Era Moderna: Bolsillo, Nube e IA', 'Más poder en tu mano que toda la NASA de 1969 conectada a la nube', progress, w, '#E879F9', 5, 6);

            // Smartphone
            G.drawCard(ctx, 130, 175, 210, 360, { border: '#38BDF8', headerBg: '#38BDF8', headerText: 'SMARTPHONE 3nm', glow: true });
            ctx.fillStyle = '#67E8F9'; ctx.font = 'bold 26px monospace'; ctx.textAlign = 'center';
            ctx.fillText('15B+ tr.', 235, 315);
            ctx.fillStyle = '#CBD5E1'; ctx.font = '16px system-ui, sans-serif';
            ctx.fillText('CPU + GPU + NPU', 235, 355);
            G.drawWave(ctx, 160, 440, 150, 24, time, '#38BDF8');

            G.drawFlowArrow(ctx, 360, 355, 470, 355, time, '#C084FC', 2.4);

            // Nube distribuida
            G.drawCard(ctx, 490, 175, 300, 360, { border: '#C084FC', headerBg: '#C084FC', headerText: 'NUBE GLOBAL', glow: true });
            for (let r = 0; r < 3; r++) {
              G.drawCard(ctx, 530, 245 + r * 88, 220, 66, { bg: '#1E1B4B', border: '#818CF8', radius: 10 });
              const blink = Math.sin(time * 7 + r * 2) > 0;
              ctx.fillStyle = blink ? '#4ADE80' : '#38BDF8';
              ctx.beginPath(); ctx.arc(556, 278 + r * 88, 7, 0, Math.PI * 2); ctx.fill();
              ctx.fillStyle = '#F8FAFC'; ctx.font = 'bold 16px monospace'; ctx.textAlign = 'left';
              ctx.fillText(`Cluster ${r + 1} · Activo`, 575, 283 + r * 88);
            }

            G.drawFlowArrow(ctx, 810, 355, 915, 355, time, '#4ADE80', 2.4);

            // Red Neuronal IA animada
            G.drawCard(ctx, 935, 175, 240, 360, { border: '#4ADE80', headerBg: '#4ADE80', headerText: 'MOTOR IA', glow: true });
            const pts = [[985, 275], [985, 355], [985, 435], [1055, 315], [1055, 395], [1125, 355]];
            ctx.strokeStyle = 'rgba(74,222,128,0.45)'; ctx.lineWidth = 2;
            for (let a = 0; a < 3; a++) for (let b = 3; b < 5; b++) {
              ctx.beginPath(); ctx.moveTo(pts[a][0], pts[a][1]); ctx.lineTo(pts[b][0], pts[b][1]); ctx.stroke();
            }
            for (let b = 3; b < 5; b++) {
              ctx.beginPath(); ctx.moveTo(pts[b][0], pts[b][1]); ctx.lineTo(pts[5][0], pts[5][1]); ctx.stroke();
            }
            pts.forEach((p, idx) => {
              const g = 0.5 + 0.5 * Math.sin(time * 6 + idx);
              ctx.fillStyle = g > 0.5 ? '#4ADE80' : '#FDE047';
              ctx.beginPath(); ctx.arc(p[0], p[1], 11, 0, Math.PI * 2); ctx.fill();
            });

            G.drawBottomFacts(ctx, this.facts, w, h, progress, '#E879F9');
          }
        }
      ]
    },

    'capsule-4': {
      id: 'capsule-4',
      topic: 'hardware',
      title: 'Dentro del PC: CPU, RAM, GPU y SSD',
      subtitle: 'Arquitectura interna, velocidades reales y equilibrio energético del equipo',
      icon: '🖥️',
      totalDuration: 33,
      scenes: [
        {
          start: 0, end: 5.5,
          badge: '1 · Motherboard, Socket y Buses PCIe',
          text: 'La placa base es el sistema nervioso del computador: une la CPU mediante el socket, alimenta el chip con fases VRM estables y transporta gigabytes por segundo por carriles de cobre PCI Express.',
          facts: ['🧩 Socket LGA / AM5', '⚡ VRM regula voltajes a ~1.2V', '🛣️ Buses PCIe x16 de 64 GB/s'],
          draw(ctx, progress, time, w, h) {
            G.drawStudioBg(ctx, w, h, time, '#0E2420', '#091513', '#10B981', '#34D399');
            G.drawParticles(ctx, w, h, time, '#6EE7B7', 22);
            G.drawTopHUD(ctx, 'La Placa Base: Autopista Eléctrica del PC', 'Pistas sincronizadas al nanosegundo conectan cada subsistema', progress, w, '#34D399', 0, 6);

            G.drawCard(ctx, 130, 150, 1020, 425, { bg: '#064E3B', border: '#34D399', headerBg: '#10B981', headerText: 'MOTHERBOARD ATX · BUSES DE ALTA VELOCIDAD', glow: true });
            G.drawChip(ctx, 430, 340, 155, 'SOCKET CPU', 'VRM + Clock', time, '#FACC15');

            // Zócalos RAM
            for (let i = 0; i < 4; i++) {
              ctx.fillStyle = i % 2 === 0 ? '#38BDF8' : '#1E293B';
              ctx.fillRect(610 + i * 26, 225, 16, 210);
              ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 1.5; ctx.strokeRect(610 + i * 26, 225, 16, 210);
            }
            ctx.fillStyle = '#E2E8F0'; ctx.font = 'bold 15px monospace'; ctx.textAlign = 'center';
            ctx.fillText('DIMM DDR5', 660, 465);

            // Ranura PCIe y señal viajera
            ctx.fillStyle = '#0F172A'; ctx.fillRect(260, 490, 480, 30);
            ctx.strokeStyle = '#FACC15'; ctx.strokeRect(260, 490, 480, 30);
            G.drawFlowArrow(ctx, 515, 340, 605, 340, time, '#38BDF8', 2.4);
            G.drawFlowArrow(ctx, 430, 425, 430, 488, time, '#FACC15', 2.4);

            // Chipset PCH
            G.drawChip(ctx, 945, 420, 115, 'CHIPSET', 'USB/SATA', time, '#38BDF8');
            G.drawFlowArrow(ctx, 515, 385, 875, 420, time, '#4ADE80', 1.9);

            G.drawBottomFacts(ctx, this.facts, w, h, progress, '#34D399');
          }
        },
        {
          start: 5.5, end: 11,
          badge: '2 · CPU: Ciclo Fetch · Decode · Execute',
          text: 'Cada núcleo de la CPU ejecuta tres pasos por ciclo: busca la instrucción en caché, la decodifica en su unidad de control y la calcula en la ALU a más de 4 mil millones de ciclos por segundo.',
          facts: ['⚙️ Fetch → Decode → Execute', '⏱️ 4.5 GHz = 4.5B ciclos/s', '🚀 Caché L1/L2 en el mismo chip'],
          draw(ctx, progress, time, w, h) {
            G.drawStudioBg(ctx, w, h, time, '#0F1B35', '#090F1E', '#38BDF8', '#0EA5E9');
            G.drawParticles(ctx, w, h, time, '#7DD3FC', 26);
            G.drawTopHUD(ctx, 'El Procesador: Ciclo de Instrucción a GHz', 'Cómo convierte código binario en cálculos reales instante a instante', progress, w, '#38BDF8', 1, 6);

            const stages = [
              { title: '1. FETCH', sub: 'Lee instrucción desde Caché L1', code: 'LOAD R1, [0x4A]', col: '#38BDF8', x: 110 },
              { title: '2. DECODE', sub: 'Unidad de Control traduce opcode', code: 'OP: ADD R1 + R2', col: '#FACC15', x: 485 },
              { title: '3. EXECUTE', sub: 'La ALU realiza operación lógica', code: 'RESULT -> 101101', col: '#4ADE80', x: 860 }
            ];
            const activeIdx = Math.floor(time * 2.2) % 3;
            stages.forEach((st, idx) => {
              const isActive = idx === activeIdx;
              G.drawCard(ctx, st.x, 185, 310, 320, {
                bg: isActive ? 'rgba(30, 58, 95, 0.92)' : 'rgba(15, 23, 42, 0.72)',
                border: isActive ? st.col : '#475569',
                headerBg: st.col,
                headerText: st.title,
                glow: isActive
              });
              ctx.fillStyle = '#F8FAFC'; ctx.font = 'bold 17px system-ui, sans-serif'; ctx.textAlign = 'center';
              ctx.fillText(st.sub, st.x + 155, 275);
              G.roundRectPath(ctx, st.x + 30, 330, 250, 72, 10);
              ctx.fillStyle = '#0B1220'; ctx.fill();
              ctx.fillStyle = st.col; ctx.font = 'bold 20px monospace';
              ctx.fillText(st.code, st.x + 155, 372);
            });
            G.drawFlowArrow(ctx, 425, 345, 480, 345, time, '#FACC15', 2.8);
            G.drawFlowArrow(ctx, 800, 345, 855, 345, time, '#4ADE80', 2.8);

            G.drawBottomFacts(ctx, this.facts, w, h, progress, '#38BDF8');
          }
        },
        {
          start: 11, end: 16.5,
          badge: '3 · RAM vs Caché: La Jerarquía de Velocidad',
          text: 'La RAM es el escritorio ultrarrápido donde viven tus programas abiertos porque es cientos de veces más ágil que el disco. Activar dos módulos en Dual Channel duplica el ancho de banda hacia la CPU.',
          facts: ['⚡ Latencia RAM: ~60 nanoseg.', '👯 Dual Channel: doble carril', '🔌 Volátil: se limpia al apagar'],
          draw(ctx, progress, time, w, h) {
            G.drawStudioBg(ctx, w, h, time, '#1E1B3A', '#0D0C1D', '#A78BFA', '#38BDF8');
            G.drawParticles(ctx, w, h, time, '#A5F3FC', 22);
            G.drawTopHUD(ctx, 'Memoria RAM: Escritorio Activo del Sistema', 'Sin suficiente RAM, el PC recurre al disco lento y se congela', progress, w, '#38BDF8', 2, 6);

            // Módulos RAM Dual Channel
            [0, 1].forEach(idx => {
              const x = 130 + idx * 175;
              const fillPct = 0.45 + 0.45 * Math.abs(Math.sin(time * 2.2 + idx));
              G.drawCard(ctx, x, 175, 130, 355, { border: '#38BDF8', headerBg: '#38BDF8', headerText: `CANAL ${idx === 0 ? 'A' : 'B'}`, glow: true });
              for (let c = 0; c < 6; c++) {
                ctx.fillStyle = c / 6 < fillPct ? '#4ADE80' : '#1E293B';
                ctx.fillRect(x + 22, 235 + c * 46, 86, 32);
              }
            });

            G.drawFlowArrow(ctx, 455, 350, 555, 350, time, '#4ADE80', 2.5);

            // Comparativa visual de velocidades
            G.drawCard(ctx, 575, 175, 585, 355, { border: '#A78BFA', headerBg: '#A78BFA', headerText: 'ANCHO DE BANDA COMPARADO' });
            G.drawMeter(ctx, 610, 265, 515, 24, 0.98, '#FACC15', 'Caché L1 dentro de CPU', '1,000+ GB/s');
            G.drawMeter(ctx, 610, 345, 515, 24, 0.72, '#38BDF8', 'RAM DDR5 Dual Channel', '80 GB/s');
            G.drawMeter(ctx, 610, 425, 515, 24, 0.24, '#34D399', 'SSD NVMe Gen4', '7 GB/s');
            G.drawMeter(ctx, 610, 492, 515, 18, 0.05, '#FB7185', 'Disco Mecánico HDD', '0.15 GB/s');

            G.drawBottomFacts(ctx, this.facts, w, h, progress, '#A78BFA');
          }
        },
        {
          start: 16.5, end: 22,
          badge: '4 · GPU vs CPU: El Poder del Paralelismo',
          text: 'Mientras la CPU tiene pocos núcleos muy complejos para decisiones secuenciales, la GPU reúne miles de núcleos pequeños trabajando en paralelo para dibujar millones de píxeles o entrenar redes neuronales.',
          facts: ['🧠 CPU: 8-16 núcleos rápidos', '🎨 GPU: 3,000+ núcleos paralelos', '🎮 Rasterizado 3D, video e IA'],
          draw(ctx, progress, time, w, h) {
            G.drawStudioBg(ctx, w, h, time, '#231333', '#0D0A19', '#E879F9', '#C084FC');
            G.drawParticles(ctx, w, h, time, '#F0ABFC', 24);
            G.drawTopHUD(ctx, 'CPU vs GPU: Pocos Genios vs Miles de Obreros', 'Por qué necesitas tarjeta gráfica dedicada para 3D, edición e IA', progress, w, '#E879F9', 3, 6);

            // Lado CPU (8 núcleos grandes)
            G.drawCard(ctx, 110, 165, 480, 385, { border: '#38BDF8', headerBg: '#38BDF8', headerText: 'CPU · 8 NÚCLEOS SECUENCIALES' });
            for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) {
              const active = ((r * 4 + c) === Math.floor(time * 8) % 8);
              G.roundRectPath(ctx, 150 + c * 102, 245 + r * 115, 86, 86, 12);
              ctx.fillStyle = active ? '#38BDF8' : '#1E293B'; ctx.fill();
              ctx.strokeStyle = '#7DD3FC'; ctx.lineWidth = 2; ctx.stroke();
            }
            ctx.fillStyle = '#CBD5E1'; ctx.font = 'bold 16px system-ui, sans-serif'; ctx.textAlign = 'center';
            ctx.fillText('Lógica compleja, sistema y navegación', 350, 505);

            // Lado GPU (48 micro-núcleos iluminados en oleada)
            G.drawCard(ctx, 640, 165, 530, 385, { border: '#E879F9', headerBg: '#E879F9', headerText: 'GPU · MILES DE NÚCLEOS EN PARALELO', glow: true });
            for (let r = 0; r < 6; r++) for (let c = 0; c < 10; c++) {
              const wave = Math.sin(time * 7 - c * 0.4 - r * 0.5) > -0.2;
              ctx.fillStyle = wave ? '#4ADE80' : '#A855F7';
              ctx.fillRect(678 + c * 46, 232 + r * 40, 34, 28);
            }
            ctx.fillStyle = '#F8FAFC'; ctx.font = 'bold 16px system-ui, sans-serif';
            ctx.fillText('Píxeles, física 3D, render e IA simultánea', 905, 505);

            G.drawBottomFacts(ctx, this.facts, w, h, progress, '#E879F9');
          }
        },
        {
          start: 22, end: 27.5,
          badge: '5 · SSD NVMe vs HDD: Almacenamiento Persistente',
          text: 'Al apagar el equipo, tus datos siguen vivos en chips de memoria Flash NAND sin piezas móviles. Un SSD NVMe M.2 conectado directo por PCIe supera hasta 40 veces la velocidad de un disco magnético giratorio.',
          facts: ['💾 NAND Flash no volátil', '⚡ NVMe: hasta 7,000 MB/s', '💿 Sin agujas ni discos girando'],
          draw(ctx, progress, time, w, h) {
            G.drawStudioBg(ctx, w, h, time, '#102A28', '#081414', '#2DD4BF', '#14B8A6');
            G.drawParticles(ctx, w, h, time, '#5EEAD4', 22);
            G.drawTopHUD(ctx, 'Almacenamiento Permanente: HDD vs SSD NVMe', 'Por qué tu sistema arranca en 8 segundos con estado sólido', progress, w, '#2DD4BF', 4, 6);

            // Disco HDD girando lento
            G.drawCard(ctx, 110, 165, 440, 385, { border: '#94A3B8', headerBg: '#64748B', headerText: 'DISCO MECÁNICO (HDD · 150 MB/s)', headerColor: '#FFF' });
            ctx.save();
            ctx.translate(330, 355);
            ctx.rotate(time * 2.5);
            ctx.fillStyle = '#CBD5E1'; ctx.beginPath(); ctx.arc(0, 0, 105, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#334155'; ctx.beginPath(); ctx.arc(0, 0, 28, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = '#475569'; ctx.lineWidth = 4;
            ctx.beginPath(); ctx.moveTo(0, -90); ctx.lineTo(0, -35); ctx.stroke();
            ctx.restore();
            // Brazo mecánico
            ctx.strokeStyle = '#F59E0B'; ctx.lineWidth = 8;
            ctx.beginPath(); ctx.moveTo(200, 480); ctx.lineTo(295 + Math.sin(time * 6) * 18, 375); ctx.stroke();

            // SSD NVMe M.2
            G.drawCard(ctx, 610, 165, 560, 385, { border: '#2DD4BF', headerBg: '#2DD4BF', headerText: 'SSD NVMe M.2 (HASTA 7,000 MB/s)', glow: true });
            G.roundRectPath(ctx, 675, 275, 430, 130, 12);
            ctx.fillStyle = '#0F172A'; ctx.fill();
            ctx.strokeStyle = '#2DD4BF'; ctx.lineWidth = 3; ctx.stroke();
            for (let k = 0; k < 4; k++) {
              G.roundRectPath(ctx, 705 + k * 95, 305, 75, 70, 8);
              ctx.fillStyle = '#1E293B'; ctx.fill();
              ctx.strokeStyle = '#4ADE80'; ctx.lineWidth = 2; ctx.stroke();
              ctx.fillStyle = '#4ADE80'; ctx.font = 'bold 14px monospace'; ctx.textAlign = 'center';
              ctx.fillText('NAND', 742 + k * 95, 345);
            }
            G.drawFlowArrow(ctx, 695, 455, 1090, 455, time, '#4ADE80', 3.4);

            G.drawBottomFacts(ctx, this.facts, w, h, progress, '#2DD4BF');
          }
        },
        {
          start: 27.5, end: 33,
          badge: '6 · Fuente PSU 80+ y Refrigeración Térmica',
          text: 'Una fuente PSU con certificación 80 Plus transforma la corriente alterna del enchufe en líneas limpias de 12V, 5V y 3.3V sin dañar los chips, mientras los ventiladores expulsan el calor acumulado.',
          facts: ['🔌 Convierte CA a 12V / 5V / 3.3V', '🏅 80 Plus evita pérdidas y picos', '❄️ Flujo de aire evita throttling'],
          draw(ctx, progress, time, w, h) {
            G.drawStudioBg(ctx, w, h, time, '#231D10', '#110E08', '#FACC15', '#F59E0B');
            G.drawParticles(ctx, w, h, time, '#FDE047', 22);
            G.drawTopHUD(ctx, 'Energía Segura y Control Térmico del PC', 'El voltaje limpio y el aire fresco garantizan años de vida útil', progress, w, '#FACC15', 5, 6);

            // Fuente PSU
            G.drawCard(ctx, 110, 170, 470, 380, { border: '#FACC15', headerBg: '#FACC15', headerText: 'FUENTE PSU · CERTIFICACIÓN 80 PLUS', glow: true });
            ctx.fillStyle = '#F8FAFC'; ctx.font = 'bold 22px monospace'; ctx.textAlign = 'center';
            ctx.fillText('ENTRADA: 110V-240V AC', 345, 255);
            G.drawFlowArrow(ctx, 345, 275, 345, 325, time, '#FACC15', 2.4);
            G.drawMeter(ctx, 155, 365, 380, 20, 0.92, '#4ADE80', 'Riel +12V (CPU & GPU)', '12.02 V');
            G.drawMeter(ctx, 155, 435, 380, 20, 0.88, '#38BDF8', 'Riel +5V / +3.3V (SSD)', '5.00 V');

            // Ventilador y flujo térmico animado
            G.drawCard(ctx, 640, 170, 530, 380, { border: '#38BDF8', headerBg: '#38BDF8', headerText: 'REFRIGERACIÓN Y FLUJO DE AIRE', glow: true });
            ctx.save();
            ctx.translate(820, 365);
            ctx.rotate(time * 7);
            for (let b = 0; b < 7; b++) {
              ctx.rotate((Math.PI * 2) / 7);
              ctx.fillStyle = '#38BDF8';
              G.roundRectPath(ctx, -10, -88, 20, 74, 8);
              ctx.fill();
            }
            ctx.fillStyle = '#0F172A'; ctx.beginPath(); ctx.arc(0, 0, 24, 0, Math.PI * 2); ctx.fill();
            ctx.restore();

            G.drawFlowArrow(ctx, 925, 305, 1130, 275, time, '#38BDF8', 2.5);
            G.drawFlowArrow(ctx, 925, 425, 1130, 395, time, '#FB7185', 2.5);
            ctx.fillStyle = '#E2E8F0'; ctx.font = 'bold 16px system-ui, sans-serif'; ctx.textAlign = 'left';
            ctx.fillText('Aire frío entra', 945, 265);
            ctx.fillStyle = '#FDA4AF';
            ctx.fillText('Calor expulsado', 945, 455);

            G.drawBottomFacts(ctx, this.facts, w, h, progress, '#FACC15');
          }
        }
      ]
    },

    'capsule-5': {
      id: 'capsule-5',
      topic: 'sistemas-operativos',
      title: 'Kernel, Procesos y Permisos del SO',
      subtitle: 'Desde el arranque UEFI hasta multitarea, memoria virtual y terminal',
      icon: '🐧',
      totalDuration: 33,
      scenes: [
        {
          start: 0, end: 5.5,
          badge: '1 · Del Botón de Encendido al Kernel',
          text: 'Al presionar el botón de encendido, el firmware UEFI revisa tu hardware con el test POST, lanza el gestor de arranque y carga el Kernel en memoria para tomar el control absoluto.',
          facts: ['⚡ UEFI verifica RAM y discos', '🚀 Bootloader (GRUB / WinBoot)', '🧠 Kernel gobierna el hardware'],
          draw(ctx, progress, time, w, h) {
            G.drawStudioBg(ctx, w, h, time, '#0F1D36', '#090F1E', '#38BDF8', '#0284C7');
            G.drawParticles(ctx, w, h, time, '#7DD3FC', 24);
            G.drawTopHUD(ctx, 'Secuencia de Arranque del Sistema Operativo', 'Cómo despierta una computadora desde cero en segundos', progress, w, '#38BDF8', 0, 6);

            const steps = [
              { lbl: '1. UEFI / BIOS', sub: 'Test POST hardware', col: '#FACC15', x: 100 },
              { lbl: '2. BOOTLOADER', sub: 'GRUB / BootMgr', col: '#38BDF8', x: 400 },
              { lbl: '3. KERNEL', sub: 'Núcleo en RAM', col: '#4ADE80', x: 700 },
              { lbl: '4. ESCRITORIO', sub: 'Servicios y GUI', col: '#C084FC', x: 1000 }
            ];
            const active = Math.floor(time * 2.2) % 4;
            steps.forEach((s, i) => {
              const on = i <= active;
              G.drawCard(ctx, s.x, 225, 220, 265, {
                border: on ? s.col : '#475569',
                headerBg: on ? s.col : '#334155',
                headerText: s.lbl,
                headerColor: on ? '#0F172A' : '#CBD5E1',
                glow: i === active
              });
              ctx.fillStyle = '#E2E8F0'; ctx.font = 'bold 17px system-ui, sans-serif'; ctx.textAlign = 'center';
              ctx.fillText(s.sub, s.x + 110, 355);
              ctx.fillStyle = on ? '#4ADE80' : '#64748B'; ctx.font = 'bold 15px monospace';
              ctx.fillText(on ? '✓ LISTO' : 'ESPERANDO...', s.x + 110, 425);
              if (i < 3) G.drawFlowArrow(ctx, s.x + 224, 355, s.x + 295, 355, time, s.col, 2.5);
            });

            G.drawBottomFacts(ctx, this.facts, w, h, progress, '#38BDF8');
          }
        },
        {
          start: 5.5, end: 11,
          badge: '2 · Planificador de CPU y Multitarea',
          text: 'Parece que escuchas música, navegas y compilas a la vez porque el planificador del Kernel asigna porciones de milisegundos de CPU a cada proceso con su identificador PID.',
          facts: ['⏱️ Time-slicing en milisegundos', '🆔 Cada app tiene un PID único', '⚖️ Prioridades en tiempo real'],
          draw(ctx, progress, time, w, h) {
            G.drawStudioBg(ctx, w, h, time, '#162038', '#0B1020', '#60A5FA', '#38BDF8');
            G.drawParticles(ctx, w, h, time, '#93C5FD', 22);
            G.drawTopHUD(ctx, 'Scheduler: El Director de Orquesta del CPU', 'Alterna decenas de procesos tan rápido que todo parece simultáneo', progress, w, '#60A5FA', 1, 6);

            const procs = [
              { pid: 'PID 1042 · Navegador Web', col: '#38BDF8' },
              { pid: 'PID 2088 · Audio / Música', col: '#4ADE80' },
              { pid: 'PID 3110 · Editor Código', col: '#FACC15' },
              { pid: 'PID 4095 · Antivirus / Red', col: '#C084FC' }
            ];
            const turn = Math.floor(time * 4.5) % 4;
            G.drawChip(ctx, 975, 355, 195, 'CPU CORE', procs[turn].pid.split('·')[1].trim(), time, procs[turn].col);

            procs.forEach((p, idx) => {
              const py = 185 + idx * 92;
              const isRun = idx === turn;
              G.drawCard(ctx, 110, py, 560, 74, {
                bg: isRun ? 'rgba(30, 58, 95, 0.92)' : 'rgba(15,23,42,0.75)',
                border: isRun ? p.col : '#475569',
                glow: isRun
              });
              ctx.fillStyle = p.col; ctx.font = 'bold 19px monospace'; ctx.textAlign = 'left';
              ctx.fillText(p.pid, 138, py + 43);
              ctx.fillStyle = isRun ? '#4ADE80' : '#94A3B8'; ctx.font = 'bold 15px monospace'; ctx.textAlign = 'right';
              ctx.fillText(isRun ? '▶ EJECUTANDO' : '⏸ EN COLA', 640, py + 43);
              if (isRun) G.drawFlowArrow(ctx, 680, py + 37, 855, 355, time, p.col, 3.0);
            });

            G.drawBottomFacts(ctx, this.facts, w, h, progress, '#60A5FA');
          }
        },
        {
          start: 11, end: 16.5,
          badge: '3 · Memoria Virtual y Aislamiento',
          text: 'Para evitar que una aplicación con fallos invada o dañe a otra, la unidad MMU del sistema asigna a cada programa su propia tabla de memoria virtual aislada y protege el espacio del Kernel.',
          facts: ['🧱 Sandboxes de memoria por app', '📄 Paginación en bloques de 4 KB', '💿 Swap como respaldo en SSD'],
          draw(ctx, progress, time, w, h) {
            G.drawStudioBg(ctx, w, h, time, '#112529', '#091316', '#34D399', '#10B981');
            G.drawParticles(ctx, w, h, time, '#6EE7B7', 22);
            G.drawTopHUD(ctx, 'Memoria Virtual: Cada App en su Búnker', 'La MMU traduce direcciones virtuales a RAM física con aislamiento total', progress, w, '#34D399', 2, 6);

            const boxes = [
              { title: 'APP A (Navegador)', addr: 'Virtual 0x1000 → Fís. 0x8F', col: '#38BDF8', x: 105 },
              { title: 'KERNEL PROTEGIDO', addr: 'Ring 0 · Acceso Exclusivo', col: '#F59E0B', x: 465 },
              { title: 'APP B (Juego / Editor)', addr: 'Virtual 0x1000 → Fís. 0x3C', col: '#4ADE80', x: 825 }
            ];
            boxes.forEach((b, i) => {
              G.drawCard(ctx, b.x, 185, 345, 345, { border: b.col, headerBg: b.col, headerText: b.title, glow: i === 1 });
              for (let r = 0; r < 4; r++) {
                const active = (Math.floor(time * 4 + i + r) % 3) === 0;
                ctx.fillStyle = active ? b.col + '55' : 'rgba(255,255,255,0.06)';
                ctx.fillRect(b.x + 35, 245 + r * 52, 275, 38);
                ctx.fillStyle = '#E2E8F0'; ctx.font = '15px monospace'; ctx.textAlign = 'center';
                ctx.fillText(`Página #${r + 1} (4 KB)`, b.x + 172, 270 + r * 52);
              }
              ctx.fillStyle = b.col; ctx.font = 'bold 15px monospace'; ctx.textAlign = 'center';
              ctx.fillText(b.addr, b.x + 172, 495);
            });

            G.drawBottomFacts(ctx, this.facts, w, h, progress, '#34D399');
          }
        },
        {
          start: 16.5, end: 22,
          badge: '4 · Drivers e Interrupciones de Hardware',
          text: 'Las aplicaciones no hablan directo con un teclado o GPU distinta de cada marca: envían llamadas al sistema y los drivers traducen esas órdenes al lenguaje eléctrico exacto de cada dispositivo.',
          facts: ['🔌 Driver = traductor de hardware', '🔔 IRQ interrumpe al pulsar tecla', '🛡️ Estándares evitan pantallas azules'],
          draw(ctx, progress, time, w, h) {
            G.drawStudioBg(ctx, w, h, time, '#1F1B33', '#0D0B18', '#C084FC', '#A855F7');
            G.drawParticles(ctx, w, h, time, '#D8B4FE', 22);
            G.drawTopHUD(ctx, 'Drivers: El Puente entre Software y Silicio', 'Un mismo código funciona en millones de marcas gracias al driver', progress, w, '#C084FC', 3, 6);

            G.drawCard(ctx, 100, 215, 290, 290, { border: '#38BDF8', headerBg: '#38BDF8', headerText: 'APLICACIÓN', glow: true });
            ctx.fillStyle = '#F8FAFC'; ctx.font = 'bold 20px monospace'; ctx.textAlign = 'center';
            ctx.fillText('guardarArchivo()', 245, 345);
            ctx.fillStyle = '#94A3B8'; ctx.font = '16px system-ui, sans-serif';
            ctx.fillText('No conoce el hardware', 245, 390);

            G.drawFlowArrow(ctx, 400, 360, 485, 360, time, '#38BDF8', 2.4);

            G.drawCard(ctx, 495, 215, 290, 290, { border: '#C084FC', headerBg: '#C084FC', headerText: 'KERNEL + DRIVER', glow: true });
            ctx.fillStyle = '#F8FAFC'; ctx.font = 'bold 20px monospace';
            ctx.fillText('HAL / Controlador', 640, 345);
            ctx.fillStyle = '#E9D5FF'; ctx.font = '16px system-ui, sans-serif';
            ctx.fillText('Traduce comandos + IRQ', 640, 390);

            G.drawFlowArrow(ctx, 795, 360, 880, 360, time, '#4ADE80', 2.4);

            G.drawCard(ctx, 890, 215, 290, 290, { border: '#4ADE80', headerBg: '#4ADE80', headerText: 'DISPOSITIVO FÍSICO' });
            ctx.fillStyle = '#F8FAFC'; ctx.font = 'bold 19px system-ui, sans-serif';
            ctx.fillText('🖱️ Teclado · GPU · Wi-Fi', 1035, 345);
            ctx.fillStyle = '#86EFAC'; ctx.font = '16px monospace';
            ctx.fillText('Señales 0V / 3.3V', 1035, 390);

            G.drawBottomFacts(ctx, this.facts, w, h, progress, '#C084FC');
          }
        },
        {
          start: 22, end: 27.5,
          badge: '5 · Sistema de Archivos: NTFS, ext4 y Permisos',
          text: 'El sistema de archivos organiza ceros y unos en carpetas jerárquicas, metadatos y bloques seguros como NTFS en Windows o ext4 en Linux, registrando en un diario para evitar pérdidas si se corta la luz.',
          facts: ['🌳 Árbol /home vs C:\\Users', '📓 Journaling evita corrupción', '🔐 rwx: leer, escribir, ejecutar'],
          draw(ctx, progress, time, w, h) {
            G.drawStudioBg(ctx, w, h, time, '#0E261E', '#07140F', '#4ADE80', '#22C55E');
            G.drawParticles(ctx, w, h, time, '#86EFAC', 22);
            G.drawTopHUD(ctx, 'Sistemas de Archivos y Permisos rwx', 'Cómo se ordenan y protegen tus carpetas sobre el SSD', progress, w, '#4ADE80', 4, 6);

            // Árbol jerárquico
            G.drawCard(ctx, 110, 165, 510, 385, { border: '#4ADE80', headerBg: '#4ADE80', headerText: 'ESTRUCTURA JERÁRQUICA (ext4 / NTFS)', glow: true });
            const nodes = [
              { x: 165, y: 245, t: '/  (Raíz del sistema)', c: '#FDE047' },
              { x: 215, y: 315, t: '├── /home/usuario', c: '#38BDF8' },
              { x: 265, y: 380, t: '├── notas_tiquest.pdf', c: '#F8FAFC' },
              { x: 265, y: 440, t: '└── app.py  [-rwxr-xr--]', c: '#4ADE80' },
              { x: 215, y: 500, t: '└── /etc/config  [root]', c: '#FB7185' }
            ];
            nodes.forEach((n, idx) => {
              const pop = G.easeOutCubic(Math.max(0, progress * 2.5 - idx * 0.25));
              ctx.globalAlpha = pop;
              ctx.fillStyle = n.c; ctx.font = 'bold 20px monospace'; ctx.textAlign = 'left';
              ctx.fillText(n.t, n.x, n.y);
            });
            ctx.globalAlpha = 1;

            // Tabla rwx
            G.drawCard(ctx, 660, 165, 510, 385, { border: '#38BDF8', headerBg: '#38BDF8', headerText: 'PERMISOS EN CADA ARCHIVO' });
            G.drawMeter(ctx, 700, 270, 430, 22, 0.9, '#4ADE80', 'r (Read · Lectura)', '4 pts');
            G.drawMeter(ctx, 700, 355, 430, 22, 0.65, '#FACC15', 'w (Write · Escritura)', '2 pts');
            G.drawMeter(ctx, 700, 440, 430, 22, 0.45, '#38BDF8', 'x (Execute · Ejecución)', '1 pt');

            G.drawBottomFacts(ctx, this.facts, w, h, progress, '#4ADE80');
          }
        },
        {
          start: 27.5, end: 33,
          badge: '6 · Terminal CLI, Root y Automatización',
          text: 'El usuario estándar navega con seguridad mientras el administrador o root solo se activa bajo demanda con sudo. Dominar la terminal CLI permite automatizar copias, redes y servidores en segundos.',
          facts: ['🛡️ Principio de mínimo privilegio', '⌨️ CLI automatiza tareas en lote', '🐧 Linux domina servidores y nube'],
          draw(ctx, progress, time, w, h) {
            G.drawStudioBg(ctx, w, h, time, '#111827', '#060A13', '#FACC15', '#34D399');
            G.drawParticles(ctx, w, h, time, '#FDE047', 22);
            G.drawTopHUD(ctx, 'Seguridad de Cuentas y Poder de la Terminal', 'Separar usuario normal de administrador bloquea daños silenciosos', progress, w, '#FACC15', 5, 6);

            G.drawCard(ctx, 130, 165, 1020, 385, { bg: '#090D16', border: '#34D399', headerBg: '#34D399', headerText: 'TERMINAL BASH / POWERSHELL · TI QUEST', glow: true });
            const cmds = [
              { txt: 'usuario@tiquest:~$ whoami', col: '#94A3B8' },
              { txt: 'usuario (permisos limitados · seguro)', col: '#38BDF8' },
              { txt: 'usuario@tiquest:~$ sudo apt update && ps aux', col: '#FDE047' },
              { txt: '[sudo] contraseña verificada → PIDs activos monitoreados ✓', col: '#4ADE80' },
              { txt: 'usuario@tiquest:~$ chmod 750 respaldo.sh && ./respaldo.sh', col: '#E879F9' }
            ];
            cmds.forEach((c, idx) => {
              if (progress > idx * 0.16) {
                ctx.fillStyle = c.col; ctx.font = 'bold 21px monospace'; ctx.textAlign = 'left';
                ctx.fillText(c.txt, 175, 255 + idx * 54);
              }
            });
            if (Math.floor(time * 3) % 2 === 0) {
              ctx.fillStyle = '#4ADE80';
              ctx.fillRect(175, 500, 16, 24);
            }

            G.drawBottomFacts(ctx, this.facts, w, h, progress, '#34D399');
          }
        }
      ]
    },

    'capsule-2': {
      id: 'capsule-2',
      topic: 'redes',
      title: 'El Viaje de un Paquete de Datos',
      subtitle: 'De DNS y Handshake TCP hasta fibra óptica, TLS y renderizado en 60 FPS',
      icon: '🌐',
      totalDuration: 33,
      scenes: [
        {
          start: 0, end: 5.5,
          badge: '1 · Petición Web y Capas TCP/IP',
          text: 'Al escribir una dirección en tu navegador, tu dispositivo empaqueta una solicitud HTTP bajando por las capas de aplicación, transporte, red y enlace antes de cruzar cables o aire Wi-Fi.',
          facts: ['📥 Capa Aplicación: HTTPS', '📦 Capa Transporte: TCP / UDP', '📡 Capa Enlace: Wi-Fi / Ethernet'],
          draw(ctx, progress, time, w, h) {
            G.drawStudioBg(ctx, w, h, time, '#0D2137', '#08121E', '#38BDF8', '#0EA5E9');
            G.drawParticles(ctx, w, h, time, '#7DD3FC', 26);
            G.drawTopHUD(ctx, 'El Comienzo del Viaje: Capas TCP/IP', 'Cada nivel agrega su etiqueta antes de salir al cable o antena', progress, w, '#38BDF8', 0, 6);

            // Laptop emitiendo paquete
            G.drawCard(ctx, 110, 200, 320, 320, { border: '#38BDF8', headerBg: '#38BDF8', headerText: 'TU NAVEGADOR', glow: true });
            ctx.fillStyle = '#F8FAFC'; ctx.font = 'bold 20px monospace'; ctx.textAlign = 'center';
            ctx.fillText('GET /aprender', 270, 325);
            ctx.fillStyle = '#38BDF8'; ctx.font = 'bold 17px monospace';
            ctx.fillText('https://tiquest.edu', 270, 375);

            // Pila TCP/IP encendiéndose
            const layers = [
              { n: '4. Aplicación (HTTPS)', c: '#FACC15' },
              { n: '3. Transporte (TCP :443)', c: '#38BDF8' },
              { n: '2. Internet (IP Destino)', c: '#4ADE80' },
              { n: '1. Física / Enlace (MAC)', c: '#C084FC' }
            ];
            const active = Math.floor(time * 3) % 4;
            layers.forEach((l, i) => {
              G.drawCard(ctx, 560, 175 + i * 90, 580, 74, {
                bg: i === active ? 'rgba(30,58,95,0.94)' : 'rgba(15,23,42,0.8)',
                border: i === active ? l.c : '#475569',
                glow: i === active
              });
              ctx.fillStyle = l.c; ctx.font = 'bold 20px system-ui, sans-serif'; ctx.textAlign = 'left';
              ctx.fillText(l.n, 595, 218 + i * 90);
            });

            G.drawFlowArrow(ctx, 445, 360, 545, 360, time, '#38BDF8', 2.4);
            G.drawBottomFacts(ctx, this.facts, w, h, progress, '#38BDF8');
          }
        },
        {
          start: 5.5, end: 11,
          badge: '2 · DNS: La Agenda Telefónica de Internet',
          text: 'Las máquinas solo enrutan números IP. Por eso tu equipo consulta primero al servidor DNS, que traduce el nombre fácil de recordar como tiquest.edu en su dirección numérica real en milisegundos.',
          facts: ['📖 DNS traduce Nombre → IP', '⚡ Respuesta típica: 12-30 ms', '🔢 IPv4 (32b) e IPv6 (128b)'],
          draw(ctx, progress, time, w, h) {
            G.drawStudioBg(ctx, w, h, time, '#171C3B', '#0A0D1E', '#818CF8', '#FACC15');
            G.drawParticles(ctx, w, h, time, '#FDE047', 22);
            G.drawTopHUD(ctx, 'Resolución DNS: Traduciendo Nombres a IPs', 'El primer salto antes de poder abrir cualquier sitio web', progress, w, '#FACC15', 1, 6);

            G.drawCard(ctx, 100, 215, 290, 290, { border: '#38BDF8', headerBg: '#38BDF8', headerText: 'CLIENTE' });
            ctx.fillStyle = '#F8FAFC'; ctx.font = 'bold 22px system-ui, sans-serif'; ctx.textAlign = 'center';
            ctx.fillText('¿IP de tiquest.edu?', 245, 355);

            G.drawCard(ctx, 500, 200, 320, 320, { border: '#FACC15', headerBg: '#FACC15', headerText: 'SERVIDOR DNS (PUERTO 53)', glow: true });
            ctx.fillStyle = '#FDE047'; ctx.font = 'bold 18px monospace';
            ctx.fillText('tiquest.edu →', 660, 330);
            ctx.fillStyle = '#4ADE80'; ctx.font = 'bold 26px monospace';
            ctx.fillText('192.0.2.44', 660, 385);

            G.drawCard(ctx, 920, 215, 260, 290, { border: '#4ADE80', headerBg: '#4ADE80', headerText: 'CONEXIÓN LISTA' });
            ctx.fillStyle = '#86EFAC'; ctx.font = 'bold 22px monospace';
            ctx.fillText('DESTINO OK ✓', 1050, 360);

            G.drawFlowArrow(ctx, 398, 325, 492, 325, time, '#FACC15', 2.4);
            G.drawFlowArrow(ctx, 492, 415, 398, 415, time + 0.4, '#4ADE80', 2.4);
            G.drawFlowArrow(ctx, 828, 360, 912, 360, time, '#4ADE80', 2.4);

            G.drawBottomFacts(ctx, this.facts, w, h, progress, '#FACC15');
          }
        },
        {
          start: 11, end: 16.5,
          badge: '3 · Handshake TCP y Fragmentación en Paquetes',
          text: 'Antes de enviar archivos, TCP saluda con tres pasos: SYN, SYN-ACK y ACK para confirmar recepción. Luego divide los datos en paquetes pequeños de hasta 1,500 bytes numerados en secuencia.',
          facts: ['🤝 TCP: SYN → SYN-ACK → ACK', '📦 Paquetes MTU ~1,500 bytes', '🔁 Reenvío automático si falla uno'],
          draw(ctx, progress, time, w, h) {
            G.drawStudioBg(ctx, w, h, time, '#0B2430', '#06131A', '#22D3EE', '#34D399');
            G.drawParticles(ctx, w, h, time, '#5EEAD4', 24);
            G.drawTopHUD(ctx, 'Handshake TCP y Fragmentación Ordenada', 'Garantizando que ni un solo byte se pierda ni llegue desordenado', progress, w, '#22D3EE', 2, 6);

            G.drawCard(ctx, 100, 175, 210, 370, { border: '#38BDF8', headerBg: '#38BDF8', headerText: 'ORIGEN' });
            G.drawCard(ctx, 970, 175, 210, 370, { border: '#4ADE80', headerBg: '#4ADE80', headerText: 'SERVIDOR' });

            // Saludo 3 vías
            G.drawFlowArrow(ctx, 325, 240, 955, 240, time, '#38BDF8', 1.8);
            ctx.fillStyle = '#7DD3FC'; ctx.font = 'bold 17px monospace'; ctx.textAlign = 'center';
            ctx.fillText('1. SYN (¿Conectamos?)', 640, 224);

            G.drawFlowArrow(ctx, 955, 315, 325, 315, time + 0.3, '#FACC15', 1.8);
            ctx.fillStyle = '#FDE047';
            ctx.fillText('2. SYN-ACK (Listo, adelante)', 640, 299);

            G.drawFlowArrow(ctx, 325, 390, 955, 390, time + 0.6, '#4ADE80', 1.8);
            ctx.fillStyle = '#86EFAC';
            ctx.fillText('3. ACK (Confirmado · ¡Enviando!)', 640, 374);

            // Paquetes viajando en secuencia
            for (let p = 0; p < 4; p++) {
              const t = ((time * 0.75 + p * 0.25) % 1);
              const px = G.lerp(350, 930, t);
              G.drawPacket(ctx, px, 485, ['#38BDF8', '#FACC15', '#4ADE80', '#C084FC'][p], `PKT #${p + 1}`, 38);
            }

            G.drawBottomFacts(ctx, this.facts, w, h, progress, '#22D3EE');
          }
        },
        {
          start: 16.5, end: 22,
          badge: '4 · Switches, Routers y Enrutamiento Global',
          text: 'Dentro de tu casa o facultad, el Switch reparte tramas por dirección física MAC; al salir a Internet, los Routers leen la IP destino y saltan por fibra óptica buscando la ruta menos congestionada.',
          facts: ['🔌 Switch = red local (MAC)', '🌐 Router = entre redes (IP)', '💡 Fibra óptica viaja a ~200,000 km/s'],
          draw(ctx, progress, time, w, h) {
            G.drawStudioBg(ctx, w, h, time, '#1A1E36', '#0A0D19', '#60A5FA', '#4ADE80');
            G.drawParticles(ctx, w, h, time, '#93C5FD', 24);
            G.drawTopHUD(ctx, 'Switch vs Router: Saltos en la Malla Global', 'Si un enlace cae, los protocolos desvían paquetes por otro camino', progress, w, '#4ADE80', 3, 6);

            const nodes = [
              { x: 180, y: 350, l: 'PC Local', c: '#38BDF8' },
              { x: 430, y: 240, l: 'Switch LAN', c: '#FACC15' },
              { x: 650, y: 420, l: 'Router ISP', c: '#4ADE80' },
              { x: 880, y: 235, l: 'Router Troncal', c: '#C084FC' },
              { x: 1090, y: 350, l: 'Data Center', c: '#FB7185' }
            ];
            G.drawFlowArrow(ctx, 180, 350, 430, 240, time, '#38BDF8', 2.2);
            G.drawFlowArrow(ctx, 430, 240, 650, 420, time + 0.2, '#FACC15', 2.2);
            G.drawFlowArrow(ctx, 650, 420, 880, 235, time + 0.4, '#4ADE80', 2.2);
            G.drawFlowArrow(ctx, 880, 235, 1090, 350, time + 0.6, '#C084FC', 2.2);

            // Ruta alternativa tenue
            ctx.strokeStyle = 'rgba(148,163,184,0.35)'; ctx.lineWidth = 3; ctx.setLineDash([6, 6]);
            ctx.beginPath(); ctx.moveTo(430, 240); ctx.lineTo(880, 235); ctx.moveTo(650, 420); ctx.lineTo(1090, 350); ctx.stroke();
            ctx.setLineDash([]);

            nodes.forEach((n, idx) => {
              G.drawCard(ctx, n.x - 80, n.y - 38, 160, 76, { bg: '#0F172A', border: n.c, glow: (Math.floor(time * 3) % 5) === idx });
              ctx.fillStyle = n.c; ctx.font = 'bold 17px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
              ctx.fillText(n.l, n.x, n.y);
            });

            G.drawBottomFacts(ctx, this.facts, w, h, progress, '#4ADE80');
          }
        },
        {
          start: 22, end: 27.5,
          badge: '5 · Puertos 80/443 y Cifrado TLS (Candado)',
          text: 'Cada servicio escucha en un puerto lógico: HTTP usa el 80 sin cifrar y HTTPS usa el 443 con cifrado TLS. Así el servidor verifica su certificado digital y vuelve ilegibles los datos para espías.',
          facts: ['🚪 Puerto 443 = HTTPS cifrado', '🔒 TLS intercambia llaves seguras', '📜 Certificado verifica identidad'],
          draw(ctx, progress, time, w, h) {
            G.drawStudioBg(ctx, w, h, time, '#0E241E', '#071310', '#10B981', '#FACC15');
            G.drawParticles(ctx, w, h, time, '#86EFAC', 22);
            G.drawTopHUD(ctx, 'Túnel Seguro HTTPS y Puertos Lógicos', 'El candado del navegador garantiza privacidad e integridad en tránsito', progress, w, '#4ADE80', 4, 6);

            // Túnel TLS animado
            G.roundRectPath(ctx, 140, 225, 1000, 260, 28);
            ctx.fillStyle = 'rgba(16, 185, 129, 0.14)'; ctx.fill();
            ctx.lineWidth = 4; ctx.strokeStyle = '#4ADE80'; ctx.stroke();

            ctx.fillStyle = '#4ADE80'; ctx.font = 'bold 20px monospace'; ctx.textAlign = 'center';
            ctx.fillText('TÚNEL CIFRADO TLS 1.3 · PUERTO 443', w / 2, 265);

            for (let i = 0; i < 4; i++) {
              const tx = G.lerp(200, 1040, ((time * 0.7 + i * 0.25) % 1));
              G.drawPacket(ctx, tx, 360, '#4ADE80', '🔒 AES', 42);
            }
            ctx.fillStyle = '#F8FAFC'; ctx.font = 'bold 17px system-ui, sans-serif';
            ctx.fillText('Espía en Wi-Fi público solo ve ruido cifrado: e9a4f8b2...', w / 2, 445);

            G.drawBottomFacts(ctx, this.facts, w, h, progress, '#4ADE80');
          }
        },
        {
          start: 27.5, end: 33,
          badge: '6 · Respuesta CDN, Reensamblaje y Pintado',
          text: 'El servidor cercano CDN entrega el código HTML, CSS y JavaScript. Tu navegador reordena los paquetes por su número de secuencia, construye el árbol DOM y pinta cada cuadro en tu pantalla al instante.',
          facts: ['🌍 CDN responde desde servidores cerca', '🧩 Reensamblaje por secuencia TCP', '🖼️ Browser construye DOM + 60 FPS'],
          draw(ctx, progress, time, w, h) {
            G.drawStudioBg(ctx, w, h, time, '#151E34', '#080D18', '#38BDF8', '#4ADE80');
            G.drawParticles(ctx, w, h, time, '#7DD3FC', 26);
            G.drawTopHUD(ctx, 'De Paquetes Sueltos a Web Viva en tu Pantalla', 'Todo el viaje completo suele tardar menos de 100 milisegundos', progress, w, '#38BDF8', 5, 6);

            G.drawCard(ctx, 110, 180, 440, 355, { border: '#4ADE80', headerBg: '#4ADE80', headerText: 'RESPUESTA HTTP 200 OK', glow: true });
            ctx.fillStyle = '#86EFAC'; ctx.font = 'bold 20px monospace'; ctx.textAlign = 'left';
            ctx.fillText('<html lang="es">', 150, 270);
            ctx.fillStyle = '#38BDF8';
            ctx.fillText('  <style>frutiger</style>', 150, 320);
            ctx.fillStyle = '#FDE047';
            ctx.fillText('  <script>TIQuest.init()</script>', 150, 370);
            ctx.fillStyle = '#86EFAC';
            ctx.fillText('</html>', 150, 420);

            G.drawFlowArrow(ctx, 565, 355, 665, 355, time, '#38BDF8', 2.6);

            G.drawCard(ctx, 680, 180, 490, 355, { border: '#38BDF8', headerBg: '#38BDF8', headerText: 'RENDERIZADO VISUAL 60 FPS', glow: true });
            const barW = 410 * G.easeOutCubic(Math.min(1, progress * 1.4));
            G.roundRectPath(ctx, 720, 240, 410, 46, 8); ctx.fillStyle = '#1E293B'; ctx.fill();
            G.roundRectPath(ctx, 720, 240, barW, 46, 8); ctx.fillStyle = '#4ADE80'; ctx.fill();
            ctx.fillStyle = '#F8FAFC'; ctx.font = 'bold 18px system-ui, sans-serif'; ctx.textAlign = 'center';
            ctx.fillText('TIQuest Cargado · Latencia 42 ms ⚡', 925, 355);
            G.drawWave(ctx, 730, 445, 390, 26, time, '#38BDF8');

            G.drawBottomFacts(ctx, this.facts, w, h, progress, '#38BDF8');
          }
        }
      ]
    },

    'capsule-6': {
      id: 'capsule-6',
      topic: 'programacion',
      title: 'De PSeInt a Python: Lógica y Código',
      subtitle: 'Variables, booleanos, bucles, estructuras de datos, funciones y debugging',
      icon: '💻',
      totalDuration: 33,
      scenes: [
        {
          start: 0, end: 5.5,
          badge: '1 · Entrada · Proceso · Salida y Tipos de Datos',
          text: 'Todo algoritmo sigue tres fases: recibe entradas, las guarda en variables tipadas como enteros, decimales o texto, y produce una salida verificable tras procesar la fórmula.',
          facts: ['📥 Input → Proceso → Output', '🏷️ int, float, str, bool', '🧠 Variables guardan valores'],
          draw(ctx, progress, time, w, h) {
            G.drawStudioBg(ctx, w, h, time, '#181430', '#0A0817', '#818CF8', '#38BDF8');
            G.drawParticles(ctx, w, h, time, '#A5F3FC', 22);
            G.drawTopHUD(ctx, 'Anatomía Básica de Todo Algoritmo', 'Pensar paso a paso con variables claras antes de escribir código', progress, w, '#38BDF8', 0, 6);

            const cols = [
              { t: 'ENTRADA', c: '#38BDF8', code: 'nota = 85\nnombre = "Ana"', x: 100 },
              { t: 'PROCESO', c: '#FACC15', code: 'aprobado =\n  nota >= 70', x: 475 },
              { t: 'SALIDA', c: '#4ADE80', code: 'print(aprobado)\n>>> True', x: 850 }
            ];
            cols.forEach((box, idx) => {
              const active = (Math.floor(time * 2.2) % 3) === idx;
              G.drawCard(ctx, box.x, 195, 325, 310, { border: box.c, headerBg: box.c, headerText: box.t, glow: active });
              const lines = box.code.split('\n');
              lines.forEach((ln, li) => {
                ctx.fillStyle = '#F8FAFC'; ctx.font = 'bold 24px monospace'; ctx.textAlign = 'center';
                ctx.fillText(ln, box.x + 162, 325 + li * 48);
              });
            });
            G.drawFlowArrow(ctx, 430, 350, 470, 350, time, '#FACC15', 2.5);
            G.drawFlowArrow(ctx, 805, 350, 845, 350, time, '#4ADE80', 2.5);

            G.drawBottomFacts(ctx, this.facts, w, h, progress, '#38BDF8');
          }
        },
        {
          start: 5.5, end: 11,
          badge: '2 · Decisiones Booleanas (if / elif / else)',
          text: 'Las condiciones permiten al programa bifurcar su camino evaluando comparaciones lógicas como verdadero o falso, combinando reglas con operadores AND, OR y NOT.',
          facts: ['🔀 Ramas if / elif / else', '🧮 Operadores AND, OR, NOT', '✅ Solo ejecuta una rama ganadora'],
          draw(ctx, progress, time, w, h) {
            G.drawStudioBg(ctx, w, h, time, '#1B1636', '#0D0B1C', '#FACC15', '#38BDF8');
            G.drawParticles(ctx, w, h, time, '#FDE047', 22);
            G.drawTopHUD(ctx, 'Lógica Booleana y Condicionales', 'El programa decide dinámicamente qué camino tomar según los datos', progress, w, '#FACC15', 1, 6);

            const isTrue = Math.floor(time * 0.9) % 2 === 0;
            G.drawCard(ctx, 415, 165, 450, 125, { border: '#FACC15', headerBg: '#FACC15', headerText: 'CONDICIÓN EVALUADA', glow: true });
            ctx.fillStyle = '#F8FAFC'; ctx.font = 'bold 26px monospace'; ctx.textAlign = 'center';
            ctx.fillText(`if puntos >= 80:  (${isTrue ? 'True' : 'False'})`, 640, 250);

            G.drawFlowArrow(ctx, 490, 295, 310, 375, time, isTrue ? '#4ADE80' : '#475569', 2.2);
            G.drawFlowArrow(ctx, 790, 295, 970, 375, time, !isTrue ? '#FB7185' : '#475569', 2.2);

            G.drawCard(ctx, 130, 385, 390, 160, { border: isTrue ? '#4ADE80' : '#475569', headerBg: '#4ADE80', headerText: 'RAMA VERDADERO (if)', glow: isTrue });
            ctx.fillStyle = '#86EFAC'; ctx.font = 'bold 22px monospace'; ctx.textAlign = 'center';
            ctx.fillText('subir_nivel() + 🏆', 325, 485);

            G.drawCard(ctx, 760, 385, 390, 160, { border: !isTrue ? '#FB7185' : '#475569', headerBg: '#FB7185', headerText: 'RAMA FALSO (else)', glow: !isTrue });
            ctx.fillStyle = '#FDA4AF'; ctx.font = 'bold 22px monospace';
            ctx.fillText('practicar_mas() 📖', 955, 485);

            G.drawBottomFacts(ctx, this.facts, w, h, progress, '#FACC15');
          }
        },
        {
          start: 11, end: 16.5,
          badge: '3 · Bucles for y while: Repetición Inteligente',
          text: 'En vez de copiar cien veces la misma línea, un bucle for o while automatiza iteraciones controladas usando contadores y acumuladores hasta cumplir la condición de parada.',
          facts: ['🔁 for: cantidad conocida', '⏳ while: hasta que cambie condición', '🛑 Evita bucles infinitos'],
          draw(ctx, progress, time, w, h) {
            G.drawStudioBg(ctx, w, h, time, '#10242E', '#081217', '#4ADE80', '#38BDF8');
            G.drawParticles(ctx, w, h, time, '#86EFAC', 22);
            G.drawTopHUD(ctx, 'Bucles for y while: Automatización en Ciclo', 'Menos código repetido, menos errores y escala de 10 a 1,000,000 items', progress, w, '#4ADE80', 2, 6);

            G.drawCard(ctx, 110, 175, 530, 365, { bg: '#0F172A', border: '#38BDF8', headerBg: '#38BDF8', headerText: 'CÓDIGO PYTHON DEL BUCLE' });
            ctx.fillStyle = '#38BDF8'; ctx.font = 'bold 23px monospace'; ctx.textAlign = 'left';
            ctx.fillText('suma = 0', 155, 275);
            ctx.fillText('for i in range(1, 6):', 155, 330);
            ctx.fillStyle = '#FACC15';
            ctx.fillText('    suma += i * 10', 155, 385);
            ctx.fillStyle = '#4ADE80';
            ctx.fillText('print("Total:", suma)', 155, 445);

            const iter = (Math.floor(time * 2.2) % 5) + 1;
            const total = [10, 30, 60, 100, 150][iter - 1];
            G.drawCard(ctx, 680, 175, 490, 365, { border: '#4ADE80', headerBg: '#4ADE80', headerText: 'TRAZA EN MEMORIA EN VIVO', glow: true });
            ctx.fillStyle = '#F8FAFC'; ctx.font = 'bold 34px monospace'; ctx.textAlign = 'center';
            ctx.fillText(`Iteración i = ${iter}`, 925, 295);
            ctx.fillStyle = '#FACC15'; ctx.font = 'bold 42px monospace';
            ctx.fillText(`suma = ${total}`, 925, 370);
            G.drawMeter(ctx, 735, 440, 380, 24, iter / 5, '#4ADE80', 'Progreso del ciclo', `${iter}/5 vueltas`);

            G.drawBottomFacts(ctx, this.facts, w, h, progress, '#4ADE80');
          }
        },
        {
          start: 16.5, end: 22,
          badge: '4 · Listas y Diccionarios: Estructuras de Datos',
          text: 'Las listas ordenan elementos por índice empezando en cero, mientras los diccionarios asocian claves a valores para encontrar cualquier dato al instante sin recorrer toda la colección.',
          facts: ['📋 Lista: acceso por índice [0]', '🔑 Diccionario: clave → valor O(1)', '⚡ Elegir bien acelera 100x'],
          draw(ctx, progress, time, w, h) {
            G.drawStudioBg(ctx, w, h, time, '#1F1738', '#0D091C', '#C084FC', '#38BDF8');
            G.drawParticles(ctx, w, h, time, '#E9D5FF', 22);
            G.drawTopHUD(ctx, 'Estructuras de Datos: Listas vs Diccionarios', 'Organizar la información correctamente cambia la velocidad del software', progress, w, '#C084FC', 3, 6);

            // Lista indexada
            G.drawCard(ctx, 100, 180, 520, 350, { border: '#38BDF8', headerBg: '#38BDF8', headerText: 'LISTA · ÍNDICE BASE 0' });
            const items = ['"CPU"', '"RAM"', '"SSD"', '"GPU"'];
            const sel = Math.floor(time * 2.5) % 4;
            items.forEach((it, idx) => {
              const bx = 135 + idx * 115;
              G.drawCard(ctx, bx, 285, 98, 120, { bg: idx === sel ? '#0369A1' : '#1E293B', border: idx === sel ? '#FACC15' : '#475569', glow: idx === sel });
              ctx.fillStyle = '#94A3B8'; ctx.font = 'bold 16px monospace'; ctx.textAlign = 'center';
              ctx.fillText(`[${idx}]`, bx + 49, 325);
              ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 18px monospace';
              ctx.fillText(it, bx + 49, 370);
            });
            ctx.fillStyle = '#7DD3FC'; ctx.font = 'bold 18px monospace'; ctx.textAlign = 'center';
            ctx.fillText(`hardware[${sel}] → ${items[sel]}`, 360, 470);

            // Diccionario clave-valor
            G.drawCard(ctx, 660, 180, 520, 350, { border: '#C084FC', headerBg: '#C084FC', headerText: 'DICCIONARIO · BÚSQUEDA O(1)', glow: true });
            const pairs = [
              ['"nivel":', '5'],
              ['"xp":', '1420'],
              ['"tema":', '"Redes"']
            ];
            pairs.forEach((p, idx) => {
              const py = 265 + idx * 72;
              G.drawCard(ctx, 700, py, 440, 54, { bg: '#1E1B4B', border: '#A78BFA', radius: 10 });
              ctx.fillStyle = '#FACC15'; ctx.font = 'bold 20px monospace'; ctx.textAlign = 'left';
              ctx.fillText(p[0], 730, py + 34);
              ctx.fillStyle = '#4ADE80'; ctx.textAlign = 'right';
              ctx.fillText(p[1], 1110, py + 34);
            });

            G.drawBottomFacts(ctx, this.facts, w, h, progress, '#C084FC');
          }
        },
        {
          start: 22, end: 27.5,
          badge: '5 · Funciones Reutilizables y Modularidad',
          text: 'Una función encapsula una tarea específica con parámetros de entrada y un resultado return. Dividir un proyecto grande en funciones limpias facilita probarlo, leerlo y reutilizarlo.',
          facts: ['📦 def nombre(parámetros):', '↩️ return devuelve resultado', '🧩 Divide y vencerás'],
          draw(ctx, progress, time, w, h) {
            G.drawStudioBg(ctx, w, h, time, '#0E2623', '#071412', '#34D399', '#10B981');
            G.drawParticles(ctx, w, h, time, '#6EE7B7', 22);
            G.drawTopHUD(ctx, 'Funciones: Bloques de Construcción Limpios', 'Escribe una lógica una sola vez y llámala donde la necesites', progress, w, '#34D399', 4, 6);

            G.drawCard(ctx, 110, 225, 250, 240, { border: '#38BDF8', headerBg: '#38BDF8', headerText: 'ARGUMENTOS' });
            ctx.fillStyle = '#F8FAFC'; ctx.font = 'bold 22px monospace'; ctx.textAlign = 'center';
            ctx.fillText('precio = 100', 235, 330);
            ctx.fillText('desc = 20%', 235, 378);

            G.drawFlowArrow(ctx, 370, 345, 455, 345, time, '#38BDF8', 2.4);

            G.drawCard(ctx, 465, 195, 350, 300, { border: '#FACC15', headerBg: '#FACC15', headerText: 'def calcular_total()', glow: true });
            ctx.fillStyle = '#FDE047'; ctx.font = 'bold 20px monospace';
            ctx.fillText('ahorro = precio * desc', 640, 315);
            ctx.fillStyle = '#4ADE80';
            ctx.fillText('return precio - ahorro', 640, 375);

            G.drawFlowArrow(ctx, 825, 345, 910, 345, time, '#4ADE80', 2.4);

            G.drawCard(ctx, 920, 225, 250, 240, { border: '#4ADE80', headerBg: '#4ADE80', headerText: 'RETURN' });
            ctx.fillStyle = '#4ADE80'; ctx.font = 'bold 40px monospace';
            ctx.fillText('80.0 ✓', 1045, 360);

            G.drawBottomFacts(ctx, this.facts, w, h, progress, '#34D399');
          }
        },
        {
          start: 27.5, end: 33,
          badge: '6 · Depuración (Debugging), Pruebas Assert y Git',
          text: 'Los errores ocurren siempre: por eso probamos casos normales y límites con aserciones automáticas, rastreamos fallos paso a paso en el depurador y guardamos versiones seguras usando Git.',
          facts: ['🐛 Breakpoints inspeccionan estado', '✅ assert valida casos extremos', '🌿 Git guarda historial de cambios'],
          draw(ctx, progress, time, w, h) {
            G.drawStudioBg(ctx, w, h, time, '#171C2E', '#0A0D16', '#4ADE80', '#FACC15');
            G.drawParticles(ctx, w, h, time, '#86EFAC', 22);
            G.drawTopHUD(ctx, 'Calidad de Software: Testing y Control de Versiones', 'Código profesional = legible + probado en casos límite + respaldado en Git', progress, w, '#4ADE80', 5, 6);

            G.drawCard(ctx, 130, 165, 1020, 385, { bg: '#090D16', border: '#4ADE80', headerBg: '#4ADE80', headerText: 'SUITE DE PRUEBAS AUTOMÁTICAS · PYTHON ASSERT', glow: true });
            ctx.fillStyle = '#38BDF8'; ctx.font = 'bold 23px monospace'; ctx.textAlign = 'left';
            ctx.fillText('def puerto_valido(p): return 1 <= p <= 65535', 175, 255);

            const tests = [
              { t: 'assert puerto_valido(443)   == True   [PASS ✓]', c: '#4ADE80' },
              { t: 'assert puerto_valido(0)     == False  [PASS ✓]', c: '#4ADE80' },
              { t: 'assert puerto_valido(70000) == False  [PASS ✓]', c: '#FDE047' },
              { t: 'git commit -m "Validador de puertos verificado"', c: '#C084FC' }
            ];
            tests.forEach((tst, idx) => {
              if (progress > idx * 0.18) {
                ctx.fillStyle = tst.c; ctx.font = 'bold 22px monospace';
                ctx.fillText(tst.t, 175, 325 + idx * 55);
              }
            });

            G.drawBottomFacts(ctx, this.facts, w, h, progress, '#4ADE80');
          }
        }
      ]
    },

    'capsule-3': {
      id: 'capsule-3',
      topic: 'ciberseguridad',
      title: 'Escudo Digital: Ciberdefensa Práctica',
      subtitle: 'Tríada CIA, detección de phishing, hashing, MFA, firewall y respaldos 3-2-1',
      icon: '🛡️',
      totalDuration: 33,
      scenes: [
        {
          start: 0, end: 5.5,
          badge: '1 · La Tríada CIA: Pilares de Seguridad',
          text: 'La ciberseguridad protege tres pilares: Confidencialidad para que nadie no autorizado lea tus datos, Integridad para evitar alteraciones secretas y Disponibilidad para que los servicios sigan activos.',
          facts: ['🔒 Confidencialidad: cifrado', '🧾 Integridad: firmas y hashes', '⚡ Disponibilidad: sin caídas DDoS'],
          draw(ctx, progress, time, w, h) {
            G.drawStudioBg(ctx, w, h, time, '#1A1C33', '#0B0C18', '#38BDF8', '#4ADE80');
            G.drawParticles(ctx, w, h, time, '#7DD3FC', 24);
            G.drawTopHUD(ctx, 'La Tríada CIA: Base de Toda Ciberdefensa', 'Cada ataque busca romper al menos uno de estos tres equilibrios', progress, w, '#38BDF8', 0, 6);

            const pts = [
              { x: 640, y: 205, title: 'CONFIDENCIALIDAD', sub: 'Solo autorizados leen', col: '#38BDF8' },
              { x: 310, y: 455, title: 'INTEGRIDAD', sub: 'Datos sin alteración', col: '#FACC15' },
              { x: 970, y: 455, title: 'DISPONIBILIDAD', sub: 'Servicio 24/7 activo', col: '#4ADE80' }
            ];
            G.drawFlowArrow(ctx, pts[0].x, pts[0].y + 45, pts[1].x + 90, pts[1].y - 30, time, '#38BDF8', 1.8);
            G.drawFlowArrow(ctx, pts[1].x + 150, pts[1].y, pts[2].x - 150, pts[2].y, time + 0.3, '#FACC15', 1.8);
            G.drawFlowArrow(ctx, pts[2].x - 90, pts[2].y - 30, pts[0].x, pts[0].y + 45, time + 0.6, '#4ADE80', 1.8);

            const active = Math.floor(time * 2.2) % 3;
            pts.forEach((p, idx) => {
              G.drawCard(ctx, p.x - 165, p.y - 45, 330, 100, { border: p.col, headerBg: p.col, headerText: p.title, glow: idx === active });
              ctx.fillStyle = '#F8FAFC'; ctx.font = 'bold 17px system-ui, sans-serif'; ctx.textAlign = 'center';
              ctx.fillText(p.sub, p.x, p.y + 30);
            });

            G.drawBottomFacts(ctx, this.facts, w, h, progress, '#38BDF8');
          }
        },
        {
          start: 5.5, end: 11,
          badge: '2 · Detectar Phishing y Enlaces Trampa',
          text: 'El phishing engaña con urgencia falsa y dominios casi idénticos como bancc0-seguro en vez del oficial. Inspecciona siempre el dominio real antes de hacer clic y jamás ingreses claves por correo.',
          facts: ['🔍 Revisa dominio tras el @', '⏰ Desconfía de urgencia extrema', '🔗 Pasa el cursor sobre enlaces'],
          draw(ctx, progress, time, w, h) {
            G.drawStudioBg(ctx, w, h, time, '#2D1119', '#14080C', '#FB7185', '#F43F5E');
            G.drawParticles(ctx, w, h, time, '#FDA4AF', 22);
            G.drawTopHUD(ctx, 'Escáner Anti-Phishing en 3 Señales Clave', 'Los atacantes explotan prisa, miedo y letras casi iguales', progress, w, '#FB7185', 1, 6);

            G.drawCard(ctx, 140, 175, 1000, 375, { bg: '#FFFDF8', border: '#FB7185', headerBg: '#E11D48', headerText: 'CORREO SOSPECHOSO DETECTADO', headerColor: '#FFF', glow: true });
            ctx.fillStyle = '#1E293B'; ctx.font = 'bold 20px monospace'; ctx.textAlign = 'left';
            ctx.fillText('De: soporte@seguridad-b4nco-alerta.xyz', 190, 265);
            ctx.fillStyle = '#BE123C'; ctx.font = 'bold 22px system-ui, sans-serif';
            ctx.fillText('⚠️ "Tu cuenta será eliminada en 15 minutos si no confirmas hoy"', 190, 325);
            ctx.fillStyle = '#334155'; ctx.font = 'bold 19px monospace';
            ctx.fillText('Enlace oculto real → http://185.x.x.x/robar-clave', 190, 385);

            // Radar escaneando el dominio falso
            const rx = 540 + Math.sin(time * 4) * 280;
            ctx.strokeStyle = '#E11D48'; ctx.lineWidth = 4;
            ctx.beginPath(); ctx.arc(rx, 260, 44, 0, Math.PI * 2); ctx.stroke();
            ctx.fillStyle = '#16A34A'; ctx.font = 'bold 20px system-ui, sans-serif';
            ctx.fillText('✅ Regla de oro: cierra el correo y abre el sitio oficial tú mismo.', 190, 470);

            G.drawBottomFacts(ctx, this.facts, w, h, progress, '#FB7185');
          }
        },
        {
          start: 11, end: 16.5,
          badge: '3 · Contraseñas Largas, Hashing SHA-256 y Salting',
          text: 'Una clave corta cae en segundos por fuerza bruta, mientras una frase larga de 14 o más caracteres tarda siglos. Los sistemas seguros nunca guardan tu contraseña en texto claro, sino su huella hash con sal aleatoria.',
          facts: ['🔑 14+ caracteres = alta entropía', '🧮 Hash SHA-256 irreversible', '🧂 Salt frena tablas precalculadas'],
          draw(ctx, progress, time, w, h) {
            G.drawStudioBg(ctx, w, h, time, '#152236', '#0A101B', '#FACC15', '#38BDF8');
            G.drawParticles(ctx, w, h, time, '#FDE047', 22);
            G.drawTopHUD(ctx, 'Entropía y Hashing: Por Qué Importa la Longitud', 'Cada carácter extra multiplica exponencialmente el tiempo del atacante', progress, w, '#FACC15', 2, 6);

            G.drawCard(ctx, 100, 175, 530, 365, { border: '#FACC15', headerBg: '#FACC15', headerText: 'TIEMPO DE DESCIFRADO POR FUERZA BRUTA' });
            G.drawMeter(ctx, 140, 275, 450, 22, 0.14, '#FB7185', '6 dígitos ("123456")', 'Instantáneo');
            G.drawMeter(ctx, 140, 355, 450, 22, 0.35, '#F97316', '8 caracteres simples', 'Minutos');
            G.drawMeter(ctx, 140, 435, 450, 22, 0.96, '#4ADE80', '16 caracteres aleatorios', 'Siglos ✓');

            G.drawCard(ctx, 670, 175, 510, 365, { border: '#38BDF8', headerBg: '#38BDF8', headerText: 'FUNCIÓN HASH + SALT EN BASE DE DATOS', glow: true });
            ctx.fillStyle = '#F8FAFC'; ctx.font = 'bold 19px monospace'; ctx.textAlign = 'center';
            ctx.fillText('"Nube!Azul#94" + Salt("k9@")', 925, 275);
            G.drawFlowArrow(ctx, 925, 295, 925, 355, time, '#38BDF8', 2.4);
            G.roundRectPath(ctx, 705, 368, 440, 66, 10);
            ctx.fillStyle = '#0B1220'; ctx.fill(); ctx.strokeStyle = '#4ADE80'; ctx.stroke();
            ctx.fillStyle = '#4ADE80'; ctx.font = 'bold 17px monospace';
            ctx.fillText('7c8f19e4a2b6...d91f (Irreversible)', 925, 408);

            G.drawBottomFacts(ctx, this.facts, w, h, progress, '#FACC15');
          }
        },
        {
          start: 16.5, end: 22,
          badge: '4 · Doble Factor MFA y Passkeys',
          text: 'Incluso si un delincuente roba tu contraseña, la autenticación multifactor MFA lo frena exigiendo un segundo código temporal en tu móvil o una llave biométrica Passkey ligada a tu dispositivo.',
          facts: ['📱 2FA bloquea 99% de robos', '⏱️ Código TOTP cambia cada 30s', '🔐 Passkeys resisten phishing'],
          draw(ctx, progress, time, w, h) {
            G.drawStudioBg(ctx, w, h, time, '#0E2421', '#071211', '#4ADE80', '#10B981');
            G.drawParticles(ctx, w, h, time, '#86EFAC', 22);
            G.drawTopHUD(ctx, 'Autenticación Multifactor (MFA) y Passkeys', 'Algo que sabes + algo que tienes = cuenta blindada', progress, w, '#4ADE80', 3, 6);

            G.drawCard(ctx, 110, 200, 320, 320, { border: '#38BDF8', headerBg: '#38BDF8', headerText: 'FACTOR 1 · CLAVE' });
            ctx.fillStyle = '#F8FAFC'; ctx.font = 'bold 20px system-ui, sans-serif'; ctx.textAlign = 'center';
            ctx.fillText('Contraseña válida ✓', 270, 355);

            G.drawFlowArrow(ctx, 445, 360, 520, 360, time, '#4ADE80', 2.4);

            G.drawCard(ctx, 530, 200, 320, 320, { border: '#FACC15', headerBg: '#FACC15', headerText: 'FACTOR 2 · TOKEN 30s', glow: true });
            const code = String(482910 + Math.floor(time * 0.5) * 137).slice(0, 6);
            ctx.fillStyle = '#FDE047'; ctx.font = 'bold 42px monospace';
            ctx.fillText(code.slice(0, 3) + ' ' + code.slice(3), 690, 355);

            G.drawFlowArrow(ctx, 865, 360, 940, 360, time, '#4ADE80', 2.4);

            G.drawCard(ctx, 950, 200, 220, 320, { border: '#4ADE80', headerBg: '#4ADE80', headerText: 'ACCESO SEGURO', glow: true });
            ctx.fillStyle = '#4ADE80'; ctx.font = 'bold 48px system-ui, sans-serif';
            ctx.fillText('🛡️ ✓', 1060, 360);

            G.drawBottomFacts(ctx, this.facts, w, h, progress, '#4ADE80');
          }
        },
        {
          start: 22, end: 27.5,
          badge: '5 · Firewall, Puertos y VPN en Wi-Fi Público',
          text: 'Un firewall actúa como guardia fronterizo filtrando puertos y tráfico malicioso antes de que toquen tu equipo, mientras una VPN cifra toda tu navegación cuando te conectas a redes Wi-Fi públicas.',
          facts: ['🧱 Firewall cierra puertos expuestos', '📡 VPN cifra en cafeterías y aeropuertos', '🔄 Actualizaciones tapan fallos'],
          draw(ctx, progress, time, w, h) {
            G.drawStudioBg(ctx, w, h, time, '#151E34', '#0A0E1A', '#38BDF8', '#FB7185');
            G.drawParticles(ctx, w, h, time, '#7DD3FC', 24);
            G.drawTopHUD(ctx, 'Firewall Perimetral y Cifrado VPN', 'Deja pasar servicios legítimos y detiene escaneos automáticos', progress, w, '#38BDF8', 4, 6);

            // Muro del Firewall en el centro
            G.drawCard(ctx, 560, 170, 140, 385, { border: '#F59E0B', headerBg: '#F59E0B', headerText: 'FIREWALL', glow: true });
            ctx.fillStyle = '#F8FAFC'; ctx.font = 'bold 17px monospace'; ctx.textAlign = 'center';
            ctx.fillText('FILTRO', 630, 350);
            ctx.fillStyle = '#FDE047';
            ctx.fillText('REGLAS', 630, 380);

            // Tráfico malicioso rebotando y tráfico limpio pasando
            const atkX = G.lerp(150, 520, (time * 1.4) % 1);
            G.drawPacket(ctx, atkX, 275, '#FB7185', 'MALWARE', 42);
            ctx.fillStyle = '#FDA4AF'; ctx.font = 'bold 18px system-ui, sans-serif';
            ctx.fillText('✗ Bloqueado Puerto 23', 330, 235);

            const okX = G.lerp(150, 1080, (time * 0.9) % 1);
            G.drawPacket(ctx, okX, 445, '#4ADE80', 'HTTPS', 42);
            ctx.fillStyle = '#86EFAC';
            ctx.fillText('✓ Permitido Puerto 443', 910, 410);

            G.drawCard(ctx, 890, 200, 270, 175, { border: '#4ADE80', headerBg: '#4ADE80', headerText: 'RED INTERNA SEGURA' });
            ctx.fillStyle = '#F8FAFC'; ctx.font = 'bold 18px system-ui, sans-serif';
            ctx.fillText('Equipos protegidos ✓', 1025, 310);

            G.drawBottomFacts(ctx, this.facts, w, h, progress, '#38BDF8');
          }
        },
        {
          start: 27.5, end: 33,
          badge: '6 · Estrategia 3-2-1 y Defensa Anti-Ransomware',
          text: 'Ninguna defensa es invencible si no respaldas tus archivos. Aplica la regla 3-2-1: tres copias de tus datos en dos soportes distintos, con al menos una copia desconectada fuera de línea o en la nube.',
          facts: ['3️⃣ 3 copias de tus datos clave', '2️⃣ 2 soportes físicos diferentes', '1️⃣ 1 copia offline anti-ransomware'],
          draw(ctx, progress, time, w, h) {
            G.drawStudioBg(ctx, w, h, time, '#1B2038', '#0C0F1C', '#A78BFA', '#4ADE80');
            G.drawParticles(ctx, w, h, time, '#C4B5FD', 24);
            G.drawTopHUD(ctx, 'Regla de Respaldo 3-2-1: Tu Seguro de Vida Digital', 'Incluso ante ransomware o falla del SSD, recuperas todo intacto', progress, w, '#4ADE80', 5, 6);

            const copies = [
              { title: 'COPIA 1 · PRINCIPAL', sub: 'SSD de tu Computadora', col: '#38BDF8', x: 110 },
              { title: 'COPIA 2 · LOCAL', sub: 'Disco Externo Desconectado', col: '#FACC15', x: 475 },
              { title: 'COPIA 3 · REMOTA', sub: 'Nube Cifrada / Offsite', col: '#4ADE80', x: 840 }
            ];
            copies.forEach((cp, idx) => {
              const glow = (Math.floor(time * 2.4) % 3) === idx;
              G.drawCard(ctx, cp.x, 205, 330, 310, { border: cp.col, headerBg: cp.col, headerText: cp.title, glow });
              ctx.fillStyle = '#F8FAFC'; ctx.font = 'bold 20px system-ui, sans-serif'; ctx.textAlign = 'center';
              ctx.fillText(cp.sub, cp.x + 165, 345);
              ctx.fillStyle = cp.col; ctx.font = 'bold 18px monospace';
              ctx.fillText('RESPALDO VERIFICADO ✓', cp.x + 165, 425);
            });
            G.drawFlowArrow(ctx, 445, 360, 470, 360, time, '#FACC15', 2.0);
            G.drawFlowArrow(ctx, 810, 360, 835, 360, time, '#4ADE80', 2.0);

            G.drawBottomFacts(ctx, this.facts, w, h, progress, '#4ADE80');
          }
        }
      ]
    }
  };

  class VideoCapsules {
    constructor() {
      this.currentCapsuleId = 'capsule-1';
      this.isPlaying = false;
      this.currentTime = 0;
      this.playbackSpeed = 1.2; // Ágil por defecto para animaciones y narración rápidas
      this.lastTimestamp = 0;
      this.currentSceneIndex = -1;
      this.narrationEnabled = true;
      this.animationFrameId = null;
      this.canvas = null;
      this.ctx = null;
      this._orderedIds = ['capsule-1', 'capsule-4', 'capsule-5', 'capsule-2', 'capsule-6', 'capsule-3'];
    }

    getAllCapsules() {
      return this._orderedIds.map(id => CAPSULES_DATA[id]).filter(Boolean);
    }

    getCapsuleForTopic(topicId) {
      const found = Object.values(CAPSULES_DATA).find(c => c.topic === topicId);
      return found ? found.id : 'capsule-1';
    }

    render(options = {}) {
      const container = document.getElementById('section-capsules');
      if (!container) return;

      if (options.capsuleId && CAPSULES_DATA[options.capsuleId]) {
        this.currentCapsuleId = options.capsuleId;
      } else if (options.topic) {
        this.currentCapsuleId = this.getCapsuleForTopic(options.topic);
      }

      const capsules = this.getAllCapsules();
      const activeCap = CAPSULES_DATA[this.currentCapsuleId] || capsules[0];

      container.innerHTML = `
        <div class="capsules-wrapper">
          <div class="capsules-header">
            <span class="capsule-pill">Micro-Aprendizaje Dinámico · 6 Áreas · 36 Escenas Vectoriales</span>
            <h1 class="capsules-title">Cápsulas de Video Animadas en Tiempo Real</h1>
            <p class="capsules-subtitle">
              Explicaciones completas a ritmo ágil con gráficos animados a 60 FPS, datos clave en pantalla y narrador sincronizado.
            </p>
          </div>

          <div class="capsule-selector-tabs">
            ${capsules.map((cap, idx) => `
              <button type="button" class="cap-tab-btn ${this.currentCapsuleId === cap.id ? 'active' : ''}" data-cap="${cap.id}">
                ${cap.icon} ${idx + 1}. ${cap.title.split(':')[0]}
              </button>
            `).join('')}
          </div>

          <div class="capsule-player-box">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:10px;">
              <div>
                <strong id="cap-active-title" style="font-size:17px; display:block;">${activeCap.icon} ${activeCap.title}</strong>
                <span id="cap-active-subtitle" style="font-size:13px; color:var(--text-secondary);">${activeCap.subtitle}</span>
              </div>
              <button type="button" class="btn btn-cream btn-sm" id="cap-goto-topic-btn" data-topic="${activeCap.topic || 'historia'}">📖 Ir al módulo teórico →</button>
            </div>

            <div class="canvas-responsive-container">
              <canvas id="capsule-canvas" width="1280" height="720"></canvas>
              <div id="capsule-scene-badge" class="capsule-scene-badge">${activeCap.scenes[0]?.badge || 'Listo'}</div>
            </div>

            <!-- Saltar directamente entre las 6 escenas -->
            <div class="cap-scene-chapters" id="cap-scene-chapters">
              ${activeCap.scenes.map((sc, idx) => `
                <button type="button" class="cap-chapter-btn ${idx === 0 ? 'active' : ''}" data-scene="${idx}" title="${sc.badge}">
                  ${idx + 1}. ${sc.badge.replace(/^\d+\s*·\s*/, '').split(':')[0].slice(0, 20)}
                </button>
              `).join('')}
            </div>

            <div class="player-timeline-wrap">
              <div class="timeline-bar" id="cap-timeline-bar">
                <div class="timeline-fill" id="cap-timeline-fill" style="width: 0%;"></div>
              </div>
              <div class="timeline-time-labels">
                <span id="cap-current-time">00:00</span>
                <span id="cap-total-time">${this.formatTime(activeCap.totalDuration / this.playbackSpeed)} (${this.playbackSpeed}x)</span>
              </div>
            </div>

            <div class="player-controls-bar">
              <div class="controls-left">
                <button type="button" class="tq-btn tq-btn-primary" id="cap-play-btn">▶️ Reproducir</button>
                <button type="button" class="tq-btn tq-btn-ghost" id="cap-prev-scene-btn" title="Escena anterior">⏮️</button>
                <button type="button" class="tq-btn tq-btn-ghost" id="cap-next-scene-btn" title="Siguiente escena">⏭️</button>
                <button type="button" class="tq-btn tq-btn-outline" id="cap-stop-btn">⏹️ Detener</button>
                <button type="button" class="tq-btn tq-btn-ghost" id="cap-restart-btn">🔄 Reiniciar</button>
              </div>

              <div class="controls-right">
                <div class="cap-speed-group" role="group" aria-label="Velocidad de reproducción">
                  ${[1, 1.2, 1.5, 1.8].map(spd => `
                    <button type="button" class="cap-speed-btn ${this.playbackSpeed === spd ? 'active' : ''}" data-speed="${spd}">
                      ${spd === 1.2 ? '1.2x Ágil' : `${spd}x`}
                    </button>
                  `).join('')}
                </div>
                <label class="narration-toggle-label">
                  <input type="checkbox" id="cap-tts-toggle" ${this.narrationEnabled ? 'checked' : ''}>
                  <span>🔊 Voz</span>
                </label>
              </div>
            </div>

            <div class="player-subtitles-box">
              <span class="subtitles-icon">💬</span>
              <p id="cap-subtitles-text" class="subtitles-text">${activeCap.scenes[0]?.text || 'Presiona Reproducir para iniciar.'}</p>
            </div>
            <div class="cap-facts-strip" id="cap-facts-strip">
              ${(activeCap.scenes[0]?.facts || []).map(f => `<span class="cap-fact-pill">${f}</span>`).join('')}
            </div>
          </div>
        </div>
      `;

      this.initPlayer(container);
      if (options.autoplay) {
        this.play();
        const playBtn = container.querySelector('#cap-play-btn');
        if (playBtn) playBtn.innerHTML = '⏸️ Pausar';
      }
    }

    initPlayer(container) {
      this.canvas = container.querySelector('#capsule-canvas');
      if (!this.canvas) return;
      this.ctx = this.canvas.getContext('2d');

      container.querySelectorAll('.cap-tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const capId = btn.getAttribute('data-cap');
          safePlayEffect('click');
          this.switchCapsule(capId);
          container.querySelectorAll('.cap-tab-btn').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
        });
      });

      const playBtn = container.querySelector('#cap-play-btn');
      const stopBtn = container.querySelector('#cap-stop-btn');
      const restartBtn = container.querySelector('#cap-restart-btn');
      const prevSceneBtn = container.querySelector('#cap-prev-scene-btn');
      const nextSceneBtn = container.querySelector('#cap-next-scene-btn');
      const timelineBar = container.querySelector('#cap-timeline-bar');
      const ttsToggle = container.querySelector('#cap-tts-toggle');

      if (playBtn) {
        playBtn.addEventListener('click', () => {
          safePlayEffect('click');
          if (this.isPlaying) {
            this.pause();
            playBtn.innerHTML = '▶️ Reanudar';
          } else {
            this.play();
            playBtn.innerHTML = '⏸️ Pausar';
          }
        });
      }

      if (stopBtn) {
        stopBtn.addEventListener('click', () => {
          safePlayEffect('click');
          this.stop();
          if (playBtn) playBtn.innerHTML = '▶️ Reproducir';
        });
      }

      if (restartBtn) {
        restartBtn.addEventListener('click', () => {
          safePlayEffect('click');
          this.seek(0);
          this.play();
          if (playBtn) playBtn.innerHTML = '⏸️ Pausar';
        });
      }

      if (prevSceneBtn) {
        prevSceneBtn.addEventListener('click', () => {
          safePlayEffect('click');
          this.jumpToSceneOffset(-1);
        });
      }

      if (nextSceneBtn) {
        nextSceneBtn.addEventListener('click', () => {
          safePlayEffect('click');
          this.jumpToSceneOffset(1);
        });
      }

      this._bindChapterButtons(container);

      container.querySelectorAll('.cap-speed-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const spd = parseFloat(btn.getAttribute('data-speed')) || 1.2;
          safePlayEffect('click');
          this.setSpeed(spd);
          container.querySelectorAll('.cap-speed-btn').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
        });
      });

      if (ttsToggle) {
        ttsToggle.addEventListener('change', (e) => {
          this.narrationEnabled = e.target.checked;
          if (!this.narrationEnabled) {
            safeStopSpeak();
          } else if (this.isPlaying) {
            const cap = CAPSULES_DATA[this.currentCapsuleId];
            const sc = cap?.scenes[Math.max(0, this.currentSceneIndex)];
            if (sc) safeSpeak(sc.text, this.playbackSpeed);
          }
        });
      }

      if (timelineBar) {
        timelineBar.addEventListener('click', (e) => {
          const rect = timelineBar.getBoundingClientRect();
          const clickPos = G.clamp01((e.clientX - rect.left) / rect.width);
          const cap = CAPSULES_DATA[this.currentCapsuleId];
          if (cap) this.seek(clickPos * cap.totalDuration);
        });
      }

      const gotoTopicBtn = container.querySelector('#cap-goto-topic-btn');
      if (gotoTopicBtn) {
        gotoTopicBtn.addEventListener('click', () => {
          const topicId = gotoTopicBtn.getAttribute('data-topic') || 'historia';
          safePlayEffect('click');
          this.pause();
          if (window.TIQuest.curriculum && typeof window.TIQuest.curriculum.openModule === 'function') {
            window.TIQuest.curriculum.openModule(topicId);
          }
        });
      }

      this.drawFrame(1.8);
      this.updateUI();
    }

    _bindChapterButtons(container) {
      container.querySelectorAll('.cap-chapter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const idx = parseInt(btn.getAttribute('data-scene'), 10);
          safePlayEffect('click');
          this.jumpToScene(idx);
        });
      });
    }

    setSpeed(spd) {
      this.playbackSpeed = Math.max(0.75, Math.min(2.0, spd));
      this.updateUI();
      if (this.isPlaying && this.narrationEnabled) {
        const cap = CAPSULES_DATA[this.currentCapsuleId];
        const sc = cap?.scenes[Math.max(0, this.currentSceneIndex)];
        if (sc) safeSpeak(sc.text, this.playbackSpeed);
      }
    }

    jumpToScene(idx) {
      const cap = CAPSULES_DATA[this.currentCapsuleId];
      if (!cap || !cap.scenes.length) return;
      const clamped = Math.max(0, Math.min(cap.scenes.length - 1, idx));
      this.currentSceneIndex = -1;
      this.seek(cap.scenes[clamped].start + 0.05);
      if (!this.isPlaying) {
        this.play();
        const playBtn = document.getElementById('cap-play-btn');
        if (playBtn) playBtn.innerHTML = '⏸️ Pausar';
      }
    }

    jumpToSceneOffset(delta) {
      const cap = CAPSULES_DATA[this.currentCapsuleId];
      if (!cap) return;
      const curIdx = Math.max(0, this.currentSceneIndex);
      this.jumpToScene(curIdx + delta);
    }

    switchCapsule(capId) {
      if (!CAPSULES_DATA[capId]) return;
      this.stop();
      this.currentCapsuleId = capId;
      const cap = CAPSULES_DATA[capId];
      const titleEl = document.getElementById('cap-active-title');
      const subEl = document.getElementById('cap-active-subtitle');
      const gotoBtn = document.getElementById('cap-goto-topic-btn');
      const chaptersEl = document.getElementById('cap-scene-chapters');

      if (titleEl) titleEl.textContent = `${cap.icon} ${cap.title}`;
      if (subEl) subEl.textContent = cap.subtitle;
      if (gotoBtn) gotoBtn.setAttribute('data-topic', cap.topic || 'historia');
      if (chaptersEl) {
        chaptersEl.innerHTML = cap.scenes.map((sc, idx) => `
          <button type="button" class="cap-chapter-btn ${idx === 0 ? 'active' : ''}" data-scene="${idx}" title="${sc.badge}">
            ${idx + 1}. ${sc.badge.replace(/^\d+\s*·\s*/, '').split(':')[0].slice(0, 20)}
          </button>
        `).join('');
        this._bindChapterButtons(document);
      }

      const playBtn = document.getElementById('cap-play-btn');
      if (playBtn) playBtn.innerHTML = '▶️ Reproducir';
      this.drawFrame(1.8);
      this.updateUI();
    }

    playCapsule(capId, autoplay = true) {
      const targetId = CAPSULES_DATA[capId] ? capId : this.getCapsuleForTopic(capId);
      const navBtn = document.querySelector(`.nav-btn[data-section="capsules"]`);
      if (navBtn) navBtn.click();
      this.render({ capsuleId: targetId, autoplay });
    }

    play() {
      if (this.isPlaying) return;
      const cap = CAPSULES_DATA[this.currentCapsuleId];
      if (this.currentTime >= cap.totalDuration) {
        this.currentTime = 0;
        this.currentSceneIndex = -1;
      }
      this.isPlaying = true;
      this.lastTimestamp = performance.now();
      this.loop(this.lastTimestamp);

      if (this.currentSceneIndex === -1) {
        this.onSceneChanged(0);
      }
    }

    pause() {
      this.isPlaying = false;
      if (this.animationFrameId) cancelAnimationFrame(this.animationFrameId);
      safeStopSpeak();
    }

    stop() {
      this.pause();
      this.currentTime = 0;
      this.currentSceneIndex = -1;
      this.drawFrame(1.8);
      this.updateUI();
      const cap = CAPSULES_DATA[this.currentCapsuleId];
      const subText = document.getElementById('cap-subtitles-text');
      const factsStrip = document.getElementById('cap-facts-strip');
      if (subText) subText.textContent = cap?.scenes[0]?.text || 'Presiona Reproducir para iniciar.';
      if (factsStrip && cap?.scenes[0]?.facts) {
        factsStrip.innerHTML = cap.scenes[0].facts.map(f => `<span class="cap-fact-pill">${f}</span>`).join('');
      }
    }

    seek(timeSec) {
      const cap = CAPSULES_DATA[this.currentCapsuleId];
      if (!cap) return;
      this.currentTime = Math.max(0, Math.min(cap.totalDuration, timeSec));
      const newSceneIdx = cap.scenes.findIndex(s => this.currentTime >= s.start && this.currentTime < s.end);
      if (newSceneIdx !== -1 && newSceneIdx !== this.currentSceneIndex) {
        this.onSceneChanged(newSceneIdx);
      }
      this.drawFrame();
      this.updateUI();
    }

    loop(timestamp) {
      if (!this.isPlaying) return;
      const dt = Math.min(0.08, (timestamp - this.lastTimestamp) / 1000);
      this.lastTimestamp = timestamp;

      const cap = CAPSULES_DATA[this.currentCapsuleId];
      this.currentTime += dt * this.playbackSpeed;

      if (this.currentTime >= cap.totalDuration) {
        this.currentTime = cap.totalDuration;
        this.isPlaying = false;
        this.drawFrame();
        this.updateUI();
        safePlayEffect('success');
        if (window.TIQuest.gamification && typeof window.TIQuest.gamification.recordActivityResult === 'function') {
          window.TIQuest.gamification.recordActivityResult({
            id: cap.id,
            type: 'capsule',
            score: 1,
            maxScore: 1,
            xpCap: 25,
            passed: true,
            title: `Cápsula: ${cap.title}`
          });
        }
        const playBtn = document.getElementById('cap-play-btn');
        if (playBtn) playBtn.innerHTML = '▶️ Repetir';
        return;
      }

      const sceneIdx = cap.scenes.findIndex(s => this.currentTime >= s.start && this.currentTime < s.end);
      if (sceneIdx !== -1 && sceneIdx !== this.currentSceneIndex) {
        this.onSceneChanged(sceneIdx);
      }

      this.drawFrame();
      this.updateUI();
      this.animationFrameId = requestAnimationFrame((ts) => this.loop(ts));
    }

    drawFrame(overridePreviewTime = null) {
      if (!this.ctx || !this.canvas) return;
      const cap = CAPSULES_DATA[this.currentCapsuleId];
      if (!cap) return;
      const w = this.canvas.width;
      const h = this.canvas.height;
      const t = overridePreviewTime !== null ? overridePreviewTime : this.currentTime;
      let scene = cap.scenes.find(s => t >= s.start && t < s.end);
      if (!scene) scene = cap.scenes[cap.scenes.length - 1];
      const sceneDuration = Math.max(0.1, scene.end - scene.start);
      const progress = Math.max(0, Math.min(1, (t - scene.start) / sceneDuration));
      this.ctx.clearRect(0, 0, w, h);
      scene.draw(this.ctx, progress, t, w, h);
    }

    onSceneChanged(newIdx) {
      this.currentSceneIndex = newIdx;
      const cap = CAPSULES_DATA[this.currentCapsuleId];
      const scene = cap.scenes[newIdx];
      if (!scene) return;

      const subEl = document.getElementById('cap-subtitles-text');
      const factsEl = document.getElementById('cap-facts-strip');
      if (subEl) subEl.textContent = scene.text;
      if (factsEl && scene.facts) {
        factsEl.innerHTML = scene.facts.map(f => `<span class="cap-fact-pill">${f}</span>`).join('');
      }

      document.querySelectorAll('#cap-scene-chapters .cap-chapter-btn').forEach((btn, idx) => {
        btn.classList.toggle('active', idx === newIdx);
      });

      if (this.narrationEnabled) {
        safeSpeak(scene.text, this.playbackSpeed);
      }
    }

    updateUI() {
      const cap = CAPSULES_DATA[this.currentCapsuleId];
      if (!cap) return;
      const fill = document.getElementById('cap-timeline-fill');
      const curLbl = document.getElementById('cap-current-time');
      const totLbl = document.getElementById('cap-total-time');
      const badgeEl = document.getElementById('capsule-scene-badge');

      const pct = Math.min(100, (this.currentTime / cap.totalDuration) * 100);
      if (fill) fill.style.width = `${pct}%`;
      if (curLbl) curLbl.textContent = this.formatTime(this.currentTime / this.playbackSpeed);
      if (totLbl) totLbl.textContent = `${this.formatTime(cap.totalDuration / this.playbackSpeed)} (${this.playbackSpeed}x)`;

      const scene = cap.scenes.find(s => this.currentTime >= s.start && this.currentTime < s.end) || cap.scenes[0];
      if (badgeEl && scene) badgeEl.textContent = scene.badge;
    }

    formatTime(seconds) {
      const s = Math.max(0, Math.floor(seconds));
      const m = Math.floor(s / 60);
      const rem = s % 60;
      return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
    }
  }

  window.TIQuest.capsules = new VideoCapsules();
})();
