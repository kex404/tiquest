/**
 * TI QUEST - video-capsules.js
 * Cápsulas de Video Animadas en Tiempo Real sobre Canvas con Narración TTS
 * Desarrollado para la plataforma educativa TI Quest
 */

(function () {
  'use strict';

  window.TIQuest = window.TIQuest || {};

  function safeSpeak(text) {
    if (window.TIQuest.tts && typeof window.TIQuest.tts.speak === 'function') {
      window.TIQuest.tts.speak(text);
    } else if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'es-ES';
      utterance.rate = 1.05;
      window.speechSynthesis.speak(utterance);
    }
  }

  function safeStopSpeak() {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  function safePlayEffect(effectId) {
    if (window.TIQuest.audio && typeof window.TIQuest.audio.playEffect === 'function') {
      window.TIQuest.audio.playEffect(effectId);
    }
  }

  // Definición de las 3 Cápsulas
  const CAPSULES_DATA = {
    "capsule-1": {
      id: "capsule-1",
      title: "De los Tubos de Vacío al Bolsillo",
      subtitle: "La asombrosa evolución del poder de cómputo en 45 segundos",
      totalDuration: 45,
      icon: "⏳",
      scenes: [
        {
          start: 0,
          end: 8,
          badge: "1945: ENIAC y la Era de Válvulas",
          text: "En 1945, la ENIAC usaba 18,000 tubos de vacío y pesaba 30 toneladas.",
          draw: (ctx, progress, time, w, h) => {
            // Fondo oscuro cálido
            const bg = ctx.createLinearGradient(0, 0, 0, h);
            bg.addColorStop(0, '#090d16');
            bg.addColorStop(1, '#1e1b2e');
            ctx.fillStyle = bg;
            ctx.fillRect(0, 0, w, h);

            // Tubo de vacío central grande
            const cx = w / 2;
            const cy = h / 2 - 20;

            // Brillo resplandeciente del filamento
            const glow = ctx.createRadialGradient(cx, cy, 20, cx, cy, 180);
            glow.addColorStop(0, 'rgba(245, 158, 11, 0.45)');
            glow.addColorStop(1, 'rgba(245, 158, 11, 0)');
            ctx.fillStyle = glow;
            ctx.beginPath();
            ctx.arc(cx, cy, 180, 0, Math.PI * 2);
            ctx.fill();

            // Bulbo de vidrio
            ctx.save();
            ctx.strokeStyle = '#94a3b8';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.arc(cx, cy - 30, 90, Math.PI, 0, false);
            ctx.lineTo(cx + 90, cy + 90);
            ctx.lineTo(cx - 90, cy + 90);
            ctx.closePath();
            ctx.stroke();

            // Reflejo de cristal
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(cx - 20, cy - 30, 70, Math.PI * 0.9, Math.PI * 1.3);
            ctx.stroke();

            // Base de baquelita / metal
            ctx.fillStyle = '#334155';
            ctx.fillRect(cx - 75, cy + 90, 150, 45);

            // Pines del tubo
            ctx.fillStyle = '#cbd5e1';
            for (let i = -3; i <= 3; i++) {
              ctx.fillRect(cx + i * 20 - 4, cy + 135, 8, 25);
            }

            // Filamento interno incandescente con animación de pulso
            const pulse = Math.sin(time * 8) * 0.15 + 0.85;
            ctx.strokeStyle = `rgba(239, 68, 68, ${pulse})`;
            ctx.lineWidth = 5;
            ctx.beginPath();
            ctx.moveTo(cx - 30, cy + 85);
            ctx.lineTo(cx - 25, cy - 40);
            ctx.lineTo(cx, cy - 60);
            ctx.lineTo(cx + 25, cy - 40);
            ctx.lineTo(cx + 30, cy + 85);
            ctx.stroke();

            // Rejilla de control
            ctx.strokeStyle = 'rgba(251, 191, 36, 0.6)';
            ctx.lineWidth = 2;
            for (let y = cy - 25; y < cy + 70; y += 15) {
              ctx.beginPath();
              ctx.ellipse(cx, y, 45, 8, 0, 0, Math.PI * 2);
              ctx.stroke();
            }
            ctx.restore();

            // Estadísticas flotantes
            ctx.fillStyle = '#f8fafc';
            ctx.font = 'bold 22px system-ui, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText("30 Toneladas • 18,000 Tubos de Vacío • 150 kW", cx, h - 90);
          }
        },
        {
          start: 8,
          end: 16,
          badge: "1947: El Transistor de Estado Sólido",
          text: "El transistor (1947) miniaturizó la electrónica. Miles caben en una uña.",
          draw: (ctx, progress, time, w, h) => {
            const bg = ctx.createLinearGradient(0, 0, 0, h);
            bg.addColorStop(0, '#06202a');
            bg.addColorStop(1, '#022c22');
            ctx.fillStyle = bg;
            ctx.fillRect(0, 0, w, h);

            const cx = w / 2;
            const cy = h / 2 - 20;

            // Cristal de silicio central
            ctx.save();
            ctx.fillStyle = '#0f766e';
            ctx.strokeStyle = '#2dd4bf';
            ctx.lineWidth = 3;
            ctx.fillRect(cx - 60, cy - 40, 120, 80);
            ctx.strokeRect(cx - 60, cy - 40, 120, 80);

            // Terminales metálicos (Emisor, Base, Colector)
            ctx.strokeStyle = '#fbbf24';
            ctx.lineWidth = 6;

            // Colector arriba
            ctx.beginPath();
            ctx.moveTo(cx, cy - 40);
            ctx.lineTo(cx, cy - 110);
            ctx.stroke();

            // Base izquierda
            ctx.beginPath();
            ctx.moveTo(cx - 60, cy);
            ctx.lineTo(cx - 130, cy);
            ctx.stroke();

            // Emisor abajo
            ctx.beginPath();
            ctx.moveTo(cx, cy + 40);
            ctx.lineTo(cx, cy + 110);
            ctx.stroke();

            // Electrones fluyendo
            const electronShift = (time * 120) % 70;
            ctx.fillStyle = '#38bdf8';
            ctx.beginPath();
            ctx.arc(cx, cy - 110 + electronShift, 6, 0, Math.PI * 2);
            ctx.fill();

            // Rótulos
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 18px monospace';
            ctx.textAlign = 'center';
            ctx.fillText("COLECTOR", cx, cy - 120);
            ctx.fillText("BASE", cx - 170, cy + 6);
            ctx.fillText("EMISOR", cx, cy + 135);

            ctx.font = 'bold 22px system-ui, sans-serif';
            ctx.fillText("Miniaturización y Estado Sólido (Silicio y Germanio)", cx, h - 90);
            ctx.restore();
          }
        },
        {
          start: 16,
          end: 24,
          badge: "1958: El Circuito Integrado",
          text: "Los circuitos integrados permitieron crear microprocesadores completos.",
          draw: (ctx, progress, time, w, h) => {
            const bg = ctx.createLinearGradient(0, 0, 0, h);
            bg.addColorStop(0, '#020617');
            bg.addColorStop(1, '#064e3b');
            ctx.fillStyle = bg;
            ctx.fillRect(0, 0, w, h);

            const cx = w / 2;
            const cy = h / 2 - 20;

            // Chip base cuadrado
            ctx.save();
            ctx.fillStyle = '#1e293b';
            ctx.strokeStyle = '#10b981';
            ctx.lineWidth = 4;
            ctx.fillRect(cx - 120, cy - 100, 240, 200);
            ctx.strokeRect(cx - 120, cy - 100, 240, 200);

            // Núcleo de silicio (Die)
            ctx.fillStyle = '#065f46';
            ctx.fillRect(cx - 70, cy - 60, 140, 120);

            // Pistas conductoras microscópicas animadas
            ctx.strokeStyle = '#34d399';
            ctx.lineWidth = 2;
            for (let i = -50; i <= 50; i += 20) {
              ctx.beginPath();
              ctx.moveTo(cx + i, cy - 50);
              ctx.lineTo(cx + i, cy + 50);
              ctx.stroke();

              ctx.beginPath();
              ctx.moveTo(cx - 60, cy + i);
              ctx.lineTo(cx + 60, cy + i);
              ctx.stroke();
            }

            // Pines dorados en los costados
            ctx.fillStyle = '#fbbf24';
            for (let y = cy - 80; y <= cy + 80; y += 25) {
              // Izquierda
              ctx.fillRect(cx - 150, y - 6, 30, 12);
              // Derecha
              ctx.fillRect(cx + 120, y - 6, 30, 12);
            }

            ctx.fillStyle = '#f8fafc';
            ctx.font = 'bold 22px system-ui, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText("Nacimiento del Microprocesador • Ley de Moore", cx, h - 90);
            ctx.restore();
          }
        },
        {
          start: 24,
          end: 32,
          badge: "1975-1984: La Computadora Personal",
          text: "Las computadoras personales de los 80s democratizaron la tecnología.",
          draw: (ctx, progress, time, w, h) => {
            const bg = ctx.createLinearGradient(0, 0, 0, h);
            bg.addColorStop(0, '#1e293b');
            bg.addColorStop(1, '#0f172a');
            ctx.fillStyle = bg;
            ctx.fillRect(0, 0, w, h);

            const cx = w / 2;
            const cy = h / 2 - 30;

            // Monitor CRT Retro beige
            ctx.save();
            ctx.fillStyle = '#cbd5e1';
            ctx.strokeStyle = '#64748b';
            ctx.lineWidth = 4;
            ctx.fillRect(cx - 130, cy - 100, 260, 190);
            ctx.strokeRect(cx - 130, cy - 100, 260, 190);

            // Pantalla de fósforo verde
            ctx.fillStyle = '#022c22';
            ctx.fillRect(cx - 105, cy - 80, 210, 145);

            // Líneas de escaneo CRT y texto
            ctx.fillStyle = '#22c55e';
            ctx.font = 'bold 15px monospace';
            ctx.textAlign = 'left';
            ctx.fillText("TI QUEST PC-DOS v1.0", cx - 90, cy - 50);
            ctx.fillText("640 KB RAM OK", cx - 90, cy - 25);
            ctx.fillText("C:\\> READY_", cx - 90, cy);

            // Cursor parpadeante
            if (Math.floor(time * 3) % 2 === 0) {
              ctx.fillRect(cx + 15, cy - 12, 10, 14);
            }

            // Teclado
            ctx.fillStyle = '#94a3b8';
            ctx.fillRect(cx - 150, cy + 105, 300, 35);
            ctx.fillStyle = '#475569';
            for (let x = cx - 140; x < cx + 140; x += 22) {
              ctx.fillRect(x, cy + 112, 16, 20);
            }

            ctx.fillStyle = '#f8fafc';
            ctx.font = 'bold 22px system-ui, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText("Apple II • IBM PC • De laboratorios a los hogares", cx, h - 90);
            ctx.restore();
          }
        },
        {
          start: 32,
          end: 40,
          badge: "2007: La Era del Smartphone",
          text: "Hoy llevamos en el bolsillo más poder de cómputo que el que llevó al hombre a la Luna.",
          draw: (ctx, progress, time, w, h) => {
            const bg = ctx.createLinearGradient(0, 0, 0, h);
            bg.addColorStop(0, '#0f172a');
            bg.addColorStop(1, '#1e1b4b');
            ctx.fillStyle = bg;
            ctx.fillRect(0, 0, w, h);

            const cx = w / 2;
            const cy = h / 2 - 20;

            // Smartphone moderno
            ctx.save();
            ctx.fillStyle = '#020617';
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.roundRect(cx - 80, cy - 130, 160, 260, [24]);
            ctx.fill();
            ctx.stroke();

            // Pantalla OLED brillante
            const screenGlow = ctx.createLinearGradient(cx - 70, cy - 110, cx + 70, cy + 110);
            screenGlow.addColorStop(0, '#3b82f6');
            screenGlow.addColorStop(1, '#8b5cf6');
            ctx.fillStyle = screenGlow;
            ctx.beginPath();
            ctx.roundRect(cx - 72, cy - 118, 144, 236, [16]);
            ctx.fill();

            // Notch / Isla dinámica
            ctx.fillStyle = '#000000';
            ctx.beginPath();
            ctx.roundRect(cx - 25, cy - 114, 50, 12, [6]);
            ctx.fill();

            // Grid de iconos
            ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
            for (let row = 0; row < 3; row++) {
              for (let col = 0; col < 3; col++) {
                ctx.beginPath();
                ctx.roundRect(cx - 52 + col * 40, cy - 75 + row * 45, 26, 26, [6]);
                ctx.fill();
              }
            }

            // Comparación con Apolo 11
            ctx.fillStyle = '#facc15';
            ctx.font = 'bold 22px system-ui, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText("🚀 100,000x más rápido que la computadora del Apolo 11", cx, h - 90);
            ctx.restore();
          }
        },
        {
          start: 40,
          end: 45,
          badge: "Hoy: Nube e Inteligencia Artificial",
          text: "La nube y la IA definen la era actual de la computación.",
          draw: (ctx, progress, time, w, h) => {
            const bg = ctx.createLinearGradient(0, 0, 0, h);
            bg.addColorStop(0, '#090d16');
            bg.addColorStop(1, '#3b0764');
            ctx.fillStyle = bg;
            ctx.fillRect(0, 0, w, h);

            const cx = w / 2;
            const cy = h / 2 - 30;

            // Red neuronal y nodos flotantes
            ctx.save();
            const nodes = [
              { x: cx - 140, y: cy - 60 },
              { x: cx - 140, y: cy + 60 },
              { x: cx, y: cy - 90 },
              { x: cx, y: cy },
              { x: cx, y: cy + 90 },
              { x: cx + 140, y: cy - 50 },
              { x: cx + 140, y: cy + 50 }
            ];

            // Conexiones sinápticas que brillan
            ctx.strokeStyle = 'rgba(192, 132, 252, 0.5)';
            ctx.lineWidth = 2;
            nodes.forEach((n1, i) => {
              nodes.forEach((n2, j) => {
                if (j > i && Math.hypot(n1.x - n2.x, n1.y - n2.y) < 180) {
                  ctx.beginPath();
                  ctx.moveTo(n1.x, n1.y);
                  ctx.lineTo(n2.x, n2.y);
                  ctx.stroke();
                }
              });
            });

            // Nodos con pulsaciones de luz
            nodes.forEach((n, i) => {
              const rad = 14 + Math.sin(time * 6 + i) * 3;
              ctx.fillStyle = '#a855f7';
              ctx.beginPath();
              ctx.arc(n.x, n.y, rad, 0, Math.PI * 2);
              ctx.fill();

              ctx.fillStyle = '#ffffff';
              ctx.beginPath();
              ctx.arc(n.x, n.y, 5, 0, Math.PI * 2);
              ctx.fill();
            });

            ctx.fillStyle = '#f8fafc';
            ctx.font = 'bold 24px system-ui, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText("Cloud Computing • Grandes Modelos de Lenguaje • Futuro Cuántico", cx, h - 90);
            ctx.restore();
          }
        }
      ]
    },

    "capsule-2": {
      id: "capsule-2",
      title: "El Viaje de un Paquete de Datos",
      subtitle: "De tu navegador al servidor web y de vuelta en milisegundos",
      totalDuration: 45,
      icon: "🌐",
      scenes: [
        {
          start: 0,
          end: 8,
          badge: "Paso 1: La Petición del Usuario",
          text: "Cuando escribes una dirección web, comienza un viaje invisible.",
          draw: (ctx, progress, time, w, h) => {
            const bg = ctx.createLinearGradient(0, 0, 0, h);
            bg.addColorStop(0, '#0f172a');
            bg.addColorStop(1, '#1e293b');
            ctx.fillStyle = bg;
            ctx.fillRect(0, 0, w, h);

            const cx = w / 2;
            const cy = h / 2 - 20;

            // Laptop del usuario
            ctx.save();
            ctx.fillStyle = '#334155';
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 3;
            ctx.fillRect(cx - 160, cy - 80, 320, 170);
            ctx.strokeRect(cx - 160, cy - 80, 320, 170);

            // Pantalla del navegador
            ctx.fillStyle = '#020617';
            ctx.fillRect(cx - 145, cy - 65, 290, 140);

            // Barra de direcciones del navegador
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(cx - 130, cy - 50, 260, 28);

            // URL que se tipea
            ctx.fillStyle = '#38bdf8';
            ctx.font = 'bold 15px monospace';
            ctx.textAlign = 'left';
            const fullUrl = "https://tiquest.edu";
            const charsToShow = Math.min(fullUrl.length, Math.floor(progress * fullUrl.length * 2));
            ctx.fillText(fullUrl.substring(0, charsToShow) + (Math.floor(time * 4) % 2 === 0 ? "|" : ""), cx - 118, cy - 31);

            // Base de la laptop
            ctx.fillStyle = '#475569';
            ctx.fillRect(cx - 190, cy + 90, 380, 20);

            ctx.fillStyle = '#f8fafc';
            ctx.font = 'bold 22px system-ui, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText("Presionas Enter y se dispara el protocolo TCP/IP", cx, h - 90);
            ctx.restore();
          }
        },
        {
          start: 8,
          end: 16,
          badge: "Paso 2: Resolución DNS",
          text: "El servidor DNS traduce el nombre de dominio a una dirección IP numérica.",
          draw: (ctx, progress, time, w, h) => {
            const bg = ctx.createLinearGradient(0, 0, 0, h);
            bg.addColorStop(0, '#0c1a2e');
            bg.addColorStop(1, '#064e3b');
            ctx.fillStyle = bg;
            ctx.fillRect(0, 0, w, h);

            const cx = w / 2;
            const cy = h / 2 - 20;

            // Cliente a la izquierda
            ctx.save();
            ctx.fillStyle = '#1e293b';
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 3;
            ctx.fillRect(cx - 240, cy - 60, 120, 90);
            ctx.strokeRect(cx - 240, cy - 60, 120, 90);
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 16px system-ui';
            ctx.textAlign = 'center';
            ctx.fillText("Tu Equipo", cx - 180, cy - 10);
            ctx.font = '12px monospace';
            ctx.fillText("192.168.1.50", cx - 180, cy + 12);

            // Servidor DNS a la derecha
            ctx.fillStyle = '#065f46';
            ctx.strokeStyle = '#10b981';
            ctx.lineWidth = 3;
            ctx.fillRect(cx + 120, cy - 70, 130, 110);
            ctx.strokeRect(cx + 120, cy - 70, 130, 110);
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 16px system-ui';
            ctx.fillText("Servidor DNS", cx + 185, cy - 25);
            ctx.font = '12px monospace';
            ctx.fillText("Guía Telefónica", cx + 185, cy);
            ctx.fillText("8.8.8.8", cx + 185, cy + 20);

            // Flecha con paquete viajando
            const travel = (progress * 2) % 1;
            const packetX = (cx - 100) + travel * 200;

            ctx.strokeStyle = '#fbbf24';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(cx - 100, cy - 10);
            ctx.lineTo(cx + 100, cy - 10);
            ctx.stroke();

            // Paquete brillante
            ctx.fillStyle = '#f59e0b';
            ctx.fillRect(packetX - 15, cy - 22, 30, 24);
            ctx.fillStyle = '#000';
            ctx.font = 'bold 10px monospace';
            ctx.fillText("DNS?", packetX, cy - 6);

            ctx.fillStyle = '#f8fafc';
            ctx.font = 'bold 22px system-ui, sans-serif';
            ctx.fillText("tiquest.edu ➡️ 198.51.100.42 (IP Destino Obtenida)", cx, h - 90);
            ctx.restore();
          }
        },
        {
          start: 16,
          end: 24,
          badge: "Paso 3: Fragmentación de Paquetes",
          text: "Los datos se dividen en pequeños paquetes que viajan independientemente.",
          draw: (ctx, progress, time, w, h) => {
            const bg = ctx.createLinearGradient(0, 0, 0, h);
            bg.addColorStop(0, '#111827');
            bg.addColorStop(1, '#1e1b4b');
            ctx.fillStyle = bg;
            ctx.fillRect(0, 0, w, h);

            const cx = w / 2;
            const cy = h / 2 - 20;

            // Gran archivo original a la izquierda
            ctx.save();
            ctx.fillStyle = '#4f46e5';
            ctx.strokeStyle = '#818cf8';
            ctx.lineWidth = 3;
            ctx.fillRect(cx - 260, cy - 70, 110, 130);
            ctx.strokeRect(cx - 260, cy - 70, 110, 130);
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 16px system-ui';
            ctx.textAlign = 'center';
            ctx.fillText("Datos Web", cx - 205, cy - 10);
            ctx.font = '12px system-ui';
            ctx.fillText("(HTML/JS)", cx - 205, cy + 15);

            // 4 Paquetes divididos moviéndose a la derecha
            const packetColors = ['#ec4899', '#3b82f6', '#10b981', '#f59e0b'];
            for (let i = 0; i < 4; i++) {
              const px = (cx - 80) + i * 85 + Math.sin(time * 3 + i) * 6;
              const py = cy - 40 + (i % 2 === 0 ? -15 : 20);

              ctx.fillStyle = packetColors[i];
              ctx.beginPath();
              ctx.roundRect(px, py, 70, 48, [6]);
              ctx.fill();

              ctx.fillStyle = '#ffffff';
              ctx.font = 'bold 12px monospace';
              ctx.fillText(`PKT #${i+1}`, px + 35, py + 22);
              ctx.font = '9px monospace';
              ctx.fillText("1500 B", px + 35, py + 38);
            }

            ctx.fillStyle = '#f8fafc';
            ctx.font = 'bold 22px system-ui, sans-serif';
            ctx.fillText("MTU Estándar de 1500 Bytes por Paquete IP", cx, h - 90);
            ctx.restore();
          }
        },
        {
          start: 24,
          end: 32,
          badge: "Paso 4: Enrutamiento Dinámico",
          text: "Los routers leen la dirección destino y reenvían cada paquete por la mejor ruta.",
          draw: (ctx, progress, time, w, h) => {
            const bg = ctx.createLinearGradient(0, 0, 0, h);
            bg.addColorStop(0, '#090d16');
            bg.addColorStop(1, '#0f2744');
            ctx.fillStyle = bg;
            ctx.fillRect(0, 0, w, h);

            const cx = w / 2;
            const cy = h / 2 - 30;

            // Red de routers
            ctx.save();
            const routers = [
              { x: cx - 200, y: cy, label: "Router Hogar" },
              { x: cx - 70, y: cy - 70, label: "Router ISP 1" },
              { x: cx - 70, y: cy + 70, label: "Router ISP 2" },
              { x: cx + 70, y: cy - 70, label: "Fibra Tránsito" },
              { x: cx + 70, y: cy + 70, label: "Cable Submarino" },
              { x: cx + 200, y: cy, label: "Router Borde" }
            ];

            // Líneas de conexión
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(routers[0].x, routers[0].y);
            ctx.lineTo(routers[1].x, routers[1].y);
            ctx.lineTo(routers[3].x, routers[3].y);
            ctx.lineTo(routers[5].x, routers[5].y);
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(routers[0].x, routers[0].y);
            ctx.lineTo(routers[2].x, routers[2].y);
            ctx.lineTo(routers[4].x, routers[4].y);
            ctx.lineTo(routers[5].x, routers[5].y);
            ctx.stroke();

            // Dibujar nodos router
            routers.forEach(r => {
              ctx.fillStyle = '#1e293b';
              ctx.strokeStyle = '#67e8f9';
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.arc(r.x, r.y, 24, 0, Math.PI * 2);
              ctx.fill();
              ctx.stroke();

              ctx.fillStyle = '#ffffff';
              ctx.font = '10px system-ui';
              ctx.textAlign = 'center';
              ctx.fillText(r.label, r.x, r.y + 40);
            });

            // Paquete en movimiento por la ruta superior
            const pct = (progress * 2) % 1;
            const flyingX = (cx - 200) + pct * 400;
            const flyingY = cy - Math.sin(pct * Math.PI) * 70;

            ctx.fillStyle = '#eab308';
            ctx.beginPath();
            ctx.arc(flyingX, flyingY, 10, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = '#f8fafc';
            ctx.font = 'bold 22px system-ui, sans-serif';
            ctx.fillText("Algoritmos BGP y OSPF seleccionan la ruta más rápida", cx, h - 90);
            ctx.restore();
          }
        },
        {
          start: 32,
          end: 40,
          badge: "Paso 5: Servidor Web en Data Center",
          text: "El servidor web recibe los paquetes, procesa la solicitud y envía la respuesta.",
          draw: (ctx, progress, time, w, h) => {
            const bg = ctx.createLinearGradient(0, 0, 0, h);
            bg.addColorStop(0, '#020617');
            bg.addColorStop(1, '#064e3b');
            ctx.fillStyle = bg;
            ctx.fillRect(0, 0, w, h);

            const cx = w / 2;
            const cy = h / 2 - 20;

            // Armario Rack de Servidores
            ctx.save();
            ctx.fillStyle = '#0f172a';
            ctx.strokeStyle = '#22c55e';
            ctx.lineWidth = 4;
            ctx.fillRect(cx - 100, cy - 110, 200, 220);
            ctx.strokeRect(cx - 100, cy - 110, 200, 220);

            // Servidores en rack (bahías)
            for (let y = cy - 90; y <= cy + 70; y += 40) {
              ctx.fillStyle = '#1e293b';
              ctx.fillRect(cx - 85, y, 170, 32);

              // LEDs de estado titilantes
              for (let i = 0; i < 4; i++) {
                const ledOn = Math.floor(time * (10 + i * 3)) % 2 === 0;
                ctx.fillStyle = ledOn ? '#22c55e' : '#14532d';
                ctx.beginPath();
                ctx.arc(cx - 70 + i * 16, y + 16, 4, 0, Math.PI * 2);
                ctx.fill();
              }

              // Rejilla de ventilación
              ctx.fillStyle = '#475569';
              ctx.fillRect(cx + 20, y + 8, 55, 16);
            }

            ctx.fillStyle = '#f8fafc';
            ctx.font = 'bold 22px system-ui, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText("HTTP/200 OK • Servidor Nginx/Apache devuelve la página", cx, h - 90);
            ctx.restore();
          }
        },
        {
          start: 40,
          end: 45,
          badge: "Paso 6: Renderizado Final en tu Pantalla",
          text: "Tu navegador reensambla los paquetes y muestra la página en tu pantalla.",
          draw: (ctx, progress, time, w, h) => {
            const bg = ctx.createLinearGradient(0, 0, 0, h);
            bg.addColorStop(0, '#090d16');
            bg.addColorStop(1, '#1e3a8a');
            ctx.fillStyle = bg;
            ctx.fillRect(0, 0, w, h);

            const cx = w / 2;
            const cy = h / 2 - 20;

            // Monitor con la página completada
            ctx.save();
            ctx.fillStyle = '#ffffff';
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 5;
            ctx.fillRect(cx - 180, cy - 100, 360, 200);
            ctx.strokeRect(cx - 180, cy - 100, 360, 200);

            // Contenido web simulado
            ctx.fillStyle = '#2563eb';
            ctx.fillRect(cx - 180, cy - 100, 360, 35);
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 16px system-ui';
            ctx.textAlign = 'left';
            ctx.fillText("TI QUEST - Academia de Tecnología", cx - 160, cy - 76);

            // Bloques de la página web
            ctx.fillStyle = '#e2e8f0';
            ctx.fillRect(cx - 160, cy - 45, 150, 75);
            ctx.fillRect(cx + 10, cy - 45, 150, 75);

            ctx.fillStyle = '#22c55e';
            ctx.font = 'bold 18px system-ui';
            ctx.textAlign = 'center';
            ctx.fillText("¡Página Web Cargada en 42 ms! 🎉", cx, cy + 60);

            ctx.fillStyle = '#f8fafc';
            ctx.font = 'bold 22px system-ui, sans-serif';
            ctx.fillText("El ciclo completo dura menos de un abrir y cerrar de ojos", cx, h - 90);
            ctx.restore();
          }
        }
      ]
    },

    "capsule-3": {
      id: "capsule-3",
      title: "Escudo Digital: Detectar Phishing en 5 Segundos",
      subtitle: "Técnica de escaneo visual instantáneo para neutralizar ciberestafas",
      totalDuration: 40,
      icon: "🛡️",
      scenes: [
        {
          start: 0,
          end: 7,
          badge: "Alerta de Amenaza Global",
          text: "El phishing es la amenaza número uno en Internet. Aprende a detectarlo en 5 segundos.",
          draw: (ctx, progress, time, w, h) => {
            const bg = ctx.createLinearGradient(0, 0, 0, h);
            bg.addColorStop(0, '#1c1917');
            bg.addColorStop(1, '#450a0a');
            ctx.fillStyle = bg;
            ctx.fillRect(0, 0, w, h);

            const cx = w / 2;
            const cy = h / 2 - 20;

            // Anzuelo digital amenazante
            ctx.save();
            ctx.strokeStyle = '#ef4444';
            ctx.lineWidth = 6;
            ctx.beginPath();
            ctx.moveTo(cx, cy - 120);
            ctx.lineTo(cx, cy - 10);
            ctx.arc(cx - 40, cy - 10, 40, 0, Math.PI * 0.9, false);
            ctx.lineTo(cx - 20, cy + 15);
            ctx.stroke();

            // Correo trampa colgando
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(cx - 90, cy + 20, 180, 100);
            ctx.strokeStyle = '#ef4444';
            ctx.lineWidth = 3;
            ctx.strokeRect(cx - 90, cy + 20, 180, 100);

            // Signo de advertencia en el sobre
            ctx.fillStyle = '#dc2626';
            ctx.font = 'bold 36px system-ui';
            ctx.textAlign = 'center';
            ctx.fillText("⚠️", cx, cy + 80);

            ctx.fillStyle = '#f8fafc';
            ctx.font = 'bold 22px system-ui, sans-serif';
            ctx.fillText("Más del 90% de los incidentes de ciberseguridad inician con Phishing", cx, h - 90);
            ctx.restore();
          }
        },
        {
          start: 7,
          end: 14,
          badge: "Segundo 1: Inspecciona el Remitente",
          text: "Segundo 1: Revisa el remitente. ¿El dominio es legítimo o tiene caracteres extraños?",
          draw: (ctx, progress, time, w, h) => {
            const bg = ctx.createLinearGradient(0, 0, 0, h);
            bg.addColorStop(0, '#0c1a2e');
            bg.addColorStop(1, '#1e1b4b');
            ctx.fillStyle = bg;
            ctx.fillRect(0, 0, w, h);

            const cx = w / 2;
            const cy = h / 2 - 20;

            // Cabecera de correo con lupa
            ctx.save();
            ctx.fillStyle = '#1e293b';
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 3;
            ctx.fillRect(cx - 220, cy - 70, 440, 130);
            ctx.strokeRect(cx - 220, cy - 70, 440, 130);

            ctx.fillStyle = '#94a3b8';
            ctx.font = '16px system-ui';
            ctx.textAlign = 'left';
            ctx.fillText("De: Soporte Banco Nacional", cx - 190, cy - 30);

            // Dirección falsa resaltada en rojo
            ctx.fillStyle = '#ef4444';
            ctx.font = 'bold 18px monospace';
            ctx.fillText("<seguridad@banc0-alerta.xyz>", cx - 190, cy + 10);

            // Caja de alerta roja
            ctx.strokeStyle = '#dc2626';
            ctx.lineWidth = 3;
            ctx.strokeRect(cx - 195, cy - 10, 390, 35);

            ctx.fillStyle = '#f8fafc';
            ctx.font = 'bold 22px system-ui, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText("¡Cuidado con dominios raros y números que reemplazan letras!", cx, h - 90);
            ctx.restore();
          }
        },
        {
          start: 14,
          end: 21,
          badge: "Segundo 2: Desconfía de la Urgencia",
          text: "Segundo 2: ¿El mensaje crea urgencia artificial? Los estafadores presionan para que actúes sin pensar.",
          draw: (ctx, progress, time, w, h) => {
            const bg = ctx.createLinearGradient(0, 0, 0, h);
            bg.addColorStop(0, '#1f1300');
            bg.addColorStop(1, '#451a03');
            ctx.fillStyle = bg;
            ctx.fillRect(0, 0, w, h);

            const cx = w / 2;
            const cy = h / 2 - 25;

            // Cronómetro parpadeante de cuenta regresiva
            ctx.save();
            const pulse = Math.sin(time * 8) * 0.2 + 0.8;
            ctx.strokeStyle = `rgba(245, 158, 11, ${pulse})`;
            ctx.lineWidth = 6;
            ctx.beginPath();
            ctx.arc(cx, cy, 75, 0, Math.PI * 2);
            ctx.stroke();

            // Tiempo restante falso
            ctx.fillStyle = '#fbbf24';
            ctx.font = 'bold 36px monospace';
            ctx.textAlign = 'center';
            ctx.fillText("00:14:59", cx, cy + 12);

            ctx.fillStyle = '#f87171';
            ctx.font = 'bold 18px system-ui';
            ctx.fillText("¡SU CUENTA SERÁ CERRADA EN MINUTOS!", cx, cy + 115);

            ctx.fillStyle = '#f8fafc';
            ctx.font = 'bold 22px system-ui, sans-serif';
            ctx.fillText("La urgencia artificial busca anular tu pensamiento crítico", cx, h - 90);
            ctx.restore();
          }
        },
        {
          start: 21,
          end: 28,
          badge: "Segundo 3: Verifica el Enlace Real",
          text: "Segundo 3: Pasa el cursor sobre los enlaces. ¿La URL real coincide con lo que dice?",
          draw: (ctx, progress, time, w, h) => {
            const bg = ctx.createLinearGradient(0, 0, 0, h);
            bg.addColorStop(0, '#020617');
            bg.addColorStop(1, '#1e293b');
            ctx.fillStyle = bg;
            ctx.fillRect(0, 0, w, h);

            const cx = w / 2;
            const cy = h / 2 - 25;

            // Botón visible atractivo
            ctx.save();
            ctx.fillStyle = '#2563eb';
            ctx.beginPath();
            ctx.roundRect(cx - 150, cy - 50, 300, 48, [8]);
            ctx.fill();

            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 18px system-ui';
            ctx.textAlign = 'center';
            ctx.fillText("Verificar Mi Cuenta Bancaria", cx, cy - 20);

            // Cursor del mouse
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.moveTo(cx + 20, cy - 10);
            ctx.lineTo(cx + 40, cy + 30);
            ctx.lineTo(cx + 25, cy + 32);
            ctx.lineTo(cx + 15, cy + 15);
            ctx.closePath();
            ctx.fill();

            // Tooltip con la URL real desenmascarada
            ctx.fillStyle = '#0f172a';
            ctx.strokeStyle = '#ef4444';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.roundRect(cx - 180, cy + 40, 360, 40, [6]);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = '#f87171';
            ctx.font = 'bold 14px monospace';
            ctx.fillText("Destino: http://192.168.10.4/robo.php", cx, cy + 65);

            ctx.fillStyle = '#f8fafc';
            ctx.font = 'bold 22px system-ui, sans-serif';
            ctx.fillText("El texto visible casi siempre oculta una trampa numérica", cx, h - 90);
            ctx.restore();
          }
        },
        {
          start: 28,
          end: 35,
          badge: "Segundo 4: ¿Te Piden Datos Sensibles?",
          text: "Segundo 4: ¿Te piden contraseñas, datos bancarios o información personal? Desconfía siempre.",
          draw: (ctx, progress, time, w, h) => {
            const bg = ctx.createLinearGradient(0, 0, 0, h);
            bg.addColorStop(0, '#1e1b4b');
            bg.addColorStop(1, '#311042');
            ctx.fillStyle = bg;
            ctx.fillRect(0, 0, w, h);

            const cx = w / 2;
            const cy = h / 2 - 25;

            // Formulario falso solicitando secretos
            ctx.save();
            ctx.fillStyle = '#1e293b';
            ctx.strokeStyle = '#e11d48';
            ctx.lineWidth = 3;
            ctx.fillRect(cx - 180, cy - 80, 360, 160);
            ctx.strokeRect(cx - 180, cy - 80, 360, 160);

            ctx.fillStyle = '#f43f5e';
            ctx.font = 'bold 16px system-ui';
            ctx.textAlign = 'left';
            ctx.fillText("🔒 Ingrese su Número de Tarjeta:", cx - 150, cy - 45);
            ctx.fillText("🔑 Ingrese su Contraseña Bancaria:", cx - 150, cy);
            ctx.fillText("📱 Ingrese el Código SMS de 6 dígitos:", cx - 150, cy + 45);

            // Sello gigante de PROHIBIDO
            ctx.strokeStyle = '#ef4444';
            ctx.lineWidth = 6;
            ctx.beginPath();
            ctx.arc(cx + 100, cy, 45, 0, Math.PI * 2);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(cx + 68, cy - 32);
            ctx.lineTo(cx + 132, cy + 32);
            ctx.stroke();

            ctx.fillStyle = '#f8fafc';
            ctx.font = 'bold 22px system-ui, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText("Las entidades legítimas NUNCA solicitan claves por correo", cx, h - 90);
            ctx.restore();
          }
        },
        {
          start: 35,
          end: 40,
          badge: "Segundo 5: Consulta por Canales Oficiales",
          text: "Segundo 5: Ante la duda, contacta directamente a la empresa por sus canales oficiales.",
          draw: (ctx, progress, time, w, h) => {
            const bg = ctx.createLinearGradient(0, 0, 0, h);
            bg.addColorStop(0, '#064e3b');
            bg.addColorStop(1, '#022c22');
            ctx.fillStyle = bg;
            ctx.fillRect(0, 0, w, h);

            const cx = w / 2;
            const cy = h / 2 - 25;

            // Escudo dorado de protección
            ctx.save();
            ctx.fillStyle = '#10b981';
            ctx.strokeStyle = '#fbbf24';
            ctx.lineWidth = 6;
            ctx.beginPath();
            ctx.moveTo(cx, cy - 90);
            ctx.lineTo(cx + 75, cy - 50);
            ctx.lineTo(cx + 75, cy + 20);
            ctx.quadraticCurveTo(cx + 75, cy + 85, cx, cy + 110);
            ctx.quadraticCurveTo(cx - 75, cy + 85, cx - 75, cy + 20);
            ctx.lineTo(cx - 75, cy - 50);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // Tilde de aprobación en el escudo
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 8;
            ctx.beginPath();
            ctx.moveTo(cx - 30, cy + 10);
            ctx.lineTo(cx - 10, cy + 35);
            ctx.lineTo(cx + 35, cy - 25);
            ctx.stroke();

            ctx.fillStyle = '#f8fafc';
            ctx.font = 'bold 22px system-ui, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText("Zero Trust: Verifica siempre de forma independiente y protégete", cx, h - 90);
            ctx.restore();
          }
        }
      ]
    }
  };

  class VideoCapsules {
    constructor() {
      this.currentCapsuleId = "capsule-1";
      this.isPlaying = false;
      this.currentTime = 0;
      this.lastTimestamp = 0;
      this.currentSceneIndex = -1;
      this.narrationEnabled = true;
      this.animationFrameId = null;
      this.canvas = null;
      this.ctx = null;
    }

    render() {
      const container = document.getElementById('section-capsules');
      if (!container) return;

      container.innerHTML = `
        <div class="capsules-wrapper">
          <div class="capsules-header">
            <span class="capsule-pill">Micro-Aprendizaje Multimedia</span>
            <h1 class="capsules-title">Cápsulas de Video Animadas en Tiempo Real</h1>
            <p class="capsules-subtitle">
              Conceptos clave explicados en menos de un minuto mediante animaciones HTML5 Canvas sincronizadas con narración por voz sintetizada (TTS).
            </p>
          </div>

          <!-- Selector de Cápsulas -->
          <div class="capsule-selector-tabs">
            <button class="cap-tab-btn ${this.currentCapsuleId === 'capsule-1' ? 'active' : ''}" data-cap="capsule-1">
              ⏳ 1. Tubos de Vacío al Bolsillo
            </button>
            <button class="cap-tab-btn ${this.currentCapsuleId === 'capsule-2' ? 'active' : ''}" data-cap="capsule-2">
              🌐 2. Viaje de un Paquete de Datos
            </button>
            <button class="cap-tab-btn ${this.currentCapsuleId === 'capsule-3' ? 'active' : ''}" data-cap="capsule-3">
              🛡️ 3. Detectar Phishing en 5 Segundos
            </button>
          </div>

          <!-- Reproductor de Video Canvas -->
          <div class="capsule-player-box">
            <div class="canvas-responsive-container">
              <canvas id="capsule-canvas" width="1280" height="720"></canvas>
              <div id="capsule-scene-badge" class="capsule-scene-badge">Cargando Cápsula...</div>
            </div>

            <!-- Barra de Progreso y Tiempo -->
            <div class="player-timeline-wrap">
              <div class="timeline-bar" id="cap-timeline-bar">
                <div class="timeline-fill" id="cap-timeline-fill" style="width: 0%;"></div>
              </div>
              <div class="timeline-time-labels">
                <span id="cap-current-time">00:00</span>
                <span id="cap-total-time">00:45</span>
              </div>
            </div>

            <!-- Controles de Reproducción -->
            <div class="player-controls-bar">
              <div class="controls-left">
                <button class="tq-btn tq-btn-primary" id="cap-play-btn">
                  ▶️ Reproducir
                </button>
                <button class="tq-btn tq-btn-outline" id="cap-stop-btn">
                  ⏹️ Detener
                </button>
                <button class="tq-btn tq-btn-ghost" id="cap-restart-btn">
                  🔄 Reiniciar
                </button>
              </div>

              <div class="controls-right">
                <label class="narration-toggle-label">
                  <input type="checkbox" id="cap-tts-toggle" ${this.narrationEnabled ? 'checked' : ''}>
                  <span>🔊 Narración por Voz (TTS)</span>
                </label>
              </div>
            </div>

            <!-- Subtítulos Sincronizados -->
            <div class="player-subtitles-box">
              <span class="subtitles-icon">💬</span>
              <p id="cap-subtitles-text" class="subtitles-text">Presiona "Reproducir" para iniciar la cápsula animada.</p>
            </div>
          </div>
        </div>
      `;

      this.initPlayer(container);
    }

    initPlayer(container) {
      this.canvas = container.querySelector('#capsule-canvas');
      if (!this.canvas) return;
      this.ctx = this.canvas.getContext('2d');

      // Pestañas selectoras
      container.querySelectorAll('.cap-tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const capId = btn.getAttribute('data-cap');
          safePlayEffect('click');
          this.switchCapsule(capId);
          container.querySelectorAll('.cap-tab-btn').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
        });
      });

      // Controles
      const playBtn = container.querySelector('#cap-play-btn');
      const stopBtn = container.querySelector('#cap-stop-btn');
      const restartBtn = container.querySelector('#cap-restart-btn');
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

      if (ttsToggle) {
        ttsToggle.addEventListener('change', (e) => {
          this.narrationEnabled = e.target.checked;
          if (!this.narrationEnabled) safeStopSpeak();
        });
      }

      if (timelineBar) {
        timelineBar.addEventListener('click', (e) => {
          const rect = timelineBar.getBoundingClientRect();
          const clickPos = (e.clientX - rect.left) / rect.width;
          const cap = CAPSULES_DATA[this.currentCapsuleId];
          if (cap) {
            this.seek(clickPos * cap.totalDuration);
          }
        });
      }

      // Dibujar frame inicial (tiempo 0)
      this.seek(0);
    }

    switchCapsule(capsuleId) {
      if (!CAPSULES_DATA[capsuleId]) return;
      this.stop();
      this.currentCapsuleId = capsuleId;
      this.currentSceneIndex = -1;
      this.seek(0);

      const cap = CAPSULES_DATA[capsuleId];
      const totalTimeEl = document.getElementById('cap-total-time');
      if (totalTimeEl) totalTimeEl.textContent = this.formatTime(cap.totalDuration);
    }

    playCapsule(capsuleId) {
      if (capsuleId && CAPSULES_DATA[capsuleId]) {
        this.switchCapsule(capsuleId);
        // Actualizar pestañas activas
        const tabs = document.querySelectorAll('.cap-tab-btn');
        tabs.forEach(t => {
          t.classList.toggle('active', t.getAttribute('data-cap') === capsuleId);
        });
      }
      this.play();
      const playBtn = document.getElementById('cap-play-btn');
      if (playBtn) playBtn.innerHTML = '⏸️ Pausar';
    }

    play() {
      if (this.isPlaying) return;
      this.isPlaying = true;
      this.lastTimestamp = performance.now();
      this.loop(this.lastTimestamp);
    }

    pause() {
      this.isPlaying = false;
      if (this.animationFrameId) {
        cancelAnimationFrame(this.animationFrameId);
        this.animationFrameId = null;
      }
      safeStopSpeak();
    }

    stop() {
      this.pause();
      this.currentTime = 0;
      this.currentSceneIndex = -1;
      safeStopSpeak();
      this.drawFrame();
      this.updateUI();
    }

    seek(seconds) {
      const cap = CAPSULES_DATA[this.currentCapsuleId];
      if (!cap) return;
      this.currentTime = Math.max(0, Math.min(seconds, cap.totalDuration));
      this.currentSceneIndex = -1;
      safeStopSpeak();
      this.drawFrame();
      this.updateUI();
    }

    loop(timestamp) {
      if (!this.isPlaying) return;

      const dt = (timestamp - this.lastTimestamp) / 1000;
      this.lastTimestamp = timestamp;

      const cap = CAPSULES_DATA[this.currentCapsuleId];
      this.currentTime += dt;

      if (this.currentTime >= cap.totalDuration) {
        this.currentTime = cap.totalDuration;
        this.drawFrame();
        this.updateUI();
        this.pause();
        const playBtn = document.getElementById('cap-play-btn');
        if (playBtn) playBtn.innerHTML = '🔄 Reproducir de Nuevo';
        return;
      }

      this.drawFrame();
      this.updateUI();

      this.animationFrameId = requestAnimationFrame((ts) => this.loop(ts));
    }

    drawFrame() {
      if (!this.canvas || !this.ctx) return;
      const cap = CAPSULES_DATA[this.currentCapsuleId];
      if (!cap) return;

      const w = this.canvas.width;
      const h = this.canvas.height;
      const t = this.currentTime;

      // Localizar la escena correspondiente al segundo actual
      let scene = cap.scenes.find(s => t >= s.start && t < s.end);
      if (!scene) scene = cap.scenes[cap.scenes.length - 1];

      const sceneIndex = cap.scenes.indexOf(scene);
      const sceneProgress = Math.max(0, Math.min(1, (t - scene.start) / (scene.end - scene.start)));

      // Detectar cambio de escena para disparar narración por voz TTS
      if (sceneIndex !== this.currentSceneIndex) {
        this.currentSceneIndex = sceneIndex;
        this.onSceneChanged(scene);
      }

      // Dibujar la escena animada sobre el Canvas
      this.ctx.clearRect(0, 0, w, h);
      scene.draw(this.ctx, sceneProgress, t, w, h);
    }

    onSceneChanged(scene) {
      // Subtítulo
      const subTextEl = document.getElementById('cap-subtitles-text');
      if (subTextEl) subTextEl.textContent = scene.text;

      // Badge de escena
      const badgeEl = document.getElementById('capsule-scene-badge');
      if (badgeEl) badgeEl.textContent = scene.badge;

      // Narración TTS si está habilitada
      if (this.narrationEnabled && this.isPlaying) {
        safeSpeak(scene.text);
      }
    }

    updateUI() {
      const cap = CAPSULES_DATA[this.currentCapsuleId];
      if (!cap) return;

      const progress = (this.currentTime / cap.totalDuration) * 100;
      const fillEl = document.getElementById('cap-timeline-fill');
      if (fillEl) fillEl.style.width = `${progress}%`;

      const currTimeEl = document.getElementById('cap-current-time');
      if (currTimeEl) currTimeEl.textContent = this.formatTime(this.currentTime);

      const totalTimeEl = document.getElementById('cap-total-time');
      if (totalTimeEl) totalTimeEl.textContent = this.formatTime(cap.totalDuration);
    }

    formatTime(seconds) {
      const s = Math.floor(seconds);
      const m = Math.floor(s / 60);
      const remS = s % 60;
      return `${String(m).padStart(2, '0')}:${String(remS).padStart(2, '0')}`;
    }
  }

  // Instanciar en el espacio de nombres global
  window.TIQuest.capsules = new VideoCapsules();

})();
