from fastapi.testclient import TestClient
from app.main import app
from app.store import telemetry_store

client = TestClient(app)


def setup_function():
    telemetry_store.reset()


def test_health_endpoint():
    res = client.get("/health")
    assert res.status_code == 200
    assert res.json()["status"] == "OK"


def test_ingest_gps_event_updates_latest_position_and_deduplicates():
    payload = {
        "event_id": "TRK-9010",
        "shipment_id": "SHP-1001",
        "vehicle_id": "VEH-101",
        "lat": 18.9850,
        "lng": 72.9310,
        "speed_kmph": 58.5,
        "location_note": "Vashi Creek Bridge",
        "recorded_at": "2026-12-15T11:15:00+00:00",
    }
    res = client.post("/api/v1/telemetry/ingest", json=payload)
    assert res.status_code == 201
    assert res.json()["status"] == "INGESTED"
    assert res.json()["projection_updated"] is True

    # Duplicate event_id should be ignored idempotently
    dup_res = client.post("/api/v1/telemetry/ingest", json=payload)
    assert dup_res.status_code == 201
    assert dup_res.json()["status"] == "DUPLICATE_IGNORED"

    # Latest position reflects Vashi Creek Bridge
    latest_res = client.get("/api/v1/telemetry/shipments/SHP-1001/latest")
    assert latest_res.status_code == 200
    assert latest_res.json()["latest_position"]["location_note"] == "Vashi Creek Bridge"
    assert latest_res.json()["event_count"] == 2


def test_rejects_out_of_bounds_gps_coordinates():
    bad_payload = {
        "event_id": "TRK-BAD-99",
        "shipment_id": "SHP-1001",
        "vehicle_id": "VEH-101",
        "lat": 145.0,
        "lng": 72.93,
        "speed_kmph": 50.0,
        "recorded_at": "2026-12-15T11:20:00+00:00",
    }
    res = client.post("/api/v1/telemetry/ingest", json=bad_payload)
    assert res.status_code == 422


def test_eta_endpoint_and_ai_telemetry_retrieval():
    eta_res = client.get("/api/v1/telemetry/shipments/SHP-1002/eta")
    assert eta_res.status_code == 200
    data = eta_res.json()
    assert data["eta"]["delay_risk"] is True
    assert data["eta"]["remaining_distance_km"] > 100

    ai_res = client.post(
        "/api/v1/ai/retrieve-telemetry",
        json={"query": "Find slow or congested shipments"},
    )
    assert ai_res.status_code == 200
    assert ai_res.json()["matched_count"] == 1
    assert ai_res.json()["telemetry_context"][0]["shipment_id"] == "SHP-1002"