# TokenSaver — Smart Prompt Compression

## Documentación para Sustentación (Desarrollador Junior en IA)

---

## 1. ¿Qué es TokenSaver?

TokenSaver es una herramienta que resuelve un problema real del desarrollo con LLMs: **los prompts en español consumen más tokens que los mismos prompts en inglés**. La herramienta toma un prompt del usuario, lo traduce automáticamente al inglés, compara cuántos tokens consume cada versión, y devuelve **solo la versión más barata** lista para copiar.

**Idea central:** No es un chatbot ni un generador de texto. Es un **optimizador de costos** que decide por ti qué versión del prompt le sale más económica enviar a la API de un modelo de IA.

---

## 2. Problema que Resuelve

| Idioma | Tokens estimados (mismo prompt) | Costo relativo |
|---|---|---|
| Español | ~22 tokens | 100% |
| Inglés | ~15 tokens | ~68% |

- Los modelos de IA cobran por tokens procesados (input + output).
- El español, al tener más caracteres y diacríticos, genera más tokens que el inglés para el mismo significado.
- Un desarrollador que envía miles de prompts al día puede **reducir su facturación de API significativamente** simplemente usando la versión en inglés.
- TokenSaver automatiza esta decisión: traduce, compara y selecciona la versión óptima.

---

## 3. Arquitectura del Proyecto

### 3.1 Visión General (Monorepo)

```
system_1/
├── backend/                    # API REST (FastAPI + Python)
│   ├── app/
│   │   ├── main.py            # Punto de entrada FastAPI
│   │   ├── config/
│   │   │   └── settings.py    # Configuración con pydantic-settings
│   │   ├── core/
│   │   │   ├── exceptions.py  # Excepciones del dominio
│   │   │   └── logger.py      # Logging estructurado
│   │   ├── models/
│   │   │   └── token_analysis.py  # Modelos Pydantic
│   │   ├── services/
│   │   │   ├── token_service.py       # Conteo de tokens (tiktoken)
│   │   │   └── translation_service.py # Traducción (googletrans)
│   │   ├── api/
│   │   │   └── routes.py      # Endpoints REST
│   │   └── utils/
│   │       └── validators.py  # Validación de entrada
│   ├── tests/                 # Tests automatizados
│   ├── requirements.txt
│   └── pytest.ini
│
├── web/                        # SPA Frontend (React 19 + TypeScript + Vite)
│   ├── src/
│   │   ├── App.tsx            # Componente principal
│   │   ├── main.tsx           # Punto de entrada React
│   │   ├── types.ts           # Tipos TypeScript
│   │   ├── store/
│   │   │   └── useStore.ts    # Estado global (Zustand)
│   │   ├── lib/
│   │   │   ├── api.ts         # Cliente API (fetch)
│   │   │   └── utils.ts       # Utilidades (estimación de tokens, formato)
│   │   └── components/
│   │       ├── TopBar.tsx
│   │       ├── PromptInput.tsx
│   │       ├── OptimizeProgress.tsx
│   │       ├── ResultCard.tsx
│   │       ├── ComparisonTable.tsx
│   │       ├── SavingsBar.tsx
│   │       ├── HistorySidebar.tsx
│   │       └── ThemeToggle.tsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.ts         # Proxy /api → localhost:8000
│
└── README.md
```

### 3.2 Diagrama de Flujo de Datos

