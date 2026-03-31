# Arquitectura del Sistema — CalcFuerza Eléctrica

## Visión General

CalcFuerza Eléctrica es una aplicación web estática que implementa la Ley de Coulomb con visualización interactiva. No requiere servidor backend ni dependencias externas.

## Estructura de Módulos

```
src/
├── app.js       → Punto de entrada. Inicializa y conecta módulos.
├── physics.js   → Motor de física puro (sin efectos secundarios)
├── canvas.js    → Visualización animada en Canvas API
└── ui.js        → Controlador del DOM (inputs, resultados, historial)
```

## Diagrama de Flujo

```
Usuario ingresa valores
        │
        ▼
[ui.js] Lee inputs + convierte unidades
        │
        ▼
[physics.js] validateInputs() → lanza Error si inválido
        │
        ▼
[physics.js] calculateCoulombForce(q1, q2, r) → F
[physics.js] getForceType(q1, q2) → 'Atractiva' | 'Repulsiva'
        │
        ├──── [ui.js] showResult() → actualiza DOM
        │
        ├──── [ui.js] saveToHistory() → localStorage
        │
        └──── [canvas.js] renderVisualization() → animación
```

## Diagrama de Dependencias

```mermaid
graph TD
    app["app.js (entry)"] --> ui["ui.js"]
    app --> physics["physics.js"]
    ui --> physics
    ui --> canvas["canvas.js"]
    canvas --> physics
```

## Módulos

### `physics.js` — Motor de Física
**Responsabilidad**: Toda la matemática. Sin DOM, sin efectos secundarios.

| Función | Descripción |
|---|---|
| `calculateCoulombForce(q1, q2, r)` | Calcula F = k\|q₁q₂\|/r² |
| `getForceType(q1, q2)` | Determina si la fuerza es Atractiva o Repulsiva |
| `convertCharge(value, unit)` | Convierte μC, nC, mC → C |
| `validateInputs(q1, q2, r)` | Valida entradas; lanza `Error` descriptivo si falla |
| `formatForce(value)` | Formatea N con notación científica inteligente |
| `getChargeSign(charge)` | Retorna símbolo '+', '−' o '0' |

### `canvas.js` — Visualización
**Responsabilidad**: Renderizar diagramas animados con Canvas API.

- Fondo oscuro con gradiente y cuadrícula sutil
- Cargas como círculos con efecto glow (azul = positiva, rojo = negativa)
- Vectores de fuerza animados con cabeza de flecha
- Línea de distancia punteada con etiqueta
- Etiquetas de valores en las cargas

### `ui.js` — Controlador de UI
**Responsabilidad**: Toda la interacción con el DOM.

- Lee inputs y convierte unidades
- Muestra errores inline (sin `alert()`)
- Gestiona historial en `localStorage` (últimos 5 cálculos)
- Carga ejemplos preset
- Copia resultados al portapapeles
- Inicializa preset buttons y canvas placeholder

### `app.js` — Punto de Entrada
**Responsabilidad**: Bootstrapping y orquestación.

- Expone funciones globales para handlers inline
- Anima entrada de la tarjeta principal
- Gestiona toggle de tema oscuro/claro
- Toggle del panel de historial (mobile)

## Decisiones Técnicas

| Decisión | Razón |
|---|---|
| **Vanilla JS (ES Modules)** | Sin dependencias, carga instantánea, máxima portabilidad |
| **Canvas API** | Control total de renderizado, sin librerías externas |
| **localStorage** | Persistencia local sin backend |
| **CSS Variables** | Sistema de diseño flexible, tema claro/oscuro fácil |
| **No bundler** | Funciona como archivo estático, compatible con GitHub Pages |
| **Módulos `type="module"`** | Encapsulación de scope, imports limpios |

## Principios Aplicados

- **Single Responsibility**: Cada módulo tiene una responsabilidad única
- **Pure Functions**: `physics.js` no tiene efectos secundarios
- **Separation of Concerns**: Physics / Canvas / UI completamente separados
- **Progressive Enhancement**: Funciona sin JS con mensaje descriptivo
- **Accessibility**: ARIA labels, `aria-live`, focus-visible, roles semánticos
