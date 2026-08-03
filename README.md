# TokenSaver · Smart Prompt Compression ✂️

> Copia tu prompt, pulsa **Optimizar** y obtén automáticamente la versión que consume **menos tokens** para copiar.

**TokenSaver** convierte tu prompt al idioma más barato (español ↔ inglés), mide los tokens de cada versión y te devuelve **solo el ganador**, con su porcentaje de ahorro y el coste estimado de API. El usuario no decide: la herramienta decide por él.

---

## Características

- 🧠 **Decisión automática**: compara el prompt original (ES) con su traducción (EN) y selecciona la versión con menos tokens.
- 🇪🇸 → 🇺🇸 Traducción en vivo vía **googletrans** (gratuita, sin API key).
- 🧮 Conteo real de tokens con `tiktoken` (encoding **`o200k_base`**).
- 💰 **Ahorro visual** con barra de progreso animada, % de ahorro, tokens ahorrados y coste estimado de API.
- 📋 Botón **Copy** elegante con confirmación "✓ Copiado".
- 🔎 **Compare languages** desplegable para inspeccionar español vs inglés y ver el "Best Choice".
- 🌙☀️ **Modo día/noche** con transición animada (300 ms).
- 🕘 **Historial** lateral tipo ChatGPT con prompts y conteo de tokens.
- 🏗 Arquitectura limpia lista para evolucionar: FastAPI + React + Docker.

---

## Arquitectura (monorepo)

```
system_1/
│
├── backend/                # API REST (FastAPI)
│   ├── app/
│   │   ├── main.py         # Instancia FastAPI + CORS + routers
│   │   ├── config/         # settings.py (pydantic-settings + .env)
│   │   ├── core/           # logger.py, exceptions.py
│   │   ├── models/         # token_analysis.py (Pydantic)
│   │   ├── services/       # token_service.py, translation_service.py
│   │   ├── api/            # routes.py
│   │   └── utils/          # validators.py
│   ├── tests/
│   ├── requirements.txt
│   ├── pytest.ini
│   └── .env
│
├── web/                    # SPA (React 19 + TypeScript + Vite + Tailwind v4)
│   ├── src/
│   │   ├── components/     # TopBar, Sidebar, Input, Progress, Result, Comparison…
│   │   ├── store/          # useStore.ts (Zustand)
│   │   ├── lib/            # api.ts, utils.ts
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.ts      # proxy /api → localhost:8000
│
└── README.md
```

