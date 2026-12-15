import * as THREE from 'three';
import { KnitStyle } from '../types';

export interface KnitTexturePair {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace('#', '');
  const num = parseInt(clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

function adjustRgb(rgb: { r: number; g: number; b: number }, delta: number): string {
  const r = Math.min(255, Math.max(0, Math.round(rgb.r + delta)));
  const g = Math.min(255, Math.max(0, Math.round(rgb.g + delta)));
  const b = Math.min(255, Math.max(0, Math.round(rgb.b + delta)));
  return `rgb(${r}, ${g}, ${b})`;
}

export function createKnitTextures(
  primaryColor: string,
  accentColor: string,
  style: KnitStyle,
  maxAnisotropy: number
): KnitTexturePair {
  const size = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  const baseRgb = hexToRgb(primaryColor);
  const accentRgb = hexToRgb(accentColor);

  // Base fill
  cCtx.fillStyle = primaryColor;
  cCtx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#5a5a5a';
  bCtx.fillRect(0, 0, size, size);

  const cols = 32;
  const rows = 40;
  const cellW = size / cols;
  const cellH = size / rows;

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      let useAccent = false;

      if (style === 'fair-isle') {
        const band = row % 16;
        if (band === 2 || band === 13) {
          useAccent = (col + row) % 2 === 0;
        } else if (band >= 5 && band <= 10) {
          const dx = Math.abs((col % 8) - 3.5);
          const dy = Math.abs(band - 7.5);
          useAccent = Math.abs(dx + dy - 3) < 0.9 || (dx < 0.8 && dy < 0.8);
        }
      } else if (style === 'stripe') {
        useAccent = row % 10 >= 7;
      } else if (style === 'cable') {
        if (col % 8 === 0 || col % 8 === 4) {
          useAccent = row % 2 === 0 && (row % 16 < 2);
        }
      }

      const stitchRgb = useAccent ? accentRgb : baseRgb;
      const x = col * cellW;
      const y = row * cellH;

      // Cable braid relief modulation
      const isCableRidge = style === 'cable' && (col % 8 === 2 || col % 8 === 3);
      const isRibRidge = style === 'ribbed' && col % 2 === 0;
      const ridgeBoost = isCableRidge ? 24 : isRibRidge ? 14 : 0;

      // Left loop of V-stitch
      cCtx.strokeStyle = adjustRgb(stitchRgb, 18 + ridgeBoost * 0.5);
      cCtx.lineWidth = cellW * 0.34;
      cCtx.lineCap = 'round';
      cCtx.beginPath();
      cCtx.moveTo(x + cellW * 0.18, y + cellH * 0.15);
      cCtx.lineTo(x + cellW * 0.45, y + cellH * 0.82);
      cCtx.stroke();

      // Right loop of V-stitch
      cCtx.strokeStyle = adjustRgb(stitchRgb, -10 + ridgeBoost * 0.5);
      cCtx.beginPath();
      cCtx.moveTo(x + cellW * 0.82, y + cellH * 0.15);
      cCtx.lineTo(x + cellW * 0.55, y + cellH * 0.82);
      cCtx.stroke();

      // Bump map V-stitch height
      const bValLight = Math.min(255, 195 + ridgeBoost);
      const bValMid = Math.min(255, 155 + ridgeBoost);
      bCtx.strokeStyle = `rgb(${bValLight},${bValLight},${bValLight})`;
      bCtx.lineWidth = cellW * 0.36;
      bCtx.lineCap = 'round';
      bCtx.beginPath();
      bCtx.moveTo(x + cellW * 0.18, y + cellH * 0.15);
      bCtx.lineTo(x + cellW * 0.45, y + cellH * 0.82);
      bCtx.stroke();

      bCtx.strokeStyle = `rgb(${bValMid},${bValMid},${bValMid})`;
      bCtx.beginPath();
      bCtx.moveTo(x + cellW * 0.82, y + cellH * 0.15);
      bCtx.lineTo(x + cellW * 0.55, y + cellH * 0.82);
      bCtx.stroke();
    }
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2, 2);
  map.anisotropy = maxAnisotropy;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2, 2);
  bumpMap.anisotropy = maxAnisotropy;

  return { map, bumpMap };
}

export function createSherpaTextures(
  cuffColor: string,
  maxAnisotropy: number
): KnitTexturePair {
  const size = 256;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  const rgb = hexToRgb(cuffColor);
  cCtx.fillStyle = cuffColor;
  cCtx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#707070';
  bCtx.fillRect(0, 0, size, size);

  // Deterministic pseudo-random stipples for plush wool curls
  let seed = 4219;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 1100; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 3 + rand() * 7;
    const delta = (rand() - 0.45) * 26;
    cCtx.fillStyle = adjustRgb(rgb, delta);
    cCtx.beginPath();
    cCtx.arc(x, y, r, 0, Math.PI * 2);
    cCtx.fill();

    const b = Math.round(120 + rand() * 125);
    bCtx.fillStyle = `rgb(${b},${b},${b})`;
    bCtx.beginPath();
    bCtx.arc(x, y, r * 0.9, 0, Math.PI * 2);
    bCtx.fill();
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3, 1.5);
  map.anisotropy = maxAnisotropy;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(3, 1.5);
  bumpMap.anisotropy = maxAnisotropy;

  return { map, bumpMap };
}