```
┌─────────────────────────────────────────────────────────────────┐
│                      FRONTEND (React + Vite)                      │
│  ┌─────────────┐   ┌──────────────────┐   ┌─────────────────┐  │
│  │ PromptInput  │──▶│  OptimizeProgress │──▶│   ResultCard    │  │
│  │ (escribe ES) │   │  (pasos animados) │   │  (winner + cost)│  │
│  └─────────────┘   └──────────────────┘   └─────────────────┘  │
│         │                    │                     │            │
│         ▼                    ▼                     ▼            │
│  ┌─────────────┐   ┌──────────────────┐   ┌─────────────────┐  │
│  │ HistorySidebar│  │  ComparisonTable  │   │  SavingsBar     │  │
│  │ (últimos 50) │  │  (ES vs EN)       │   │  (ahorro %)     │  │
│  └─────────────┘   └──────────────────┘   └─────────────────┘  │
│                                                                 │
│  POST /api/optimize  ←─────────────────────────────────────────▶│
│  GET  /api/health                                          │    │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      BACKEND (FastAPI)                           │
│                                                                 │
│  ┌──────────────┐  ┌──────────────────┐  ┌──────────────────┐  │
│  │  validators   │→ │  TokenAnalyzer   │→ │  TokenAnalysis   │  │
│  │  (clean text) │  │  (tiktoken o200k)│  │  (ES tokens)     │  │
│  └──────────────┘  └──────────────────┘  └──────────────────┘  │
│                              │                                  │
│                              ▼                                  │
│  ┌──────────────────┐  ┌──────────────────┐  ┌────────────────┐  │
│  │  Translator       │→ │  TokenAnalyzer   │  │  Comparison    │  │
│  │  (googletrans)    │  │  (tiktoken o200k)│  │  Result        │  │
│  └──────────────────┘  └──────────────────┘  │  (winner, cost)│  │
│                                               └────────────────┘  │
│  POST /api/optimize                                              │
│  GET  /api/health                                                │
│  GET  /  → TokenSaver API                                       │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    EXTERNOS                                      │
│  • googletrans (traducción gratuita, sin API key)               │
│  • tiktoken (conteo de tokens oficial de OpenAI)                │
│  • Modelo LLM (GPT-5, Claude, Gemini) → factura por tokens     │
└─────────────────────────────────────────────────────────────────┘
```

---

## 4. Stack Tecnológico

### Backend
| Tecnología | Versión | Uso |
|---|---|---|
| Python | 3.12 | Lenguaje principal |
| FastAPI | ≥0.115 | Framework API REST (async, tipado) |
| uvicorn | ≥0.32 | Servidor ASGI |
| Pydantic | ≥2.9 | Validación de datos + settings |
| pydantic-settings | ≥2.5 | Configuración con variables de entorno |
| tiktoken | ≥0.8 | Conteo de tokens (encoding o200k_base) |
| googletrans | 4.0.0-rc1 | Traducción gratuita (sin API key) |
| h2 | ≥4.0 | Soporte HTTP/2 para googletrans |
| httpx | ≥0.27 | Cliente HTTP (FastAPI TestClient) |
| pytest | ≥8.3 | Framework de testing |

### Frontend
| Tecnología | Versión | Uso |
|---|---|---|
| React | 19 | Librería de UI |
| TypeScript | — | Tipado estático |
| Vite | — | Build tool y dev server |
| Tailwind CSS v4 | — | Estilos utility-first |
| Framer Motion | — | Animaciones |
| Zustand | — | Gestión de estado global |
| Lucide React | — | Iconos |

---

## 5. Módulos del Backend — Detalle

### 5.1 `app/config/settings.py`
Configuración central de la aplicación, sobrecargable con variables de entorno (`.env`):

| Variable | Default | Descripción |
|---|---|---|
| `app_name` | TokenSaver API | Nombre del servicio |
| `encoding_name` | o200k_base | Encoding de tiktoken |
| `destination_language` | en | Idioma de traducción |
| `max_text_length` | 4000 | Límite de caracteres |
| `input_price_per_million` | 5.0 | Precio por 1M tokens de entrada (USD) |
| `output_price_per_million` | 15.0 | Precio por 1M tokens de salida (USD) |
| `cors_origins` | localhost:5173 | Orígenes permitidos |

### 5.2 `app/services/token_service.py` — `TokenAnalyzer`
- Usa `tiktoken` con encoding `o200k_base` (GPT-4o).
- Método `analyze(text, language)` → retorna `TokenAnalysis` con el conteo exacto de tokens.
- Lazy initialization del encoder (se crea solo cuando se necesita).
- Manejo de errores con excepciones personalizadas.

### 5.3 `app/services/translation_service.py` — `TranslationService`
- Usa `googletrans` (gratuito, sin API key).
- Lazy initialization del traductor.
- Traducción al idioma destino configurado (por defecto inglés).
- Manejo de errores con excepciones personalizadas.

### 5.4 `app/api/routes.py` — Endpoints

**`GET /api/health`**
- Retorna estado del servicio y versión.

