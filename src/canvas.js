/**
 * @fileoverview canvas.js — Interactive Force Visualization Module
 * @module canvas
 * @description Renders an animated, color-coded visualization of the Coulomb
 * force interaction between two point charges on an HTML5 Canvas.
 *
 * @author CalcFuerza Eléctrica
 * @version 2.0.0
 */

'use strict';

import { getChargeSign } from './physics.js';

// ─── Color Palette ────────────────────────────────────────────────────────────
const COLORS = {
  bgGradientStart: '#0d1b2a',
  bgGradientEnd:   '#1b2d45',
  positive:        '#4fc3f7',  // light blue — positive charge
  negative:        '#ef5350',  // red — negative charge
  neutral:         '#90a4ae',  // grey — zero charge
  forceArrow:      '#ffd740',  // amber — force vector
  textPrimary:     '#e0e8f0',
  textMuted:       '#7a9bb5',
  gridLine:        'rgba(255, 255, 255, 0.04)',
  fieldLine:       'rgba(79, 195, 247, 0.15)',
};

// ─── Animation State ──────────────────────────────────────────────────────────
let animationId = null;
let animProgress = 0;

/**
 * Cancels any running canvas animation frame.
 */
function cancelAnimation() {
  if (animationId !== null) {
    cancelAnimationFrame(animationId);
    animationId = null;
  }
}

// ─── Drawing Helpers ──────────────────────────────────────────────────────────

/**
 * Draws a subtle grid background.
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} w - canvas width
 * @param {number} h - canvas height
 */
function drawBackground(ctx, w, h) {
  // Gradient background
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, COLORS.bgGradientStart);
  grad.addColorStop(1, COLORS.bgGradientEnd);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Grid
  ctx.strokeStyle = COLORS.gridLine;
  ctx.lineWidth = 1;
  const spacing = 24;
  for (let x = 0; x < w; x += spacing) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
  }
  for (let y = 0; y < h; y += spacing) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
  }
}

/**
 * Determines the display color for a charge based on its sign.
 * @param {number} charge
 * @returns {string} CSS color
 */
function chargeColor(charge) {
  if (charge > 0) return COLORS.positive;
  if (charge < 0) return COLORS.negative;
  return COLORS.neutral;
}

/**
 * Draws a charge circle with a glow effect, sign label, and charge value.
 * @param {CanvasRenderingContext2D} ctx
 * @param {{x: number, y: number}} pos - Center position
 * @param {number} charge - Charge value in Coulombs (for display)
 * @param {string} label - e.g. "q₁"
 */
function drawCharge(ctx, pos, charge, label) {
  const color = chargeColor(charge);
  const radius = 18;

  // Glow
  const glow = ctx.createRadialGradient(pos.x, pos.y, 0, pos.x, pos.y, radius * 2.5);
  glow.addColorStop(0, color + '60');
  glow.addColorStop(1, 'transparent');
  ctx.beginPath();
  ctx.arc(pos.x, pos.y, radius * 2.5, 0, Math.PI * 2);
  ctx.fillStyle = glow;
  ctx.fill();

  // Circle body
  ctx.beginPath();
  ctx.arc(pos.x, pos.y, radius, 0, Math.PI * 2);
  ctx.fillStyle = color + 'cc';
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Sign in center
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 14px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(getChargeSign(charge), pos.x, pos.y);

  // Label above
  ctx.fillStyle = COLORS.textPrimary;
  ctx.font = '12px Inter, monospace';
  ctx.fillText(label, pos.x, pos.y - radius - 12);

  // Value below
  ctx.fillStyle = COLORS.textMuted;
  ctx.font = '10px Inter, sans-serif';
  const display = formatChargeDisplay(charge);
  ctx.fillText(display, pos.x, pos.y + radius + 14);
}

/**
 * Formats a charge value for compact canvas display.
 * @param {number} c - Charge in Coulombs
 * @returns {string}
 */
function formatChargeDisplay(c) {
  const abs = Math.abs(c);
  if (abs === 0) return '0 C';
  if (abs >= 1 || abs === 0) return `${c.toPrecision(3)} C`;
  if (abs >= 1e-3) return `${(c * 1e3).toPrecision(3)} mC`;
  if (abs >= 1e-6) return `${(c * 1e6).toPrecision(3)} μC`;
  if (abs >= 1e-9) return `${(c * 1e9).toPrecision(3)} nC`;
  return `${c.toExponential(2)} C`;
}

/**
 * Draws an animated arrow representing the force vector.
 * @param {CanvasRenderingContext2D} ctx
 * @param {{x:number,y:number}} from - Arrow tail
 * @param {{x:number,y:number}} to   - Arrow head
 * @param {number} progress - Animation progress [0, 1]
 */
