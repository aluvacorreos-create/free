# Aluva — Landing + Simulador de aberturas

Landing page con simulador interactivo de aberturas (PVC/aluminio). El frontend corre standalone; el backend FastAPI + MongoDB es opcional (solo se usa para guardar solicitudes de presupuesto y visitas).

---

## Requisitos

- Node.js 18+ (probado en v22)
- Python 3.10+ (solo si levantás el backend)
- MongoDB (solo si levantás el backend)

---

## Frontend

```bash
cd frontend
cp .env.example .env
# Editá .env y poné la URL de tu backend
npm install --legacy-peer-deps
npm start
```

Abre en `http://localhost:3000`.

> El simulador, el landing y toda la parte visual funcionan **sin backend**. Solo los formularios de contacto necesitan el backend para guardar datos.

---

## Backend (opcional)

```bash
cd backend
cp .env.example .env   # completá MONGO_URL y DB_NAME
pip install -r requirements.txt
uvicorn server:app --reload --port 8001
```

Variables de entorno del backend:

| Variable | Descripción |
|---|---|
| `MONGO_URL` | URI de conexión MongoDB (ej: `mongodb://localhost:27017`) |
| `DB_NAME` | Nombre de la base de datos (ej: `aluva`) |

---

## Vincular frontend con backend existente

1. Editá `frontend/.env`:
   ```
   REACT_APP_BACKEND_URL=https://tu-backend.com
   ```
2. Reiniciá el frontend (`npm start`).

El backend debe exponer:
- `POST /api/solicitudes` — guarda presupuestos y visitas
- `GET /api/solicitudes` — lista solicitudes (panel staff)
- `GET /api/status` — health check

---

## Stack

- **Frontend:** React 19, Tailwind CSS, shadcn/ui, React Router
- **Backend:** FastAPI, Motor (async MongoDB), Pydantic v2
- **Simulador:** SVG fotorrealista con drag & drop, sin dependencias externas