**`POST /api/optimize`**
- Body: `{ "text": "string" }`
- Flujo interno:
  1. Valida el texto de entrada (no vacío, ≤4000 chars)
  2. Cuenta tokens del original en español
  3. Traduce el texto al inglés
  4. Cuenta tokens de la traducción
  5. Selecciona la versión con menos tokens (`winner`)
  6. Calcula ahorro de tokens, porcentaje y costo estimado
  7. Retorna `ComparisonResult`

### 5.5 `app/models/token_analysis.py` — Modelos Pydantic

```
TokenAnalysis       → language, text, token_count
OptimizeRequest     → text (min_length=1)
ComparisonResult    → original, translated, winner, savings_percent, tokens_saved, original_cost, winner_cost, cost_saved
```

### 5.6 `app/core/exceptions.py` — Excepciones del Dominio

| Excepción | Cuándo se lanza |
|---|---|
| `TokenSaverError` | Error base del dominio |
| `TokenizationError` | Fallo al contar tokens |
| `TranslationServiceError` | Fallo al traducir |
| `ValidationError` | Entrada inválida (vacía o muy larga) |

---

## 6. Flujo de Optimización (Paso a Paso)

```
1. USUARIO escribe un prompt en español
   "Deseo solicitar la reprogramación de mi cita médica con el cardiólogo"

2. FRONTEND envía POST /api/optimize
   { "text": "Deseo solicitar la reprogramación de mi cita médica con el cardiólogo" }

3. BACKEND:
   a) VALIDA: texto no vacío, ≤4000 caracteres ✓
   b) TOKENIZA ES: tiktoken → 18 tokens
   c) TRADUCE AL INGLÉS: googletrans → "I wish to request the rescheduling of my medical appointment with the cardiologist"
   d) TOKENIZA EN: tiktoken → 14 tokens
   e) COMPARA: EN (14) < ES (18) → winner = EN
   f) CALCULA:
      - tokens_saved = 4
      - savings_percent = 22.2%
      - original_cost = $0.00009 (18 × $5.0 / 1M)
      - winner_cost = $0.00007 (14 × $5.0 / 1M)
      - cost_saved = $0.00002

4. BACKEND retorna ComparisonResult JSON

5. FRONTEND muestra:
   - 🏆 Best Result (Inglés, 14 tokens)
   - 📊 Savings bar: 22.2%
   - 💰 Costo: $0.00009 → $0.00007
   - 📋 Botón Copy
   - 🔎 Compare languages (desplegable)
```

---

## 7. Frontend — Componentes Clave

### `PromptInput.tsx`
- Textarea para escribir el prompt.
- Estimador de tokens en tiempo real (🇪🇸 ~N tokens).
- Botón "Optimizar" con estado de carga.

### `OptimizeProgress.tsx`
- Barra de pasos animados:
  1. Analizando idioma…
  2. Traduciendo…
  3. Comprimiendo…
  4. Comparando…
  5. Seleccionando mejor versión…

### `ResultCard.tsx`
- Muestra el **ganador** (versión con menos tokens).
- Barra de ahorro animada (`SavingsBar`).
- Tokens ahorrados y costo estimado.
- Botón **Copy** con animación "✓ Copiado".

### `ComparisonTable.tsx`
- Desplegable "Compare languages".
- Muestra ambas versiones (ES vs EN) lado a lado.
- Marca la versión ganadora con "Best Choice".

### `SavingsBar.tsx`
- Barra de progreso animada con gradiente.
- Porcentaje de ahorro en texto.

### `HistorySidebar.tsx`
- Historial lateral (últimos 50 prompts).
- Muestra snippet + tokens + hora.

### `TopBar.tsx`
- Header fijo con logo y nombre.
- Indicador de estado de API.
- Selector de modelos (GPT-5, Claude, Gemini) — placeholder para futuro.
- Toggle de tema (día/noche).

### `ThemeToggle.tsx`
- Toggle animado día/noche con transición de 300ms.

### Estado Global (`useStore.ts` — Zustand)
- `theme`: 'dark' | 'light'
- `text`: prompt actual
- `status`: 'idle' | 'loading' | 'done' | 'error'
- `result`: último `ComparisonResult`
- `history`: últimos 50 resultados
- `optimize()`: llamada asíncrona a la API

---

## 8. API REST — Endpoints

### `GET /api/health`
```json
{
  "status": "ok",
  "app": "TokenSaver API",
  "version": "1.0.0"
}
```

