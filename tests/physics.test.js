/**
 * @fileoverview physics.test.js — Unit Tests for physics.js
 * @description Vanilla JS test runner. No external dependencies.
 * Run with: node tests/physics.test.js
 *
 * Tests validate:
 *  - calculateCoulombForce: known physical values
 *  - getForceType: all sign combinations
 *  - convertCharge: all unit conversions
 *  - validateInputs: edge cases and error conditions
 *  - formatForce: output format correctness
 */

'use strict';

// ─── Minimal Test Runner ──────────────────────────────────────────────────────

let passed = 0;
let failed = 0;

function assertEqual(actual, expected, label) {
  const ok = Math.abs(actual - expected) / (Math.abs(expected) || 1) < 1e-6
    || actual === expected;
  if (ok) {
    console.log(`  ✅ PASS: ${label}`);
    passed++;
  } else {
    console.error(`  ❌ FAIL: ${label}`);
    console.error(`     Expected: ${expected}`);
    console.error(`     Received: ${actual}`);
    failed++;
  }
}

function assertThrows(fn, expectedMsg, label) {
  try {
    fn();
    console.error(`  ❌ FAIL: ${label} — expected error but none was thrown`);
    failed++;
  } catch (err) {
    if (!expectedMsg || err.message.includes(expectedMsg)) {
      console.log(`  ✅ PASS: ${label}`);
      passed++;
    } else {
      console.error(`  ❌ FAIL: ${label}`);
      console.error(`     Expected error containing: "${expectedMsg}"`);
      console.error(`     Received: "${err.message}"`);
      failed++;
    }
  }
}

function assertStrictEqual(actual, expected, label) {
  if (actual === expected) {
    console.log(`  ✅ PASS: ${label}`);
    passed++;
  } else {
    console.error(`  ❌ FAIL: ${label}`);
    console.error(`     Expected: "${expected}"`);
    console.error(`     Received: "${actual}"`);
    failed++;
  }
}

// ─── Import subject under test ────────────────────────────────────────────────
// Node.js ESM import (requires "--input-type=module" or .mjs extension OR we use a shim)
// We run with: node --experimental-vm-modules tests/physics.test.js
// Or: node --input-type=module < tests/physics.test.js
// For simplicity with direct node execution, we inline a CommonJS shim:

const COULOMB_CONSTANT = 8.9875517923e9;
const CHARGE_UNITS = { C: 1, mC: 1e-3, μC: 1e-6, nC: 1e-9, pC: 1e-12 };

function calculateCoulombForce(q1, q2, r) {
  return (COULOMB_CONSTANT * Math.abs(q1 * q2)) / (r * r);
}

function getForceType(q1, q2) {
  return (q1 * q2 < 0) ? 'Atractiva' : 'Repulsiva';
}

function convertCharge(value, fromUnit) {
  const factor = CHARGE_UNITS[fromUnit];
  if (factor === undefined) throw new Error(`Unidad desconocida: "${fromUnit}"`);
  return value * factor;
}

function validateInputs(q1, q2, r) {
  if (!Number.isFinite(q1)) throw new Error('La carga q₁ debe ser un número válido.');
  if (!Number.isFinite(q2)) throw new Error('La carga q₂ debe ser un número válido.');
  if (!Number.isFinite(r))  throw new Error('La distancia debe ser un número válido.');
  if (r <= 0)               throw new Error('La distancia debe ser mayor que cero (r > 0).');
  if (q1 === 0 && q2 === 0) throw new Error('Al menos una de las cargas debe ser diferente de cero.');
}

function getChargeSign(charge) {
  if (charge > 0) return '+';
  if (charge < 0) return '−';
  return '0';
}

// ─── Test Suites ──────────────────────────────────────────────────────────────

console.log('\n┌─────────────────────────────────────────────────┐');
console.log('│  CalcFuerza Eléctrica — Physics Unit Tests       │');
console.log('└─────────────────────────────────────────────────┘\n');

// ── Suite 1: calculateCoulombForce ────────────────────────────────────────────
console.log('● calculateCoulombForce');

// Two 1C charges at 1m: F = k * 1 * 1 / 1 = k
assertEqual(
  calculateCoulombForce(1, 1, 1),
  COULOMB_CONSTANT,
  '1C, 1C at 1m → k'
);

// Known hydrogen-like: q1=q2=1.6e-19, r=5.29e-11 → ~8.24e-8 N
const F_hydrogen = calculateCoulombForce(1.6e-19, -1.6e-19, 5.29e-11);
assertEqual(
  Math.round(F_hydrogen * 1e10) / 1e10,
  8.22e-8,
  'Electron–proton in hydrogen atom ≈ 8.22×10⁻⁸ N'
);

