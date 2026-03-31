/**
 * @fileoverview ui.js — UI Controller & DOM Manager
 * @module ui
 * @description Handles all DOM interactions: reading inputs, displaying results,
 * managing history, loading presets, and inline error handling.
 *
 * @author CalcFuerza Eléctrica
 * @version 2.0.0
 */

'use strict';

import {
  calculateCoulombForce,
  validateInputs,
  convertCharge,
  getForceType,
  formatForce,
  getChargeSign,
} from './physics.js';

import { renderVisualization, renderPlaceholder } from './canvas.js';

// ─── Preset Examples ──────────────────────────────────────────────────────────

/**
 * @typedef {Object} Preset
 * @property {string} name    - Display name
 * @property {number} q1      - First charge in Coulombs
 * @property {number} q2      - Second charge in Coulombs
 * @property {number} r       - Distance in meters
 * @property {string} q1Unit  - Display unit for q1
 * @property {string} q2Unit  - Display unit for q2
 * @property {string} description - Brief context
 */

/** @type {Preset[]} */
export const PRESETS = [
  {
    name: 'Electrón–Protón',
    q1: -1.6e-19, q2: 1.6e-19, r: 5.29e-11,
    q1Unit: 'C', q2Unit: 'C',
    description: 'Cargas en un átomo de hidrógeno (radio de Bohr)',
  },
  {
    name: 'Cargas iguales 1μC',
    q1: 1e-6, q2: 1e-6, r: 0.1,
    q1Unit: 'μC', q2Unit: 'μC',
    description: 'Dos cargas positivas iguales a 10 cm de distancia',
  },
  {
    name: 'Atracción coulombiana',
    q1: 2e-6, q2: -3e-6, r: 0.5,
    q1Unit: 'μC', q2Unit: 'μC',
    description: 'Par de cargas opuestas separadas 50 cm',
  },
  {
    name: 'Escala macroscópica',
    q1: 1e-3, q2: 1e-3, r: 1,
    q1Unit: 'mC', q2Unit: 'mC',
    description: 'Dos cargas de 1 mC separadas 1 metro',
  },
];

// ─── History ──────────────────────────────────────────────────────────────────
const HISTORY_KEY = 'calcfuerza_history';
const MAX_HISTORY = 5;

/**
 * Reads calculation history from localStorage.
 * @returns {Array<object>}
 */
function loadHistory() {
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
  } catch {
    return [];
  }
}

/**
 * Saves a result entry to localStorage history.
 * @param {object} entry
 */
function saveToHistory(entry) {
  const history = loadHistory();
  history.unshift(entry);
  if (history.length > MAX_HISTORY) history.pop();
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
}

// ─── DOM Helpers ──────────────────────────────────────────────────────────────

/**
 * Shows an inline error message in the result panel.
 * @param {string} message
 */
function showError(message) {
  const el = document.getElementById('resultado');
  el.innerHTML = `
    <div class="result-error" role="alert" aria-live="assertive">
      <span class="error-icon">⚠</span>
      <p>${message}</p>
    </div>
  `;
  el.classList.remove('result-visible');
  void el.offsetWidth; // force reflow for re-animation
  el.classList.add('result-visible');
}

/**
 * Renders calculation results in the result panel.
 * @param {object} data
 */
function showResult(data) {
  const { fuerza, forceType, q1, q2, r, target } = data;
  const actingLabel  = target === 'q1' ? 'q₁' : 'q₂';
  const affectedLabel = target === 'q1' ? 'q₂' : 'q₁';
  const typeClass = forceType === 'Atractiva' ? 'attractive' : 'repulsive';
  const typeEmoji = forceType === 'Atractiva' ? '🔴🔵' : '🔵🔵';

  const el = document.getElementById('resultado');
  el.innerHTML = `
    <div class="result-card">
      <div class="result-header">
        <span class="result-emoji">${typeEmoji}</span>
        <span class="result-type ${typeClass}">${forceType}</span>
      </div>
      <div class="result-main">
        <span class="result-label">Magnitud de la Fuerza</span>
        <span class="result-value" id="result-force-val">${formatForce(fuerza)}</span>
      </div>
      <div class="result-detail">
        ${actingLabel} ejerce fuerza sobre ${affectedLabel} —
        ${forceType === 'Atractiva' ? 'signos opuestos se atraen' : 'mismo signo se repelen'}
      </div>
      <button class="copy-btn" onclick="copyResult()" title="Copiar resultado">
        📋 Copiar
      </button>
    </div>
  `;
  el.classList.remove('result-visible');
  void el.offsetWidth;
  el.classList.add('result-visible');
}

/**
 * Re-renders the history panel from localStorage.
 */