![Stack](https://img.shields.io/badge/Backend-FastAPI-2563EB) ![Stack](https://img.shields.io/badge/Frontend-React%2019-38BDF8) ![Stack](https://img.shields.io/badge/Styling-Tailwind%20v4-0EA5E9)

---

## Requisitos

- Python **3.11+** (probado en 3.14)
- Node **20+**

---

## 🚀 Puesta en marcha

### 1 · Backend (puerto `8000`)

```bash
cd backend
python -m venv .venv

# Windows
.venv\Scripts\activate
# macOS/Linux
source .venv/bin/activate

pip install -r requirements.txt
pip install --no-deps googletrans==4.0.0-rc1   # por el conflicto con httpx (ver requirements.txt)

uvicorn app.main:app --reload
```

> ⚠️ **Nota googletrans:** fija `httpx==0.13.3`, incompatible con FastAPI. Por eso se instala con `--no-deps`. Ya viene incluido `h2` en `requirements.txt` (lo necesita para HTTP/2).

### 2 · Frontend (puerto `5173`)

```bash
cd web
npm install
npm run dev
```

Abre `http://localhost:5173`. El dev server **proxea** `/api` → `http://localhost:8000`, así que no necesitas tocar CORS para desarrollo.

---

## 🔌 API REST

| Método | Endpoint         | Descripción                                        |
| ------ | ---------------- | -------------------------------------------------- |
| `GET`  | `/api/health`    | Estado y versión del servicio.                     |
| `GET`  | `/`              | Info raíz + enlace a `/docs` (Swagger).            |
| `POST` | `/api/optimize`  | Body `{ "text": "…" }` → resultado de optimización.|

`POST /api/optimize` devuelve:

```json
{
  "original":   { "language": "Español", "text": "…", "token_count": 22 },
  "translated": { "language": "Inglés",  "text": "…", "token_count": 15 },
  "winner":     { "language": "Inglés",  "text": "…", "token_count": 15 },
  "savings_percent": 31.8,
  "tokens_saved": 7,
  "original_cost": 0.00011,
  "winner_cost": 7.5e-05,
  "cost_saved": 3.5e-05
}
```

`winner` es la versión con menos tokens. Documentación interactiva en `http://localhost:8000/docs`.

---

## ⚙️ Variables de entorno (`backend/.env`)

| Variable                    | Default     | Descripción                                  |
| --------------------------- | ----------- | --------------------------------------------- |
| `ENCODING_NAME`             | `o200k_base`| Encoding de tiktoken usado.                    |
| `DESTINATION_LANGUAGE`      | `en`        | Idioma destino de traducción.                  |
| `MAX_TEXT_LENGTH`           | `4000`      | Límite de caracteres por prompt.               |
| `INPUT_PRICE_PER_MILLION`   | `5.0`       | Precio por 1M tokens de entrada (USD).         |
| `OUTPUT_PRICE_PER_MILLION`  | `15.0`      | Precio por 1M tokens de salida (USD).          |
| `CORS_ORIGINS`              | `[…]5173`   | Orígenes permitidos (JSON array).              |

---

## 🎨 Paleta (modo día/noche)

**Dark**
- Background `#08111F` · Surface `#101C2E` · Card `#16263D`
- Primary `#2563EB` / Hover `#3B82F6` · Accent `#38BDF8`
- Success `#10B981` · Warning `#F59E0B` · Danger `#EF4444`
- Text `#F8FAFC` · Secondary `#94A3B8`

**Light**
- Background `#F8FAFC` · Surface `#FFFFFF` · Card `#EEF4FF`
- Primary `#2563EB` · Accent `#0EA5E9`
- Text `#0F172A` · Secondary `#475569`

Los tokens se definen como variables de Tailwind v4 en `web/src/index.css` y se aplican con el variante `dark:`.

---

## 🧪 Tests

```bash
cd backend
.venv\Scripts\python -m pytest
```

Cubre: conteo de tokens (`o200k_base`, errores de encoding), selección del ganador, validación de entrada y health. Los tests de traducción usan un **mock** para no depender de red.

```bash
cd web
npm run build    # type-check + build de producción
```

---

## ✅ Flujo de la UX

```
Prompt original  →  🇪🇸 tokenizar  →  🇺🇸 traducir  →  Comparar  →  Seleccionar el más barato  →  Solo el ganador
```

1. Escribes tu prompt. Se muestra un estimador de tokens (🇪🇸 ~N).
2. Pulsas **Optimizar**: animación de pasos (*Analizando → Traduciendo → Comprimiendo → Comparando → Seleccionando mejor versión*).
3. Aparece el **Best Result** (idioma, tokens, barra de ahorro %, tokens ahorrados, coste API) con su botón **Copy**.
4. Opcionalmente despliegas **Compare languages** para ver ambas versiones.

El usuario nunca decide: recibe directamente la versión más barata lista para copiar.

---

## 🗺 Roadmap

- [ ] **Multi-modelo** (GPT-5 / Claude / Gemini) con encoding y precio por cada modelo.
- [ ] Traducción con **API real** (DeepL / Google Cloud) para costes reales y fidelidad.
- [ ] Estimador de tokens **cliente** (WASM tiktoken) en el textarea.
- [ ] Persistencia real del historial.
- [ ] **Monaco Editor** para editar prompts tipo IDE.
- [ ] **Dockerfile + docker-compose** para backend y web.
- [ ] Despliegue CI/CD.

---

> Hecho con ⚡ para no gastar tokens de más.