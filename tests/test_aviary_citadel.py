from fastapi import FastAPI
from fastapi.testclient import TestClient

from apps.api.app.routers.aviary_citadel import router as aviary_citadel_router


def test_aviary_citadel_pillars_and_personas():
    app = FastAPI()
    app.include_router(aviary_citadel_router)
    client = TestClient(app)

    pillars_resp = client.get("/api/v1/citadel/aviary/pillars")
    assert pillars_resp.status_code == 200
    data = pillars_resp.json()
    assert data["total_personas"] > 0
    assert len(data["pillars"]) == 7

    list_resp = client.get("/api/v1/citadel/aviary/personas?pillar=sales&limit=5")
    assert list_resp.status_code == 200
    personas = list_resp.json()["personas"]
    assert len(personas) > 0
    first_id = personas[0]["id"]

    detail_resp = client.get(f"/api/v1/citadel/aviary/personas/{first_id}")
    assert detail_resp.status_code == 200
    assert len(detail_resp.json()["prompt"]) > 0