### `POST /api/optimize`
**Request:**
```json
{ "text": "Deseo solicitar la reprogramación de mi cita médica" }
```

**Response (200):**
```json
{
  "original": {
    "language": "Español",
    "text": "Deseo solicitar la reprogramación de mi cita médica",
    "token_count": 12
  },
  "translated": {
    "language": "Inglés",
    "text": "I wish to request the rescheduling of my medical appointment",
    "token_count": 9
  },
  "winner": {
    "language": "Inglés",
    "text": "I wish to request the rescheduling of my medical appointment",
    "token_count": 9
  },
  "savings_percent": 25.0,
  "tokens_saved": 3,
  "original_cost": 0.00006,
  "winner_cost": 0.000045,
  "cost_saved": 0.000015
}
```

### Errores:
| Código | Situación |
|---|---|
| 422 | Texto vacío o demasiado largo |
| 502 | Error de traducción o tokenización |

---

## 9. Tests Automatizados

### `tests/test_api.py`
| Test | Qué verifica |
|---|---|
| `test_health` | Endpoint `/api/health` retorna 200 y status "ok" |
| `test_optimize_picks_cheapest` | Con mock de traducción, selecciona la versión con menos tokens |
| `test_optimize_rejects_blank` | Texto vacío retorna 422 |
| `test_optimize_requires_text` | Sin body retorna 422 |

### `tests/test_token_service.py`
| Test | Qué verifica |
|---|---|
| `test_token_count_es` | Cuenta tokens en español correctamente |
| `test_token_count_empty` | Texto vacío retorna 0 tokens |
| `test_invalid_encoding` | Encoding inválido lanza `TokenizationError` |

### Ejecutar tests:
```bash
cd backend
python -m pytest
```

---

## 10. Conceptos de IA que se Aplican

### 10.1 Tokenización
- Los LLMs no procesan texto como humanos. Lo dividen en **tokens** (subpalabras).
- El encoding `o200k_base` es el oficial de GPT-4o.
- El español genera más tokens que el inglés para el mismo contenido semántico.
- **Impacto directo en costos**: cada token tiene un precio (input: $5/M, output: $15/M).

### 10.2 Arbitraje de Idiomas
- La misma idea expresada en dos idiomas tiene diferente costo de tokenización.
- El inglés es más conciso → menos tokens → menor costo.
- TokenSaver automatiza la decisión de qué idioma usar.

### 10.3 Traducción Automática
- Se usa `googletrans` (gratuito, sin API key) para la traducción ES→EN.
- En producción, se podría usar DeepL API o Google Cloud Translation para mayor precisión.

### 10.4 Optimización de Prompts (Prompt Engineering)
- Reducir tokens = reducir costos = hacer más eficiente el uso de LLMs.
- Esta herramienta es una forma de **optimización de prompts a nivel de infraestructura**.

---

## 11. Puesta en Marcha Local

### Backend (puerto 8000)
```bash
cd /home/Coder/Escritorio/sebas/System_1/system_1/backend
source ../../venv/bin/activate
pip install -r requirements.txt
pip install --no-deps googletrans==4.0.0-rc1
uvicorn app.main:app --reload
```

### Frontend (puerto 5173)
```bash
cd /home/Coder/Escritorio/sebas/System_1/system_1/web
npm install
npm run dev
```

### Acceder
- Frontend: `http://localhost:5173`
- API docs: `http://localhost:8000/docs`
- Health: `http://localhost:8000/api/health`

---

## 12. Diagrama de Decisión (Para la Sustentación)

```
¿Por qué importa la tokenización?
│
├─ Los LLMs cobran por tokens
│  ├─ Input: $5 por 1M tokens
│  └─ Output: $15 por 1M tokens
│
├─ El español genera más tokens que el inglés
│  ├─ Mismo significado → ~22 tokens (ES) vs ~14 tokens (EN)
│  └─ Diferencia: ~36% más tokens en español
│
├─ A escala:
│  ├─ 1,000 prompts/día × 8 tokens ahorrados = 8,000 tokens/día
│  ├─ 8,000 × $5/M = $0.04/día ahorrados
│  ├─ $0.04 × 30 = $1.20/mes
│  └─ $1.20 × 12 = $14.40/año (solo en input)
│
└─ TokenSaver automatiza esta decisión:
   ├─ Traduce automáticamente
   ├─ Compara token counts
   ├─ Selecciona la versión más barata
   └─ La devuelve lista para copiar
```