function drawForceArrow(ctx, from, to, progress) {
  const current = {
    x: from.x + (to.x - from.x) * progress,
    y: from.y + (to.y - from.y) * progress,
  };

  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  ctx.lineTo(current.x, current.y);
  ctx.strokeStyle = COLORS.forceArrow;
  ctx.lineWidth = 2.5;
  ctx.setLineDash([]);
  ctx.stroke();

  if (progress > 0.95) {
    const angle = Math.atan2(to.y - from.y, to.x - from.x);
    const headLen = 14;
    ctx.beginPath();
    ctx.moveTo(to.x, to.y);
    ctx.lineTo(
      to.x - headLen * Math.cos(angle - Math.PI / 6),
      to.y - headLen * Math.sin(angle - Math.PI / 6),
    );
    ctx.moveTo(to.x, to.y);
    ctx.lineTo(
      to.x - headLen * Math.cos(angle + Math.PI / 6),
      to.y - headLen * Math.sin(angle + Math.PI / 6),
    );
    ctx.strokeStyle = COLORS.forceArrow;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // "F" label
    const midX = (from.x + to.x) / 2;
    const midY = (from.y + to.y) / 2;
    ctx.fillStyle = COLORS.forceArrow;
    ctx.font = 'bold 11px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('F', midX, midY - 10);
  }
}

/**
 * Draws the dashed distance line between charges with its label.
 */
function drawDistanceLine(ctx, pos1, pos2, r) {
  const midX = (pos1.x + pos2.x) / 2;
  const midY = (pos1.y + pos2.y) / 2;

  ctx.beginPath();
  ctx.moveTo(pos1.x, pos1.y + 28);
  ctx.lineTo(pos2.x, pos2.y + 28);
  ctx.strokeStyle = COLORS.textMuted;
  ctx.lineWidth = 1;
  ctx.setLineDash([4, 4]);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = COLORS.textMuted;
  ctx.font = '10px Inter, monospace';
  ctx.textAlign = 'center';
  ctx.fillText(`r = ${formatDistance(r)}`, midX, midY + 44);
}

/**
 * Formats distance for display.
 * @param {number} r - Distance in meters
 * @returns {string}
 */
function formatDistance(r) {
  if (r >= 1000) return `${(r / 1000).toPrecision(3)} km`;
  if (r >= 1)    return `${r.toPrecision(3)} m`;
  if (r >= 0.01) return `${(r * 100).toPrecision(3)} cm`;
  return `${(r * 1000).toPrecision(3)} mm`;
}

// ─── Public API ───────────────────────────────────────────────────────────────

/**
 * Renders the full interactive canvas visualization with animation.
 *
 * @param {HTMLCanvasElement} canvas - Target canvas element
 * @param {object} params
 * @param {number} params.q1        - First charge (Coulombs)
 * @param {number} params.q2        - Second charge (Coulombs)
 * @param {number} params.r         - Distance (meters)
 * @param {'q1'|'q2'} params.target - Which charge receives the force
 * @param {'Atractiva'|'Repulsiva'} params.forceType
 */
export function renderVisualization(canvas, { q1, q2, r, target, forceType }) {
  cancelAnimation();
  animProgress = 0;

  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;

  // Fixed positions: charges centered vertically, spread horizontally
  const margin = W * 0.18;
  const q1Pos = { x: margin, y: H / 2 };
  const q2Pos = { x: W - margin, y: H / 2 };

  // Determine force vector direction
  let forceFrom, forceTo;
  if (target === 'q1') {
    // Force acting ON q1
    if (forceType === 'Atractiva') {
      forceFrom = { x: q1Pos.x - 50, y: q1Pos.y };
      forceTo   = q1Pos;
    } else {
      forceFrom = q1Pos;
      forceTo   = { x: q1Pos.x - 55, y: q1Pos.y };
    }
  } else {
    // Force acting ON q2
    if (forceType === 'Atractiva') {
      forceFrom = { x: q2Pos.x + 50, y: q2Pos.y };
      forceTo   = q2Pos;
    } else {
      forceFrom = q2Pos;
      forceTo   = { x: q2Pos.x + 55, y: q2Pos.y };
    }
  }

  function frame() {
    ctx.clearRect(0, 0, W, H);
    drawBackground(ctx, W, H);
    drawDistanceLine(ctx, q1Pos, q2Pos, r);
    drawCharge(ctx, q1Pos, q1, 'q₁');
    drawCharge(ctx, q2Pos, q2, 'q₂');
    drawForceArrow(ctx, forceFrom, forceTo, animProgress);

    if (animProgress < 1) {
      animProgress = Math.min(1, animProgress + 0.03);
      animationId = requestAnimationFrame(frame);
    }
  }

  frame();
}

/**
 * Clears the canvas and draws a placeholder state.
 * @param {HTMLCanvasElement} canvas
 */
export function renderPlaceholder(canvas) {
  cancelAnimation();
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;

  drawBackground(ctx, W, H);

  ctx.fillStyle = COLORS.textMuted;
  ctx.font = '14px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Ingresa valores y presiona Calcular', W / 2, H / 2 - 10);
  ctx.font = '11px Inter, sans-serif';
  ctx.fillText('para ver la visualización de la fuerza', W / 2, H / 2 + 14);
}
