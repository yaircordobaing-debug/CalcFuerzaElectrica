# API Reference — physics.js

Todas las funciones en `src/physics.js` son puras y sin efectos secundarios.

---

## `calculateCoulombForce(q1, q2, r)`

Calcula la magnitud de la fuerza electrostática entre dos cargas puntuales.

**Fórmula**: `F = k · |q₁ · q₂| / r²`

| Parámetro | Tipo | Descripción |
|---|---|---|
| `q1` | `number` | Primera carga en Coulombs |
| `q2` | `number` | Segunda carga en Coulombs |
| `r` | `number` | Distancia en metros (debe ser > 0) |

**Retorna**: `number` — Magnitud en Newtons

```js
calculateCoulombForce(1e-6, 1e-6, 0.1); // → 0.89875 N
calculateCoulombForce(1, 1, 1);          // → 8.9875517923e9 N
```

---

## `validateInputs(q1, q2, r)`

Valida los parámetros. Lanza un `Error` descriptivo si son inválidos.

```js
validateInputs(1e-6, -1e-6, 0.1); // OK — no throws
validateInputs(1, 1, 0);           // throws: "La distancia debe ser mayor que cero"
validateInputs(NaN, 1, 1);         // throws: "La carga q₁ debe ser un número válido"
validateInputs(0, 0, 1);           // throws: "Al menos una de las cargas debe ser diferente de cero"
```

---

## `getForceType(q1, q2)`

Determina si la fuerza es atractiva o repulsiva.

| Signos | Resultado |
|---|---|
| (+, −) o (−, +) | `'Atractiva'` |
| (+, +) o (−, −) | `'Repulsiva'` |

```js
getForceType(1e-6, -1e-6); // → 'Atractiva'
getForceType(-5e-9, -2e-9); // → 'Repulsiva'
```

---

## `convertCharge(value, fromUnit)`

Convierte una carga desde la unidad dada hacia Coulombs.

| `fromUnit` | Factor |
|---|---|
| `'C'`  | × 1 |
| `'mC'` | × 10⁻³ |
| `'μC'` | × 10⁻⁶ |
| `'nC'` | × 10⁻⁹ |
| `'pC'` | × 10⁻¹² |

```js
convertCharge(5, 'μC');  // → 5e-6
convertCharge(1, 'nC');  // → 1e-9
convertCharge(1, 'kC');  // throws: "Unidad desconocida"
```

---

## `formatForce(value, decimals?)`

Formatea un valor en Newtons con notación inteligente.

```js
formatForce(0.899);    // → "0.8990 N"
formatForce(8.99e9);   // → "8.9900 × 10⁹ N"
formatForce(1.23e-12); // → "1.2300 × 10⁻¹² N"
```

---

## Constantes

```js
COULOMB_CONSTANT = 8.9875517923e9  // N·m²/C²

CHARGE_UNITS = {
  C: 1, mC: 1e-3, μC: 1e-6, nC: 1e-9, pC: 1e-12
}
```