export function createWalnutWoodTextures(maxAnisotropy: number): KnitTexturePair {
  const w = 512;
  const h = 256;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = w;
  colorCanvas.height = h;
  const cCtx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const bCtx = bumpCanvas.getContext('2d')!;

  cCtx.fillStyle = '#3b2416';
  cCtx.fillRect(0, 0, w, h);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, w, h);

  for (let y = 0; y < h; y += 2) {
    const wave = Math.sin(y * 0.08) * 10 + Math.cos(y * 0.23) * 5;
    const tone = Math.sin(y * 0.17) * 14;
    cCtx.strokeStyle = `rgb(${Math.round(58 + tone)}, ${Math.round(36 + tone * 0.65)}, ${Math.round(22 + tone * 0.4)})`;
    cCtx.lineWidth = 2.2;
    cCtx.beginPath();
    cCtx.moveTo(0, y);
    cCtx.bezierCurveTo(w * 0.33, y + wave, w * 0.66, y - wave, w, y);
    cCtx.stroke();

    const bv = Math.round(128 + tone * 2.5);
    bCtx.strokeStyle = `rgb(${bv},${bv},${bv})`;
    bCtx.lineWidth = 2;
    bCtx.beginPath();
    bCtx.moveTo(0, y);
    bCtx.bezierCurveTo(w * 0.33, y + wave, w * 0.66, y - wave, w, y);
    bCtx.stroke();
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2, 1);
  map.anisotropy = maxAnisotropy;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2, 1);
  bumpMap.anisotropy = maxAnisotropy;

  return { map, bumpMap };
}

export function createNameTagTexture(
  monogram: string,
  name: string,
  accentColor: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const w = 512;
  const h = 640;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Crisp warm parchment tag background
  ctx.fillStyle = '#fbf6eb';
  ctx.fillRect(0, 0, w, h);

  // Outer brass border
  ctx.strokeStyle = '#b68d32';
  ctx.lineWidth = 12;
  ctx.strokeRect(24, 24, w - 48, h - 48);

  // Inner accent border + subtle stitched dash detail
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 4;
  ctx.strokeRect(42, 42, w - 84, h - 84);

  ctx.save();
  ctx.strokeStyle = 'rgba(130, 96, 38, 0.35)';
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 8]);
  ctx.strokeRect(56, 56, w - 112, h - 112);
  ctx.restore();

  // Brass eyelet ring mark near top
  ctx.fillStyle = '#b68d32';
  ctx.beginPath();
  ctx.arc(w / 2, 96, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fbf6eb';
  ctx.beginPath();
  ctx.arc(w / 2, 96, 8, 0, Math.PI * 2);
  ctx.fill();

  // High-contrast crisp stitched monogram
  const cleanMono = (monogram || 'S').trim().toUpperCase().slice(0, 2);
  const monoFontSize = cleanMono.length > 1 ? 168 : 210;
  ctx.fillStyle = '#122118';
  ctx.font = `700 ${monoFontSize}px Georgia, "Times New Roman", serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(cleanMono, w / 2, 272);

  // Subtle stitched divider between monogram & name
  ctx.strokeStyle = '#b68d32';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(116, 404);
  ctx.lineTo(w - 116, 404);
  ctx.stroke();

  // Crisp adaptive display name below divider
  const cleanName = (name || 'Stocking').trim().slice(0, 18);
  let nameFontSize = 62;
  ctx.fillStyle = '#7f1d1d';
  while (nameFontSize > 30) {
    ctx.font = `700 ${nameFontSize}px Georgia, "Times New Roman", serif`;
    if (ctx.measureText(cleanName).width <= w - 120) break;
    nameFontSize -= 4;
  }
  ctx.fillText(cleanName, w / 2, 492);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function createCandyCaneTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#faf7f2';
  ctx.fillRect(0, 0, 128, 128);

  ctx.fillStyle = '#b8252a';
  for (let i = -128; i < 256; i += 32) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 14, 0);
    ctx.lineTo(i + 142, 128);
    ctx.lineTo(i + 128, 128);
    ctx.closePath();
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 1);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(size / 2, size / 2, 4, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(12, 8, 6, 0.58)');
  grad.addColorStop(0.5, 'rgba(12, 8, 6, 0.24)');
  grad.addColorStop(1, 'rgba(12, 8, 6, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createGlowAuraTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    size * 0.04,
    size / 2,
    size / 2,
    size * 0.5
  );
  grad.addColorStop(0, 'rgba(255, 224, 140, 0.92)');
  grad.addColorStop(0.38, 'rgba(255, 190, 85, 0.48)');
  grad.addColorStop(0.72, 'rgba(232, 145, 45, 0.14)');
  grad.addColorStop(1, 'rgba(232, 145, 45, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