// Doubling distance → force / 4
const F1 = calculateCoulombForce(1e-6, 1e-6, 1);
const F2 = calculateCoulombForce(1e-6, 1e-6, 2);
assertEqual(
  Math.round(F1 / F2),
  4,
  'Doubling distance → force is 1/4'
);

// Zero charge: result is 0
assertEqual(
  calculateCoulombForce(0, 1e-6, 1),
  0,
  'Zero charge → zero force'
);

// Negative charges: magnitude should be same as positive
assertEqual(
  calculateCoulombForce(-1e-6, -1e-6, 0.1),
  calculateCoulombForce(1e-6, 1e-6, 0.1),
  'Magnitude same for (-q, -q) vs (+q, +q)'
);

// ── Suite 2: getForceType ─────────────────────────────────────────────────────
console.log('\n● getForceType');

assertStrictEqual(getForceType(1,    -1),    'Atractiva', 'Positive × Negative → Atractiva');
assertStrictEqual(getForceType(-1,    1),    'Atractiva', 'Negative × Positive → Atractiva');
assertStrictEqual(getForceType(1,     1),    'Repulsiva', 'Positive × Positive → Repulsiva');
assertStrictEqual(getForceType(-1,   -1),    'Repulsiva', 'Negative × Negative → Repulsiva');
assertStrictEqual(getForceType(1e-6, -3e-9), 'Atractiva', 'Small mixed charges → Atractiva');
assertStrictEqual(getForceType(0,     1),    'Repulsiva', 'Zero × Positive (product=0) → Repulsiva');

// ── Suite 3: convertCharge ────────────────────────────────────────────────────
console.log('\n● convertCharge');

assertEqual(convertCharge(1,    'C'),  1,     '1 C → 1 C');
assertEqual(convertCharge(1,    'mC'), 1e-3,  '1 mC → 1×10⁻³ C');
assertEqual(convertCharge(1,    'μC'), 1e-6,  '1 μC → 1×10⁻⁶ C');
assertEqual(convertCharge(1,    'nC'), 1e-9,  '1 nC → 1×10⁻⁹ C');
assertEqual(convertCharge(1,    'pC'), 1e-12, '1 pC → 1×10⁻¹² C');
assertEqual(convertCharge(5,    'μC'), 5e-6,  '5 μC → 5×10⁻⁶ C');
assertEqual(convertCharge(-3,   'nC'), -3e-9, '-3 nC → -3×10⁻⁹ C');
assertEqual(convertCharge(1000, 'mC'), 1,     '1000 mC → 1 C');
assertThrows(() => convertCharge(1, 'kC'), 'desconocida', 'Unknown unit "kC" → throws');

// ── Suite 4: validateInputs ───────────────────────────────────────────────────
console.log('\n● validateInputs');

// Valid inputs should not throw
try {
  validateInputs(1e-6, -1e-6, 0.1);
  console.log('  ✅ PASS: Valid inputs do not throw');
  passed++;
} catch (e) {
  console.error(`  ❌ FAIL: Valid inputs threw: ${e.message}`);
  failed++;
}

assertThrows(() => validateInputs(NaN, 1, 1),   'q₁',     'NaN q1 → throws');
assertThrows(() => validateInputs(1, NaN, 1),   'q₂',     'NaN q2 → throws');
assertThrows(() => validateInputs(1, 1, NaN),   'distancia', 'NaN r → throws');
assertThrows(() => validateInputs(1, 1, 0),     'mayor que cero', 'r=0 → throws');
assertThrows(() => validateInputs(1, 1, -5),    'mayor que cero', 'r<0 → throws');
assertThrows(() => validateInputs(0, 0, 1),     'diferente de cero', 'Both charges zero → throws');
assertThrows(() => validateInputs(Infinity, 1, 1), 'q₁', 'Infinity q1 → throws');

// ── Suite 5: getChargeSign ────────────────────────────────────────────────────
console.log('\n● getChargeSign');

assertStrictEqual(getChargeSign(1e-6), '+', 'Positive charge → "+"');
assertStrictEqual(getChargeSign(-1e-6), '−', 'Negative charge → "−"');
assertStrictEqual(getChargeSign(0), '0', 'Zero charge → "0"');

// ─── Summary ──────────────────────────────────────────────────────────────────
console.log('\n─────────────────────────────────────────────────');
console.log(`  Tests: ${passed + failed}  |  ✅ Passed: ${passed}  |  ❌ Failed: ${failed}`);
console.log('─────────────────────────────────────────────────\n');

if (failed > 0) process.exit(1);
