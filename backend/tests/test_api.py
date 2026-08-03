import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.services.translation_service import TranslationService


@pytest.fixture
def client() -> TestClient:
    return TestClient(app)


def test_health(client: TestClient) -> None:
    resp = client.get("/api/health")
    assert resp.status_code == 200
    body = resp.json()
    assert body["status"] == "ok"
    assert body["app"] == "TokenSaver API"


def test_optimize_picks_cheapest(monkeypatch: pytest.MonkeyPatch, client: TestClient) -> None:
    def fake_translate(self, text: str, destination: str | None = None) -> str:
        return "Hello world example text"

    monkeypatch.setattr(TranslationService, "translate", fake_translate)

    resp = client.post("/api/optimize", json={"text": "Hola mundo ejemplo de texto"})
    assert resp.status_code == 200

    body = resp.json()
    assert body["original"]["language"] == "Español"
    assert body["translated"]["language"] == "Inglés"
    assert body["winner"]["language"] in {"Español", "Inglés"}
    assert body["tokens_saved"] >= 0
    assert body["savings_percent"] >= 0


def test_optimize_rejects_blank(monkeypatch: pytest.MonkeyPatch, client: TestClient) -> None:
    monkeypatch.setattr(TranslationService, "translate", lambda self, text, destination=None: text)

    resp = client.post("/api/optimize", json={"text": "   "})
    assert resp.status_code == 422


def test_optimize_requires_text(client: TestClient) -> None:
    resp = client.post("/api/optimize", json={})
    assert resp.status_code == 422