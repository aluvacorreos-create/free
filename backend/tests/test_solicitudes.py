import os
import pytest
import requests

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', 'https://window-visualizer-1.preview.emergentagent.com').rstrip('/')
API = f"{BASE_URL}/api"


def test_root():
    r = requests.get(f"{API}/")
    assert r.status_code == 200
    assert "message" in r.json()


def test_crear_solicitud_ok():
    data = {
        "nombre": "TEST_Juan",
        "telefono": "221-123-4567",
        "email": "TEST_juan@example.com",
        "tipo_trabajo": "ventanas-pvc",
        "descripcion": "2 ventanas corredizas",
        "direccion": "Calle 7 1234",
        "localidad": "La Plata",
        "simulador_config": '{"tipo":"ventana-corrediza"}',
    }
    r = requests.post(f"{API}/solicitudes", data=data)
    assert r.status_code == 200, r.text
    body = r.json()
    assert body["estado"] == "nueva"
    assert body["nombre"] == "TEST_Juan"
    assert body["tipo_trabajo"] == "ventanas-pvc"
    assert "id" in body and len(body["id"]) > 10


def test_crear_solicitud_falta_nombre():
    # whitespace-only nombre passes Form(...) and should hit the manual 400 check
    data = {"nombre": "   ", "telefono": "111", "email": "x@x.com", "tipo_trabajo": "otro"}
    r = requests.post(f"{API}/solicitudes", data=data)
    assert r.status_code in (400, 422)


def test_crear_solicitud_missing_required_field():
    # Falta tipo_trabajo -> FastAPI 422
    data = {"nombre": "TEST_x", "telefono": "111", "email": "x@x.com"}
    r = requests.post(f"{API}/solicitudes", data=data)
    assert r.status_code in (400, 422)


def test_listar_solicitudes_orden_desc():
    r = requests.get(f"{API}/solicitudes")
    assert r.status_code == 200
    items = r.json()
    assert isinstance(items, list)
    if len(items) >= 2:
        assert items[0]["created_at"] >= items[1]["created_at"]
