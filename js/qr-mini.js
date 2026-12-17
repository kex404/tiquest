// qr-mini.js — Generador puro en JavaScript de Códigos QR (ISO 18004, Modo Byte, EC-L, V1–V10)
// Funciona 100% offline/local para tarjetas compartibles y PDF sin peticiones externas.

(function () {
  'use strict';

  window.TIQuest = window.TIQuest || {};

  // Tablas oficiales ISO 18004 para Error Correction Level L (format indicator = 0b01)
  const VERSIONS_L = [
    null,
    { size: 21, totalData: 19, blocks: [[1, 19, 7]], align: [], remBits: 0 },
    { size: 25, totalData: 34, blocks: [[1, 34, 10]], align: [6, 18], remBits: 7 },
    { size: 29, totalData: 55, blocks: [[1, 55, 15]], align: [6, 22], remBits: 7 },
    { size: 33, totalData: 80, blocks: [[1, 80, 20]], align: [6, 26], remBits: 7 },
    { size: 37, totalData: 108, blocks: [[1, 108, 26]], align: [6, 30], remBits: 7 },
    { size: 41, totalData: 136, blocks: [[2, 68, 18]], align: [6, 34], remBits: 7 },
    { size: 45, totalData: 156, blocks: [[2, 78, 20]], align: [6, 22, 38], remBits: 0 },
    { size: 49, totalData: 194, blocks: [[2, 97, 24]], align: [6, 24, 42], remBits: 0 },
    { size: 53, totalData: 232, blocks: [[2, 116, 30]], align: [6, 26, 46], remBits: 0 },
    { size: 57, totalData: 274, blocks: [[2, 68, 18], [2, 69, 18]], align: [6, 28, 50], remBits: 0 }
  ];

  // Tablas GF(256) con polinomio primitivo 0x11D (285)
  const GF_EXP = new Uint8Array(512);
  const GF_LOG = new Uint8Array(256);
  (function initGF() {
    let x = 1;
    for (let i = 0; i < 255; i++) {
      GF_EXP[i] = x;
      GF_LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (let i = 255; i < 512; i++) {
      GF_EXP[i] = GF_EXP[i - 255];
    }
  })();

  function gfMul(a, b) {
    if (a === 0 || b === 0) return 0;
    return GF_EXP[GF_LOG[a] + GF_LOG[b]];
  }

  function rsGeneratorPoly(deg) {
    let poly = [1];
    for (let i = 0; i < deg; i++) {
      const next = new Array(poly.length + 1).fill(0);
      const factor = GF_EXP[i];
      for (let j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], factor);
      }
      poly = next;
    }
    return poly;
  }

  function rsRemainder(data, ecLen) {
    const gen = rsGeneratorPoly(ecLen);
    const res = new Uint8Array(data.length + ecLen);
    res.set(data, 0);
    for (let i = 0; i < data.length; i++) {
      const coef = res[i];
      if (coef !== 0) {
        for (let j = 0; j < gen.length; j++) {
          res[i + j] ^= gfMul(gen[j], coef);
        }
      }
    }
    return res.slice(data.length);
  }

  function encodeUTF8(str) {
    if (typeof TextEncoder !== 'undefined') {
      return Array.from(new TextEncoder().encode(str));
    }
    const utf8 = unescape(encodeURIComponent(str));
    const arr = [];
    for (let i = 0; i < utf8.length; i++) arr.push(utf8.charCodeAt(i));
    return arr;
  }

  function selectVersion(byteLen) {
    for (let v = 1; v < VERSIONS_L.length; v++) {
      const spec = VERSIONS_L[v];
      const countBits = v <= 9 ? 8 : 16;
      const bitCap = spec.totalData * 8;
      const needed = 4 + countBits + byteLen * 8;
      if (needed <= bitCap) return v;
    }
    return VERSIONS_L.length - 1;
  }

  function buildCodewords(bytes, version) {
    const spec = VERSIONS_L[version];
    const bits = [];
    const pushBits = (val, len) => {
      for (let i = len - 1; i >= 0; i--) {
        bits.push((val >>> i) & 1);
      }
    };

    const countBits = version <= 9 ? 8 : 16;
    const maxBytes = Math.floor((spec.totalData * 8 - 4 - countBits) / 8);
    const payload = bytes.slice(0, Math.max(1, maxBytes));

    pushBits(0b0100, 4); // Modo Byte
    pushBits(payload.length, countBits);
    for (const b of payload) pushBits(b, 8);

    const maxBits = spec.totalData * 8;
    const termLen = Math.min(4, maxBits - bits.length);
    for (let i = 0; i < termLen; i++) bits.push(0);
    while (bits.length % 8 !== 0) bits.push(0);

    const dataCodewords = [];
    for (let i = 0; i < bits.length; i += 8) {
      let byteVal = 0;
      for (let j = 0; j < 8; j++) byteVal = (byteVal << 1) | bits[i + j];
      dataCodewords.push(byteVal);
    }

    let padToggle = 0;
    while (dataCodewords.length < spec.totalData) {
      dataCodewords.push(padToggle === 0 ? 0xec : 0x11);
      padToggle ^= 1;
    }

    // Dividir en bloques y calcular ECC Reed-Solomon
    const dataBlocks = [];
    const ecBlocks = [];
    let offset = 0;
    for (const [count, dataLen, ecLen] of spec.blocks) {
      for (let c = 0; c < count; c++) {
        const blk = dataCodewords.slice(offset, offset + dataLen);
        offset += dataLen;
        dataBlocks.push(blk);
        ecBlocks.push(Array.from(rsRemainder(blk, ecLen)));
      }
    }

    // Intercalar codewords de datos y ECC
    const interleaved = [];
    const maxDataLen = Math.max(...dataBlocks.map((b) => b.length));
    for (let i = 0; i < maxDataLen; i++) {
      for (const blk of dataBlocks) {
        if (i < blk.length) interleaved.push(blk[i]);
      }
    }
    const maxEcLen = Math.max(...ecBlocks.map((b) => b.length));
    for (let i = 0; i < maxEcLen; i++) {
      for (const blk of ecBlocks) {
        if (i < blk.length) interleaved.push(blk[i]);
      }
    }

    const finalBits = [];
    for (const cw of interleaved) {
      for (let i = 7; i >= 0; i--) finalBits.push((cw >>> i) & 1);
    }
    for (let i = 0; i < spec.remBits; i++) finalBits.push(0);
    return finalBits;
  }

  function createEmptyGrid(size) {
    return Array.from({ length: size }, () => new Int8Array(size));
  }

  function placeFinder(grid, reserved, row, col) {
    const size = grid.length;
    for (let r = -1; r <= 7; r++) {
      for (let c = -1; c <= 7; c++) {
        const rr = row + r;
        const cc = col + c;
        if (rr < 0 || rr >= size || cc < 0 || cc >= size) continue;
        const inBox = r >= 0 && r <= 6 && c >= 0 && c <= 6;
        const isDark = inBox && (
          r === 0 || r === 6 || c === 0 || c === 6 ||
          (r >= 2 && r <= 4 && c >= 2 && c <= 4)
        );
        grid[rr][cc] = isDark ? 1 : 0;
        reserved[rr][cc] = 1;
      }
    }
  }

  function placeAlignment(grid, reserved, centerRow, centerCol) {
    for (let r = -2; r <= 2; r++) {
      for (let c = -2; c <= 2; c++) {
        const rr = centerRow + r;
        const cc = centerCol + c;
        const isDark = Math.max(Math.abs(r), Math.abs(c)) === 2 || (r === 0 && c === 0);
        grid[rr][cc] = isDark ? 1 : 0;
        reserved[rr][cc] = 1;
      }
    }
  }

  function computeFormatBits(ecBits, maskId) {
    const data = (ecBits << 3) | maskId;
    let rem = data << 10;
    const gen = 0b10100110111;
    for (let i = 14; i >= 10; i--) {
      if ((rem >>> i) & 1) rem ^= gen << (i - 10);
    }
    return ((data << 10) | rem) ^ 0b101010000010010;
  }

  function computeVersionBits(version) {
    let rem = version << 12;
    const gen = 0b1111100100101;
    for (let i = 17; i >= 12; i--) {
      if ((rem >>> i) & 1) rem ^= gen << (i - 12);
    }
    return (version << 12) | rem;
  }

  function writeFormatAndVersion(grid, reserved, version, maskId) {
    const size = grid.length;
    const fmt = computeFormatBits(0b01, maskId); // EC Level L = 01
    for (let i = 0; i < 15; i++) {
      const bit = (fmt >>> i) & 1;
      // Alrededor de esquina superior izquierda
      if (i < 6) {
        grid[i][8] = bit;
        reserved[i][8] = 1;
      } else if (i < 8) {
        grid[i + 1][8] = bit;
        reserved[i + 1][8] = 1;
      } else {
        grid[8][14 - i] = bit;
        reserved[8][14 - i] = 1;
      }
      // Esquinas inferior izquierda y superior derecha
      if (i < 8) {
        grid[8][size - 1 - i] = bit;
        reserved[8][size - 1 - i] = 1;
      } else {
        grid[size - 15 + i][8] = bit;
        reserved[size - 15 + i][8] = 1;
      }
    }

    if (version >= 7) {
      const verBits = computeVersionBits(version);
      for (let i = 0; i < 18; i++) {
        const bit = (verBits >>> i) & 1;
        const a = Math.floor(i / 3);
        const b = i % 3;
        grid[a][size - 11 + b] = bit;
        reserved[a][size - 11 + b] = 1;
        grid[size - 11 + b][a] = bit;
        reserved[size - 11 + b][a] = 1;
      }
    }
  }

  function applyMask(maskId, r, c) {
    switch (maskId) {
      case 0: return (r + c) % 2 === 0;
      case 1: return r % 2 === 0;
      case 2: return c % 3 === 0;
      case 3: return (r + c) % 3 === 0;
      case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
      case 5: return ((r * c) % 2) + ((r * c) % 3) === 0;
      case 6: return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
      case 7: return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
      default: return false;
    }
  }

  function scorePenalty(grid) {
    const n = grid.length;
    let penalty = 0;

    // Regla 1: 5+ módulos iguales consecutivos en fila o columna
    for (let r = 0; r < n; r++) {
      let run = 1;
      for (let c = 1; c < n; c++) {
        if (grid[r][c] === grid[r][c - 1]) run++;
        else {
          if (run >= 5) penalty += 3 + (run - 5);
          run = 1;
        }
      }
      if (run >= 5) penalty += 3 + (run - 5);
    }
    for (let c = 0; c < n; c++) {
      let run = 1;
      for (let r = 1; r < n; r++) {
        if (grid[r][c] === grid[r - 1][c]) run++;
        else {
          if (run >= 5) penalty += 3 + (run - 5);
          run = 1;
        }
      }
      if (run >= 5) penalty += 3 + (run - 5);
    }

    // Regla 2: Bloques 2x2 uniformes
    for (let r = 0; r < n - 1; r++) {
      for (let c = 0; c < n - 1; c++) {
        const v = grid[r][c];
        if (v === grid[r][c + 1] && v === grid[r + 1][c] && v === grid[r + 1][c + 1]) {
          penalty += 3;
        }
      }
    }

    // Regla 4: Balance claro/oscuro
    let dark = 0;
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) if (grid[r][c]) dark++;
    }
    const pct = (dark * 100) / (n * n);
    penalty += Math.floor(Math.abs(pct - 50) / 5) * 10;
    return penalty;
  }

  function generateQRMatrix(text) {
    const raw = String(text || 'https://tiquest.local');
    const bytes = encodeUTF8(raw);
    const version = selectVersion(bytes.length);
    const spec = VERSIONS_L[version];
    const size = spec.size;
    const dataBits = buildCodewords(bytes, version);

    let bestGrid = null;
    let bestScore = Infinity;

    for (let maskId = 0; maskId < 8; maskId++) {
      const grid = createEmptyGrid(size);
      const reserved = createEmptyGrid(size);

      placeFinder(grid, reserved, 0, 0);
      placeFinder(grid, reserved, 0, size - 7);
      placeFinder(grid, reserved, size - 7, 0);

      // Patrones de alineamiento
      for (const r of spec.align) {
        for (const c of spec.align) {
          if (reserved[r][c]) continue;
          placeAlignment(grid, reserved, r, c);
        }
      }

      // Patrones de temporización (Timing)
      for (let i = 8; i < size - 8; i++) {
        const val = i % 2 === 0 ? 1 : 0;
        if (!reserved[6][i]) {
          grid[6][i] = val;
          reserved[6][i] = 1;
        }
        if (!reserved[i][6]) {
          grid[i][6] = val;
          reserved[i][6] = 1;
        }
      }

      // Dark module fijo
      grid[4 * version + 9][8] = 1;
      reserved[4 * version + 9][8] = 1;

      // Reservar y escribir formato + versión
      writeFormatAndVersion(grid, reserved, version, maskId);

      // Colocar bits en zigzag vertical
      let bitIdx = 0;
      let up = true;
      for (let col = size - 1; col >= 1; col -= 2) {
        if (col === 6) col--;
        for (let step = 0; step < size; step++) {
          const row = up ? size - 1 - step : step;
          for (let d = 0; d < 2; d++) {
            const cc = col - d;
            if (reserved[row][cc]) continue;
            const rawBit = bitIdx < dataBits.length ? dataBits[bitIdx] : 0;
            bitIdx++;
            grid[row][cc] = rawBit ^ (applyMask(maskId, row, cc) ? 1 : 0);
          }
        }
        up = !up;
      }

      const score = scorePenalty(grid);
      if (score < bestScore) {
        bestScore = score;
        bestGrid = grid;
      }
    }

    return bestGrid;
  }

  function drawQRToCanvas(ctx, text, x, y, pixelSize, fgColor = '#142B2E', bgColor = '#FFFFFF') {
    const matrix = generateQRMatrix(text);
    const n = matrix.length;
    const quiet = 2;
    const totalModules = n + quiet * 2;
    const cell = pixelSize / totalModules;

    ctx.save();
    ctx.fillStyle = bgColor;
    ctx.fillRect(x, y, pixelSize, pixelSize);
    ctx.fillStyle = fgColor;

    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (matrix[r][c] === 1) {
          const rx = Math.floor(x + (c + quiet) * cell);
          const ry = Math.floor(y + (r + quiet) * cell);
          const rw = Math.ceil(x + (c + quiet + 1) * cell) - rx;
          const rh = Math.ceil(y + (r + quiet + 1) * cell) - ry;
          ctx.fillRect(rx, ry, rw, rh);
        }
      }
    }
    ctx.restore();
    return matrix;
  }

  function renderQRDataURL(text, pixelSize = 180) {
    if (typeof document === 'undefined') return '';
    const canvas = document.createElement('canvas');
    canvas.width = pixelSize;
    canvas.height = pixelSize;
    const ctx = canvas.getContext('2d');
    if (!ctx) return '';
    drawQRToCanvas(ctx, text, 0, 0, pixelSize);
    return canvas.toDataURL('image/png');
  }

  window.TIQuest.qr = {
    generateMatrix: generateQRMatrix,
    drawToCanvas: drawQRToCanvas,
    toDataURL: renderQRDataURL
  };
})();
