/**
 * @fileoverview physics.js — Coulomb's Law Physics Engine
 * @module physics
 * @description Pure physics functions for the CalcFuerza Eléctrica calculator.
 * All functions are stateless and side-effect free, making them fully testable.
 *
 * @author CalcFuerza Eléctrica
 * @version 2.0.0
 */

'use strict';

// ─── Constants ────────────────────────────────────────────────────────────────

/** Coulomb's constant in N·m²/C² */
export const COULOMB_CONSTANT = 8.9875517923e9;

/** Unit conversion factors to Coulombs */
export const CHARGE_UNITS = {
  C:  1,
  mC: 1e-3,
  μC: 1e-6,
  nC: 1e-9,
  pC: 1e-12,
};

// ─── Validation ───────────────────────────────────────────────────────────────

/**
 * Validates the inputs for the Coulomb force calculation.
 * Throws a descriptive error if any input is invalid.
 *
 * @param {number} q1 - First charge in Coulombs
 * @param {number} q2 - Second charge in Coulombs
 * @param {number} r  - Distance between charges in meters
 * @throws {Error} If any value is not a finite number or distance is ≤ 0
 * @returns {void}
 *
 * @example
 * validateInputs(1e-6, -1e-6, 0.1); // passes silently
 * validateInputs(1, 1, 0);           // throws: "La distancia debe ser mayor que cero."
 */
export function validateInputs(q1, q2, r) {
  if (!Number.isFinite(q1)) {
    throw new Error('La carga q₁ debe ser un número válido.');
  }
  if (!Number.isFinite(q2)) {
    throw new Error('La carga q₂ debe ser un número válido.');
  }
  if (!Number.isFinite(r)) {
    throw new Error('La distancia debe ser un número válido.');
  }
  if (r <= 0) {
    throw new Error('La distancia debe ser mayor que cero (r > 0).');
  }
  if (q1 === 0 && q2 === 0) {
    throw new Error('Al menos una de las cargas debe ser diferente de cero.');
  }
}

// ─── Calculations ─────────────────────────────────────────────────────────────

/**
 * Calculates the magnitude of the Coulomb electrostatic force between two charges.
 *
 * Formula: F = k · |q₁ · q₂| / r²
 *
 * @param {number} q1 - First charge in Coulombs
 * @param {number} q2 - Second charge in Coulombs
 * @param {number} r  - Distance between charges in meters (must be > 0)
 * @returns {number} The force magnitude in Newtons
 *
 * @example
 * calculateCoulombForce(1e-6, 1e-6, 0.1); // ≈ 0.899 N
 * calculateCoulombForce(1, 1, 1);          // ≈ 8.99e9 N
 */
export function calculateCoulombForce(q1, q2, r) {
  return (COULOMB_CONSTANT * Math.abs(q1 * q2)) / (r * r);
}

/**
 * Determines whether the electrostatic force between two charges is attractive or repulsive.
 *
 * @param {number} q1 - First charge in Coulombs
 * @param {number} q2 - Second charge in Coulombs
 * @returns {'Atractiva' | 'Repulsiva'} The type of force
 *
 * @example
 * getForceType(1e-6, -1e-6);  // 'Atractiva'
 * getForceType(1e-6, 1e-6);   // 'Repulsiva'
 * getForceType(-1, -1);       // 'Repulsiva'
 */
export function getForceType(q1, q2) {
  return (q1 * q2 < 0) ? 'Atractiva' : 'Repulsiva';
}

/**
 * Converts a charge value from a given unit to Coulombs.
 *
 * @param {number} value    - The numeric value to convert
 * @param {string} fromUnit - Source unit key: 'C', 'mC', 'μC', 'nC', 'pC'
 * @returns {number} The charge value in Coulombs
 * @throws {Error} If the unit is not recognized
 *
 * @example
 * convertCharge(1, 'μC');  // 1e-6
 * convertCharge(5, 'nC');  // 5e-9
 * convertCharge(2, 'C');   // 2
 */
export function convertCharge(value, fromUnit) {
  const factor = CHARGE_UNITS[fromUnit];
  if (factor === undefined) {
    throw new Error(`Unidad desconocida: "${fromUnit}". Use: ${Object.keys(CHARGE_UNITS).join(', ')}`);
  }
  return value * factor;
}

// ─── Formatting ───────────────────────────────────────────────────────────────

/**
 * Formats a numeric value for display, using scientific notation for very
 * large or very small numbers, and fixed notation otherwise.
 *
 * @param {number} value    - The value to format
 * @param {number} [decimals=4] - Number of significant decimals
 * @returns {string} Human-readable formatted string with units
 *
 * @example
 * formatForce(0.899);      // "0.8988 N"
 * formatForce(8.99e9);     // "8.99 × 10⁹ N"
 * formatForce(1.23e-12);   // "1.23 × 10⁻¹² N"
 */
export function formatForce(value, decimals = 4) {
  if (value === 0) return '0 N';

  const absVal = Math.abs(value);

  // Use fixed notation for "human scale" values
  if (absVal >= 0.001 && absVal < 1e6) {
    return `${value.toFixed(decimals)} N`;
  }

  // Scientific notation
  const exp = Math.floor(Math.log10(absVal));
  const mantissa = value / Math.pow(10, exp);
  const superscript = String(exp)
    .split('')
    .map(ch => ({ '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' }[ch] || ch))
    .join('');

  return `${mantissa.toFixed(decimals)} × 10${superscript} N`;
}

/**
 * Returns the sign symbol for a charge value.
 *
 * @param {number} charge - The charge value
 * @returns {'+' | '−' | '0'} Sign symbol
 */
export function getChargeSign(charge) {
  if (charge > 0) return '+';
  if (charge < 0) return '−';
  return '0';
}
