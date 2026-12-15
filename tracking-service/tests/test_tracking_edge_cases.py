from fastapi.testclient import TestClient
from app.main import app
from app.store import telemetry_store

client = TestClient(app)


def setup_function():
    telemetry_store.reset()


def test_out_of_order_gps_ping_stores_history_without_regressing_latest_projection():
    # SHP-1001 latest timestamp is 2026-12-15T10:50:00+00:00 (Panvel Junction)
    older_ping = {
        "event_id": "TRK-LATE-ARRIVAL-01",
        "shipment_id": "SHP-1001",
        "vehicle_id": "VEH-101",
        "lat": 18.7481,
        "lng": 73.4072,
        "speed_kmph": 64.0,
        "location_note": "Lonavala Ghat (Delayed Packet)",
        "recorded_at": "2026-12-15T09:35:00+00:00",
    }
    res = client.post("/api/v1/telemetry/ingest", json=older_ping)
    assert res.status_code == 201
    assert res.json()["status"] == "INGESTED"
    assert res.json()["projection_updated"] is False

    # Latest position must still remain Panvel Junction
    latest = client.get("/api/v1/telemetry/shipments/SHP-1001/latest").json()
    assert latest["latest_position"]["location_note"] == "Panvel Junction"
    assert latest["event_count"] == 2


def test_impossible_gps_teleportation_speed_is_rejected():
    teleport_ping = {
        "event_id": "TRK-TELEPORT-99",
        "shipment_id": "SHP-1001",
        "vehicle_id": "VEH-101",
        "lat": 28.6139,
        "lng": 77.2090,
        "speed_kmph": 70.0,
        "location_note": "New Delhi",
        "recorded_at": "2026-12-15T11:00:00+00:00",
    }
    res = client.post("/api/v1/telemetry/ingest", json=teleport_ping)
    assert res.status_code == 422
    assert "Impossible GPS coordinate jump" in res.json()["detail"]