export function renderHistory() {
  const container = document.getElementById('historial');
  if (!container) return;
  const history = loadHistory();

  if (history.length === 0) {
    container.innerHTML = '<p class="history-empty">Sin cálculos aún</p>';
    return;
  }

  container.innerHTML = history.map((h, i) => `
    <div class="history-item" data-index="${i}">
      <span class="history-index">${i + 1}</span>
      <span class="history-charges">q₁=${h.q1s}, q₂=${h.q2s}</span>
      <span class="history-force">${h.forceStr}</span>
      <span class="history-type ${h.forceType === 'Atractiva' ? 'attractive' : 'repulsive'}">${h.forceType}</span>
    </div>
  `).join('');
}

// ─── Preset Loader ────────────────────────────────────────────────────────────

/**
 * Loads a preset into the input fields and runs the calculation.
 * @param {number} index - Index into PRESETS array
 */
export function loadPreset(index) {
  const preset = PRESETS[index];
  if (!preset) return;

  document.getElementById('q1').value = preset.q1;
  document.getElementById('q2').value = preset.q2;
  document.getElementById('r').value  = preset.r;
  document.getElementById('q1-unit').value = 'C';
  document.getElementById('q2-unit').value = 'C';

  // Highlight active preset button
  document.querySelectorAll('.preset-btn').forEach((btn, i) => {
    btn.classList.toggle('active', i === index);
  });

  calculate();
}

// ─── Main Calculate ───────────────────────────────────────────────────────────

/**
 * Reads inputs, validates, calculates, renders result, updates history and visualization.
 * Called by the Calculate button and preset loader.
 */
export function calculate() {
  // Read raw values
  const rawQ1 = parseFloat(document.getElementById('q1').value);
  const rawQ2 = parseFloat(document.getElementById('q2').value);
  const rawR  = parseFloat(document.getElementById('r').value);
  const q1Unit = document.getElementById('q1-unit').value;
  const q2Unit = document.getElementById('q2-unit').value;
  const target = document.getElementById('direccion').value;

  // Convert to SI
  let q1, q2;
  try {
    q1 = convertCharge(rawQ1, q1Unit);
    q2 = convertCharge(rawQ2, q2Unit);
  } catch (err) {
    showError(err.message);
    return;
  }

  const r = rawR; // always in meters

  // Validate
  try {
    validateInputs(q1, q2, r);
  } catch (err) {
    showError(err.message);
    return;
  }

  // Calculate
  const fuerza = calculateCoulombForce(q1, q2, r);
  const forceType = getForceType(q1, q2);
  const forceStr = formatForce(fuerza);

  // Show result
  showResult({ fuerza, forceType, q1, q2, r, target });

  // Add to history
  const entry = {
    q1s: `${rawQ1} ${q1Unit}`,
    q2s: `${rawQ2} ${q2Unit}`,
    r:   `${r} m`,
    forceStr,
    forceType,
    timestamp: Date.now(),
  };
  saveToHistory(entry);
  renderHistory();

  // Canvas visualization
  const canvas = document.getElementById('canvas');
  renderVisualization(canvas, { q1, q2, r, target, forceType });

  // Expose result to global for copy
  window._lastResult = { fuerza, forceStr, forceType, q1, q2, r };
}

// ─── Copy Result ──────────────────────────────────────────────────────────────

/**
 * Copies the last calculated result to clipboard.
 * Exposed globally for inline onclick handlers.
 */
export function copyResult() {
  if (!window._lastResult) return;
  const { forceStr, forceType } = window._lastResult;
  const text = `Fuerza Eléctrica: ${forceStr} (${forceType})`;
  navigator.clipboard.writeText(text).then(() => {
    const btn = document.querySelector('.copy-btn');
    if (btn) { btn.textContent = '✅ Copiado'; setTimeout(() => { btn.textContent = '📋 Copiar'; }, 2000); }
  });
}

// ─── Init ─────────────────────────────────────────────────────────────────────

/**
 * Initializes the UI: renders placeholder canvas, history panel, and preset buttons.
 */
export function initUI() {
  // Placeholder canvas
  const canvas = document.getElementById('canvas');
  if (canvas) renderPlaceholder(canvas);

  // Build preset buttons
  const presetContainer = document.getElementById('presets');
  if (presetContainer) {
    presetContainer.innerHTML = PRESETS.map((p, i) => `
      <button
        class="preset-btn"
        id="preset-${i}"
        onclick="loadPreset(${i})"
        title="${p.description}"
        aria-label="Cargar ejemplo: ${p.name}"
      >${p.name}</button>
    `).join('');
  }

  // Render saved history
  renderHistory();

  // Keyboard shortcut: Enter to calculate
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) calculate();
  });
}
