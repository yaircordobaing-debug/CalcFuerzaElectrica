# Casos de Uso — CalcFuerza Eléctrica

## Usuarios Objetivo

| Perfil | Necesidad |
|---|---|
| **Estudiante de Física** | Verificar cálculos de tarea, entender intuición de la fuerza |
| **Docente** | Demostración visual en clase |
| **Ingeniero Eléctrico** | Referencia rápida de magnitudes |
| **Autodidacta** | Aprender electrostática interactivamente |

---

## Casos de Uso Principales

### UC-01: Cálculo básico
**Actor**: Estudiante  
**Precondición**: Tiene dos cargas y una distancia  
**Flujo**:
1. Ingresa q₁ = 2 μC, q₂ = -3 μC, r = 0.5 m
2. Selecciona unidades μC
3. Presiona "Calcular Fuerza"
4. Ve resultado: F ≈ 0.2157 N (Atractiva)
5. Ve visualización animada con flecha hacia la izquierda
**Postcondición**: Resultado guardado en historial

### UC-02: Carga de ejemplo preset
**Actor**: Docente  
**Flujo**:
1. Hace clic en "Electrón–Protón"
2. Se cargan automáticamente los valores del átomo de hidrógeno
3. Obtiene F ≈ 8.23×10⁻⁸ N
4. Muestra a clase la visualización animada

### UC-03: Conversión de unidades
**Actor**: Ingeniero  
**Flujo**:
1. Ingresa 500 con unidad nC
2. El sistema convierte internamente a 5×10⁻⁷ C antes de calcular
3. El resultado se muestra en notación científica automáticamente

### UC-04: Ver historial
**Actor**: Estudiante  
**Flujo**:
1. Realiza 5 cálculos consecutivos
2. El historial muestra los últimos 5 con cargas, fuerza y tipo
3. El historial persiste al recargar la página (localStorage)

---

## Edge Cases y Manejo de Errores

| Caso | Comportamiento esperado |
|---|---|
| `r = 0` | Error inline: "La distancia debe ser mayor que cero (r > 0)" |
| `r < 0` | Error inline: mismo mensaje |
| `q1 = q2 = 0` | Error inline: "Al menos una carga debe ser diferente de cero" |
| Campo vacío | Error inline en el primer campo vacío |
| Notación científica `1e-9` | Aceptada correctamente por `type="number"` |
| Carga muy pequeña (pC) | Conversión correcta, resultado en notación científica |
| Fuerza = 0 N | Cuando q1=0 o q2=0: resultado 0 N (Repulsiva) |
| Distancia muy pequeña `1e-15` | Cálculo correcto; fuerza extremadamente grande |

---

## Validaciones Implementadas

```js
validateInputs(q1, q2, r)
// Lanza Error si:
// - q1, q2, o r son NaN o Infinity
// - r <= 0
// - q1 === 0 AND q2 === 0
```
