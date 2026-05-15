from fastapi import FastAPI, APIRouter, Form, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")


class StatusCheck(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class StatusCheckCreate(BaseModel):
    client_name: str


class Solicitud(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    nombre: str
    telefono: str
    email: str
    tipo_documento: Optional[str] = "DNI"
    dni: Optional[str] = ""
    tipo_trabajo: str
    descripcion: Optional[str] = ""
    direccion: Optional[str] = ""
    localidad: Optional[str] = ""
    simulador_config: Optional[str] = ""
    estado: str = "nueva"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


@api_router.get("/")
async def root():
    return {"message": "Aluva API up"}


@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_obj = StatusCheck(**input.model_dump())
    doc = status_obj.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    await db.status_checks.insert_one(doc)
    return status_obj


@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    status_checks = await db.status_checks.find({}, {"_id": 0}).to_list(1000)
    for check in status_checks:
        if isinstance(check.get('timestamp'), str):
            check['timestamp'] = datetime.fromisoformat(check['timestamp'])
    return status_checks


@api_router.post("/solicitudes", response_model=Solicitud)
async def crear_solicitud(
    nombre: str = Form(...),
    telefono: str = Form(...),
    email: str = Form(...),
    tipo_trabajo: str = Form(...),
    tipo_documento: str = Form("DNI"),
    dni: str = Form(""),
    descripcion: str = Form(""),
    direccion: str = Form(""),
    localidad: str = Form(""),
    simulador_config: str = Form(""),
):
    if not nombre.strip() or not email.strip() or not telefono.strip():
        raise HTTPException(status_code=400, detail="Nombre, email y teléfono son obligatorios.")

    sol = Solicitud(
        nombre=nombre.strip(),
        telefono=telefono.strip(),
        email=email.strip(),
        tipo_documento=tipo_documento,
        dni=dni,
        tipo_trabajo=tipo_trabajo,
        descripcion=descripcion,
        direccion=direccion,
        localidad=localidad,
        simulador_config=simulador_config,
    )
    doc = sol.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.solicitudes.insert_one(doc)
    return sol


@api_router.get("/solicitudes", response_model=List[Solicitud])
async def listar_solicitudes():
    items = await db.solicitudes.find({}, {"_id": 0}).sort("created_at", -1).to_list(500)
    for it in items:
        if isinstance(it.get('created_at'), str):
            it['created_at'] = datetime.fromisoformat(it['created_at'])
    return items


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
