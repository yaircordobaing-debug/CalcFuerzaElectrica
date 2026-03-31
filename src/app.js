/**
 * @fileoverview app.js — Application Entry Point
 * @module app
 * @description Initializes the CalcFuerza Eléctrica application, binds global
 * event handlers, and wires together the physics, ui, and canvas modules.
 *
 * @author CalcFuerza Eléctrica
 * @version 2.0.0
 */

'use strict';

import { initUI, calculate, loadPreset, copyResult } from './ui.js';

// ─── Bootstrap ────────────────────────────────────────────────────────────────

/**
 * Main application initializer. Runs once the DOM is fully loaded.
 */
function bootstrap() {
  // Expose public API to window for inline onclick handlers in HTML
  window.calculate  = calculate;
  window.loadPreset = loadPreset;
  window.copyResult = copyResult;

  // Initialize UI components
  initUI();

  // Animate entrance of main card
  const card = document.querySelector('.calculator-card');
  if (card) {
    card.style.opacity = '0';
    card.style.transform = 'translateY(20px)';
    requestAnimationFrame(() => {
      card.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
      card.style.opacity = '1';
      card.style.transform = 'translateY(0)';
    });
  }

  // Theme toggle
  const themeBtn = document.getElementById('theme-toggle');
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      document.body.classList.toggle('light-mode');
      themeBtn.textContent = document.body.classList.contains('light-mode') ? '🌙' : '☀️';
    });
  }

  // Mobile: collapse history by default
  const historyToggle = document.getElementById('history-toggle');
  const historyPanel  = document.getElementById('historial');
  if (historyToggle && historyPanel) {
    historyToggle.addEventListener('click', () => {
      historyPanel.classList.toggle('collapsed');
      historyToggle.textContent = historyPanel.classList.contains('collapsed') ? '▼ Historial' : '▲ Historial';
    });
  }
}

// Run after DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}
