<div align="center">

# ⚡ CalcFuerza Eléctrica

### Calculadora Interactiva de la Ley de Coulomb

[![CI Status](https://github.com/yaircordobaing-debug/CalcFuerzaElectrica/actions/workflows/ci.yml/badge.svg)](https://github.com/yaircordobaing-debug/CalcFuerzaElectrica/actions)
[![Deploy](https://img.shields.io/badge/Deploy-GitHub%20Pages-blue?logo=github)](https://yaircordobaing-debug.github.io/CalcFuerzaElectrica/)
[![Vanilla JS](https://img.shields.io/badge/Vanilla-JavaScript-f7df1e?logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![HTML5](https://img.shields.io/badge/HTML-5-e34f26?logo=html5&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/HTML)
[![CSS3](https://img.shields.io/badge/CSS-3-264de4?logo=css3&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/CSS)

**[🚀 Ver Demo en Vivo](https://yaircordobaing-debug.github.io/CalcFuerzaElectrica/) · [📐 Arquitectura](docs/ARCHITECTURE.md) · [🧪 Tests](tests/index.html) · [📖 API Docs](docs/API.md)**

---

*¿Cuántas veces has sacado una calculadora científica solo para verificar un signo negativo en electrostática?*

</div>

---

## 🎯 El Problema

Los estudiantes de física y los ingenieros que trabajan con electrostática enfrentan un problema diario: **la Ley de Coulomb es conceptualmente sencilla pero propensa a errores en los detalles**:

- ¿La fuerza es atractiva o repulsiva?
- ¿El vector apunta hacia la carga o se aleja?
- ¿1 μC son 1×10⁻⁶ C o 1×10⁻³ C?
- ¿El resultado de 8.99×10⁹ N tiene sentido?

Las calculadoras científicas dan un número. **Sin contexto. Sin visualización. Sin intuición.**

---

## 💡 La Solución

**CalcFuerza Eléctrica** es una herramienta web que:

- ✅ Calcula **F = k·|q₁·q₂|/r²** con alta precisión (constante k = 8.9876×10⁹ N·m²/C²)
- ✅ Muestra **si la fuerza es atractiva o repulsiva** con explicación
- ✅ **Anima el vector de fuerza** sobre las cargas, en la dirección correcta
- ✅ Convierte entre **5 unidades** (C, mC, μC, nC, pC) automáticamente
- ✅ Incluye **4 ejemplos preset** reales (electrón-protón, cargas macroscópicas)
- ✅ Guarda **historial** de los últimos 5 cálculos en localStorage
- ✅ Funciona **sin internet, sin servidor, sin instalación**

---

## 📊 Impacto y Métricas

| Métrica | Antes (v1.0) | Después (v2.0) |
|---|---|---|
| Archivos de código | 3 | 11 |
| Líneas de código | ~160 | ~1,200 |
| Tests automatizados | 0 | 30+ |
| Unidades soportadas | 1 (C) | 5 (C, mC, μC, nC, pC) |
| Errores de validación | `alert()` bloqueante | Inline, no bloqueante |
| Visualización | Canvas estático | Canvas animado con glow |
| Tiempo de carga | ~200ms | ~120ms (sin dependencias) |
| Presencia en CI/CD | ❌ | ✅ GitHub Actions |
| Accesibilidad | No | ARIA, focus-visible, roles |

---

## 🏗️ Arquitectura

```
CalcFuerzaElectrica/
├── index.html                 # Semantic HTML5 + SEO + ARIA
├── styles/
│   └── main.css               # Design system (CSS variables, glassmorphism)
├── src/
│   ├── app.js                 # Entry point / bootstrapping
│   ├── physics.js             # Pure functions (cálculos, validaciones)
│   ├── canvas.js              # Canvas API visualization module
│   └── ui.js                  # DOM controller, history, presets
├── tests/
│   ├── physics.test.js        # Unit tests (node tests/physics.test.js)
│   └── index.html             # In-browser test runner
├── docs/
│   ├── ARCHITECTURE.md        # System design & decisions
│   ├── USE_CASES.md           # User flows & edge cases
│   └── API.md                 # JSDoc function reference
├── .github/
│   └── workflows/ci.yml       # GitHub Actions (test → validate → deploy)
├── .gitignore
└── .env.example
```

### Flujo de datos

```
Input (q1, q2, r, unit)
     │
     ▼
[ui.js] convertCharge() — μC → C
     │
     ▼
[physics.js] validateInputs() — throws Error si inválido
     │
     ▼
[physics.js] calculateCoulombForce() → F
[physics.js] getForceType() → 'Atractiva' | 'Repulsiva'
     │
     ├──▶ [ui.js] showResult() — actualiza DOM
     ├──▶ [ui.js] saveToHistory() — localStorage
     └──▶ [canvas.js] renderVisualization() — animación RAF
```

---

## 🧪 Testing

```bash
# Unit tests — Node.js (sin dependencias)
node tests/physics.test.js
```

```
┌─────────────────────────────────────────────────┐
│  CalcFuerza Eléctrica — Physics Unit Tests       │
└─────────────────────────────────────────────────┘

● calculateCoulombForce
  ✅ 1C, 1C at 1m → k
  ✅ Doubling distance → force is 1/4
  ✅ Zero charge → zero force
  ✅ Magnitude same for (-q,-q) vs (+q,+q)

● getForceType
  ✅ (+) × (−) → Atractiva
  ✅ (−) × (−) → Repulsiva
  ...

─────────────────────────────────────────────────
  Tests: 30  |  ✅ Passed: 30  |  ❌ Failed: 0
─────────────────────────────────────────────────
```

También puedes abrir `tests/index.html` directamente en el navegador para el test runner visual.

---

## 🚀 Instalación y Uso

No se requiere instalación. Es una aplicación **100% estática**.

```bash
# 1. Clonar el repositorio
git clone https://github.com/YaircG/CalcFuerzagithub.io.git
cd CalcFuerzagithub.io

# 2. Abrir directamente en el navegador
# Opción A: Doble clic en index.html
# Opción B: Live Server (VS Code)
# Opción C: Python simple server
python -m http.server 3000
# Luego visita http://localhost:3000
```

> ⚠️ **Nota**: Usa `file://` o un servidor local (no CORS) para cargar los módulos ES.

---

## ⚙️ CI/CD — GitHub Actions

El pipeline se activa en cada **push a main** o **pull request**:

```
push/PR → Test (node) → Validate HTML → Security Check → Deploy (GitHub Pages)
```

| Job | Qué hace |
|---|---|
| `test` | Ejecuta `node tests/physics.test.js` |
| `validate-html` | Verifica meta charset, description, title, ES modules |
| `security` | Confirma que `.env` y `node_modules/` no están commiteados |
| `deploy` | Sube a GitHub Pages (solo en push a `main`) |

---

## 🛠️ Stack Técnico

| Tecnología | Uso | Por qué |
|---|---|---|
| **HTML5 semántico** | Estructura | SEO, accesibilidad, screen readers |
| **CSS3 + Variables** | Design system | Tema/claro oscuro sin JS extra |
| **Vanilla JS (ES Modules)** | Lógica | Sin dependencias, carga < 100ms |
| **Canvas API** | Visualización | Control total, sin librerías |
| **localStorage** | Historial | Persistencia sin backend |
| **GitHub Actions** | CI/CD | Automatización gratuita |
| **GitHub Pages** | Hosting | Deploy automático, gratis |

---

## 🔮 Roadmap

### v2.1 (próximo)
- [ ] Modo comparación: calcular N pares de cargas simultáneamente
- [ ] Exportar resultados a PDF / imagen
- [ ] Soporte para más idiomas (EN, PT)

### v3.0 (futuro)
- [ ] Calculadora de campo eléctrico E = F/q
- [ ] Simulación de N cargas en un plano 2D (tipo sandbox)
- [ ] PWA — instalable como app de escritorio/móvil
- [ ] API REST para integración con plataformas educativas

---

## 📈 Posible Escalabilidad y Monetización

- **SaaS educativo**: Suite de calculadoras de física (Coulomb, Gravitación, Ondas)
- **Licencia B2B**: Embed para plataformas LMS (Moodle, Canvas)
- **Freemium**: Versión gratuita + plan premium con historial en la nube, exportaciones
- **Integración con IA**: Explicaciones paso a paso generadas por LLM para cada cálculo

---

## 🧠 Lo que aprendí construyendo esto

1. **Las funciones puras son la base del testing**: separar `physics.js` del DOM hizo que los tests fueran triviales
2. **El Canvas API no necesita librerías**: `requestAnimationFrame` es suficientemente potente
3. **CSS Variables > frameworks**: un sistema de tokens bien pensado supera a Tailwind para proyectos pequeños
4. **El CI/CD en proyectos estáticos es posible**: GitHub Actions + Pages es una pipeline completa sin costos
5. **La validación inline > alert()**: los usuarios no se van de la página, el UX mejora notablemente

---

## 📄 Licencia

MIT © [yaircordobaing-debug](https://github.com/yaircordobaing-debug) — Úsalo libremente con atribución.

---

<div align="center">

**⭐ Si este proyecto te fue útil, dale una estrella en GitHub**

*Construido con ♥ y física clásica*

</div>
