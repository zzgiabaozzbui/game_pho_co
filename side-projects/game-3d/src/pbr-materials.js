import * as THREE from 'three';

/**
 * Procedural PBR Texture & Material Generator for "Phố ký ức — Hanoi Old Quarter"
 * Art Direction: Golden-Hour Nostalgic Hanoi ("Hoàng Hôn Phố Cổ")
 * Produces CanvasTextures (Albedo, Bump/Normal, Roughness, Alpha) so every surface has
 * authentic materiality, weathering, and micro-detail with zero external network assets.
 */
export function createPBRCatalog(own) {
  // In headless Node unit tests without DOM canvas, return null textures gracefully
  const canCanvas = typeof document !== 'undefined' && typeof document.createElement === 'function';

  function makeCanvas(w, h, drawFn, repeat = true) {
    if (!canCanvas) return null;
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    if (ctx) drawFn(ctx, w, h);
    const tex = own(new THREE.CanvasTexture(c));
    if (repeat) {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
    }
    return tex;
  }

  // Deterministic pseudo-random for reproducible textures
  let seed = 19450902;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  // 1. Weathered Colonial Stucco & Moldings (Walls) + Terracotta Yin-Yang Tile Roofs
  const facadeColor = makeCanvas(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#f0eadc';
    ctx.fillRect(0, 0, w, h);
    // Warm limewash mottling and plaster grain
    for (let i = 0; i < 4800; i++) {
      const x = Math.floor(rand() * w);
      const y = Math.floor(rand() * h);
      const v = 220 + Math.floor(rand() * 32);
      ctx.fillStyle = `rgb(${v},${v - 4},${v - 11})`;
      ctx.fillRect(x, y, 2 + (i % 2), 2);
    }
    // Subtle vertical rainwater patina streaks
    for (let x = 6; x < w; x += 24) {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, 'rgba(95, 78, 55, 0.10)');
      grad.addColorStop(0.5, 'rgba(95, 78, 55, 0.0)');
      grad.addColorStop(1, 'rgba(72, 60, 44, 0.14)');
      ctx.fillStyle = grad;
      ctx.fillRect(x, 0, 7, h);
    }
    // Horizontal French-colonial floor cornice molding bands
    for (let y = 0; y < h; y += 64) {
      ctx.fillStyle = 'rgba(88, 66, 44, 0.14)';
      ctx.fillRect(0, y, w, 4);
      ctx.fillStyle = 'rgba(255, 251, 240, 0.24)';
      ctx.fillRect(0, y + 4, w, 3);
    }
  });
  if (facadeColor) {
    facadeColor.colorSpace = THREE.SRGBColorSpace;
    facadeColor.repeat.set(0.16, 0.16);
  }

  const roofColor = makeCanvas(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#d4cdc2';
    ctx.fillRect(0, 0, w, h);
    // Overlapping terracotta roof tile courses (ngói vảy cá / ngói ống)
    const rowH = 24, colW = 16;
    for (let y = 0; y < h; y += rowH) {
      for (let x = 0; x < w; x += colW) {
        const shade = 205 + Math.floor((rand() - 0.5) * 34);
        ctx.fillStyle = `rgb(${shade},${shade - 6},${shade - 12})`;
        ctx.fillRect(x + 1, y + 1, colW - 2, rowH - 3);
      }
      ctx.fillStyle = 'rgba(42, 20, 12, 0.36)';
      ctx.fillRect(0, y + rowH - 3, w, 3);
      ctx.fillStyle = 'rgba(255, 244, 232, 0.22)';
      ctx.fillRect(0, y, w, 2);
    }
    // Subtle aged moss & kiln variation speckles
    for (let i = 0; i < 2200; i++) {
      const x = Math.floor(rand() * w);
      const y = Math.floor(rand() * h);
      ctx.fillStyle = i % 5 === 0 ? 'rgba(78, 92, 58, 0.18)' : 'rgba(65, 34, 22, 0.14)';
      ctx.fillRect(x, y, 2, 2);
    }
  });
  if (roofColor) {
    roofColor.colorSpace = THREE.SRGBColorSpace;
    roofColor.repeat.set(0.24, 0.24);
  }

  const roofBump = makeCanvas(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 24) {
      const grad = ctx.createLinearGradient(0, y, 0, y + 24);
      grad.addColorStop(0, '#a8a8a8');
      grad.addColorStop(0.85, '#727272');
      grad.addColorStop(1, '#444444');
      ctx.fillStyle = grad;
      ctx.fillRect(0, y, w, 24);
    }
    for (let x = 0; x < w; x += 16) {
      ctx.fillStyle = 'rgba(50, 50, 50, 0.45)';
      ctx.fillRect(x, 0, 2, h);
    }
  });
  if (roofBump) roofBump.repeat.set(0.24, 0.24);

  const facadeBump = makeCanvas(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, w, h);
    // Horizontal molding bands & weathered plaster grain
    for (let y = 0; y < h; y += 32) {
      ctx.fillStyle = '#9e9e9e';
      ctx.fillRect(0, y, w, 3);
      ctx.fillStyle = '#606060';
      ctx.fillRect(0, y + 3, w, 2);
    }
    // Roof tile ridges & subtle brick/plaster noise
    for (let i = 0; i < 5000; i++) {
      const x = Math.floor(rand() * w);
      const y = Math.floor(rand() * h);
      const v = 104 + Math.floor(rand() * 48);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(x, y, 2, 2);
    }
  });
  if (facadeBump) facadeBump.repeat.set(0.24, 0.24);

  // 2. Cobblestone & Asphalt Street Texture (Warm Slate-Granite with clear stone aggregate)
  const roadColor = makeCanvas(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#5e645d';
    ctx.fillRect(0, 0, w, h);
    // Stone aggregate and worn wheel tracks
    for (let i = 0; i < 6500; i++) {
      const x = Math.floor(rand() * w);
      const y = Math.floor(rand() * h);
      const shade = 78 + Math.floor(rand() * 34);
      ctx.fillStyle = `rgb(${shade + 4},${shade + 5},${shade})`;
      ctx.fillRect(x, y, 2 + (i % 2), 2);
    }
    // Subtle stone paver courses & granite curb seams
    ctx.strokeStyle = 'rgba(34, 38, 34, 0.36)';
    ctx.lineWidth = 2;
    for (let x = 16; x < w; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
  });
  if (roadColor) {
    roadColor.colorSpace = THREE.SRGBColorSpace;
    roadColor.repeat.set(0.2, 0.2);
  }

  const roadBump = makeCanvas(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 6000; i++) {
      const x = Math.floor(rand() * w);
      const y = Math.floor(rand() * h);
      const v = 90 + Math.floor(rand() * 75);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(x, y, 2, 2);
    }
  });
  if (roadBump) roadBump.repeat.set(0.25, 0.25);

  // 3. Old Quarter Terracotta & Sandstone Brick Sidewalk Texture
  const sidewalkColor = makeCanvas(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#a89b82';
    ctx.fillRect(0, 0, w, h);
    const tile = 32;
    for (let y = 0; y < h; y += tile) {
      for (let x = 0; x < w; x += tile) {
        const offset = ((y / tile) % 2) * (tile / 2);
        const tx = (x + offset) % w;
        const delta = Math.floor((rand() - 0.5) * 18);
        ctx.fillStyle = `rgb(${168 + delta},${154 + delta},${128 + delta})`;
        ctx.fillRect(tx + 1, y + 1, tile - 2, tile - 2);
        ctx.strokeStyle = 'rgba(72, 62, 48, 0.45)';
        ctx.strokeRect(tx + 0.5, y + 0.5, tile - 1, tile - 1);
      }
    }
  });
  if (sidewalkColor) {
    sidewalkColor.colorSpace = THREE.SRGBColorSpace;
    sidewalkColor.repeat.set(0.28, 0.28);
  }

  // 4. Hoan Kiem Emerald Water ("Lục Thủy") Albedo & Wave Ripple Bump
  const waterColor = makeCanvas(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#1e635a';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 4) {
      for (let x = 0; x < w; x += 4) {
        const wave = Math.sin((x / w) * Math.PI * 6 + (y / h) * Math.PI * 4) * 0.5
          + Math.cos((y / h) * Math.PI * 8 - (x / w) * Math.PI * 4) * 0.5;
        const r = Math.floor(26 + wave * 12);
        const g = Math.floor(96 + wave * 22);
        const b = Math.floor(86 + wave * 18);
        ctx.fillStyle = `rgb(${r},${g},${b})`;
        ctx.fillRect(x, y, 4, 4);
      }
    }
  });
  if (waterColor) {
    waterColor.colorSpace = THREE.SRGBColorSpace;
    waterColor.repeat.set(0.04, 0.04);
  }

  const waterBump = makeCanvas(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 4) {
      for (let x = 0; x < w; x += 4) {
        const wave = Math.sin((x / w) * Math.PI * 6 + Math.cos((y / h) * Math.PI * 4) * 2) * 0.5
          + Math.cos((y / h) * Math.PI * 8 + (x / w) * Math.PI * 2) * 0.5;
        const v = Math.floor(128 + wave * 64);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(x, y, 4, 4);
      }
    }
  });
  if (waterBump) waterBump.repeat.set(0.05, 0.05);

  // 5. Louvered French-Colonial Wooden Shutter Texture
  const shutterColor = makeCanvas(128, 128, (ctx, w, h) => {
    ctx.fillStyle = '#243f34';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#1b3028';
    ctx.fillRect(8, 8, w - 16, h - 16);
    ctx.strokeStyle = '#436353';
    ctx.lineWidth = 3;
    ctx.strokeRect(4, 4, w - 8, h - 8);
    ctx.fillStyle = '#2d4c3f';
    ctx.fillRect(w / 2 - 3, 6, 6, h - 12);
    for (let y = 14; y < h - 12; y += 7) {
      ctx.fillStyle = '#14241e';
      ctx.fillRect(10, y, w / 2 - 15, 3);
      ctx.fillRect(w / 2 + 5, y, w / 2 - 15, 3);
      ctx.fillStyle = '#38594a';
      ctx.fillRect(10, y + 3, w / 2 - 15, 2);
      ctx.fillRect(w / 2 + 5, y + 3, w / 2 - 15, 2);
    }
  }, false);
  if (shutterColor) shutterColor.colorSpace = THREE.SRGBColorSpace;

  // 6. Striped French-Colonial Shopfront Awning Texture
  const awningColor = makeCanvas(128, 128, (ctx, w, h) => {
    ctx.fillStyle = '#8e3222';
    ctx.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 32) {
      ctx.fillStyle = '#d8c5a0';
      ctx.fillRect(x, 0, 14, h);
    }
    // Subtle fabric weave shadow at front valance
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, 'rgba(0,0,0,0.22)');
    grad.addColorStop(0.7, 'rgba(0,0,0,0)');
    grad.addColorStop(1, 'rgba(0,0,0,0.3)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  });
  if (awningColor) awningColor.colorSpace = THREE.SRGBColorSpace;

  // 7. Silk Lantern Pattern Texture
  const lanternSilk = makeCanvas(128, 128, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#e8a838');
    grad.addColorStop(0.5, '#ffe28a');
    grad.addColorStop(1, '#d48224');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(110, 48, 14, 0.5)';
    ctx.lineWidth = 2;
    for (let x = 8; x < w; x += 16) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(158, 52, 18, 0.55)';
    ctx.lineWidth = 3;
    ctx.strokeRect(0, h * 0.38, w, h * 0.24);
  }, false);
  if (lanternSilk) lanternSilk.colorSpace = THREE.SRGBColorSpace;

  // 8. Soft Radial Firefly / Dust Mote Sprite Texture (eliminates harsh square points)
  const particleGlow = makeCanvas(64, 64, (ctx, w, h) => {
    const grad = ctx.createRadialGradient(w / 2, h / 2, 1, w / 2, h / 2, w / 2);
    grad.addColorStop(0, 'rgba(255, 246, 210, 1)');
    grad.addColorStop(0.35, 'rgba(255, 214, 122, 0.65)');
    grad.addColorStop(0.7, 'rgba(240, 168, 68, 0.18)');
    grad.addColorStop(1, 'rgba(240, 168, 68, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  }, false);
  if (particleGlow) particleGlow.colorSpace = THREE.SRGBColorSpace;

  return {
    facadeColor,
    facadeBump,
    roofColor,
    roofBump,
    roadColor,
    roadBump,
    sidewalkColor,
    waterColor,
    waterBump,
    shutterColor,
    awningColor,
    lanternSilk,
    particleGlow,
  };
}