---

## 13. Preguntas Probables en la Sustentación

### P1: ¿Por qué googletrans y no una API de pago?
Porque googletrans es gratuito y no requiere API key. Para un MVP y para demostración es suficiente. En producción se migraría a una API profesional (DeepL, Google Cloud Translation) para mayor fiabilidad y precisión.

### P2: ¿Qué pasa si la traducción al inglés genera más tokens que el original?
El sistema selecciona la versión con menos tokens automáticamente. Si el español ya es más corto en tokens, se queda con el español. El `winner` siempre es el ganador independientemente del idioma.

### P3: ¿Cómo se calcula el costo estimado?
```
costo = (token_count / 1,000,000) × precio_por_millon
```
El precio por defecto es $5.00 USD por millón de tokens de entrada (configurable en `.env`).

### P4: ¿Por qué se usa `tiktoken` y no otro contador?
Porque `tiktoken` es el tokenizer oficial de OpenAI. Usa el mismo algoritmo que GPT-4o, por lo que el conteo es preciso y refleja lo que realmente cobrará la API.

### P5: ¿Qué es el encoding `o200k_base`?
Es el tokenizer de GPT-4o. Divide el texto en subpalabras (tokens) de forma diferente al español que al inglés, porque fue entrenado con datos mayoritariamente en inglés.

### P6: ¿Por qué el frontend usa Vite y no Webpack?
Vite es más rápido en desarrollo (HMR instantáneo), tiene mejor DX (Experience de Desarrollo), y es el estándar actual para proyectos React con TypeScript.

### P7: ¿Cómo funciona el estado global con Zustand?
Zustand es una librería de estado minimalista. En este proyecto almacena: tema, texto del prompt, estado de la operación, resultado de la comparación, e historial. Es más simple que Redux y no requiere providers ni boilerplate.

### P8: ¿Qué es CORS y por qué se configura?
CORS (Cross-Origin Resource Sharing) permite que el frontend en `localhost:5173` haga peticiones al backend en `localhost:8000`. Sin esta configuración, el navegador bloquearía las peticiones por seguridad.

### P9: ¿Cómo se podría mejorar la precisión de la traducción?
Usando una API profesional como DeepL o Google Cloud Translation, que ofrecen mejor calidad y más idiomas. También se podría agregar un modelo de IA para evaluar si la traducción preserva el significado del prompt original.

### P10: ¿Qué es el monorepo y por qué se eligió esta estructura?
Un monorepo es un repositorio que contiene múltiples proyectos relacionados (backend + frontend). Se eligió porque:
- Facilita el desarrollo compartido (mismo commit, mismo PR).
- El backend y frontend son parte del mismo sistema.
- Simplifica la configuración de CI/CD y tests.

---

## 14. Resumen Ejecutivo (30 segundos)

> "TokenSaver es una herramienta que optimiza el costo de usar LLMs. Cuando un usuario escribe un prompt en español, la herramienta lo traduce automáticamente al inglés, compara cuántos tokens consume cada versión, y devuelve la más barata lista para copiar. El backend es una API REST con FastAPI que usa tiktoken para contar tokens y googletrans para traducir. El frontend es una SPA en React con TypeScript que muestra el resultado con animaciones, barra de ahorro e historial. El usuario no decide qué versión usar: la herramienta decide por él, ahorrando hasta un 36% en costos de API."

---

## 15. Checklist Pre-Sustentación

- [ ] El backend arranca: `uvicorn app.main:app --reload`
- [ ] El frontend arranca: `npm run dev` en `system_1/web/`
- [ ] La UI carga en `http://localhost:5173`
- [ ] Se puede escribir un prompt y pulsar "Optimizar"
- [ ] Se ve el resultado con el ganador, ahorro y costo
- [ ] Se puede desplegar "Compare languages"
- [ ] El historial lateral funciona
- [ ] El tema día/noche cambia correctamente
- [ ] Los tests pasan: `python -m pytest` en backend
- [ ] La API Swagger funciona en `http://localhost:8000/docs`
- [ ] Se conoce la respuesta a las 10 preguntas probables
- [ ] Se puede explicar el flujo completo de optimización

---

*Documento preparado para la sustentación de TokenSaver (System_1).*