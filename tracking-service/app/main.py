from datetime import datetime, timezone
from fastapi import FastAPI, HTTPException
from .schemas import GpsPingIn, TelemetryRetrievalRequest
from .store import telemetry_store
from .eta_engine import compute_live_eta, haversine_km

app = FastAPI(
    title="RouteSphere FastAPI Tracking & Telemetry Service",
    version="1.0.0",
    description="Real-time GPS ingestion, latest position projection, ETA calculation, and AI telemetry retrieval.",
)


@app.get("/health")
def health_check():
    return {
        "service": "routesphere-tracking-fastapi",
        "status": "OK",
        "tracked_shipments": len(telemetry_store.latest_positions),
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }


@app.post("/api/v1/telemetry/ingest", status_code=201)
def ingest_gps_event(ping: GpsPingIn):
    # 1. Idempotent deduplication check
    if ping.event_id in telemetry_store.seen_event_ids:
        return {
            "status": "DUPLICATE_IGNORED",
            "event_id": ping.event_id,
            "latest_position": telemetry_store.latest_positions.get(ping.shipment_id),
        }

    # 2. Check chronological ordering & impossible GPS teleportation jumps
    current_latest = telemetry_store.latest_positions.get(ping.shipment_id)
    is_newer = True
    if current_latest:
        prev_ts = datetime.fromisoformat(current_latest["recorded_at"])
        if ping.recorded_at < prev_ts:
            is_newer = False
        else:
            delta_hours = (ping.recorded_at - prev_ts).total_seconds() / 3600.0
            if delta_hours > 0:
                jump_km = haversine_km(
                    current_latest["lat"], current_latest["lng"], ping.lat, ping.lng
                )
                if (jump_km / delta_hours) > 250.0:
                    raise HTTPException(
                        status_code=422,
                        detail="Impossible GPS coordinate jump detected (implied speed > 250 km/h)",
                    )

    event_dict = ping.model_dump()
    event_dict["recorded_at"] = ping.recorded_at.isoformat()

    history = telemetry_store.events_by_shipment.setdefault(ping.shipment_id, [])
    telemetry_store.seen_event_ids.add(ping.event_id)
    history.append(event_dict)

    if is_newer:
        telemetry_store.latest_positions[ping.shipment_id] = event_dict

    return {
        "status": "INGESTED",
        "projection_updated": is_newer,
        "event": event_dict,
        "latest_position": telemetry_store.latest_positions[ping.shipment_id],
    }


@app.get("/api/v1/telemetry/shipments/{shipment_id}/latest")
def get_latest_position(shipment_id: str):
    latest = telemetry_store.latest_positions.get(shipment_id)
    if not latest:
        raise HTTPException(status_code=404, detail=f"No telemetry found for shipment {shipment_id}")

    history = telemetry_store.events_by_shipment.get(shipment_id, [])
    return {
        "shipment_id": shipment_id,
        "event_count": len(history),
        "latest_position": latest,
    }


@app.get("/api/v1/telemetry/shipments/{shipment_id}/eta")
def get_shipment_eta(shipment_id: str):
    latest = telemetry_store.latest_positions.get(shipment_id)
    target = telemetry_store.shipment_targets.get(shipment_id)

    if not latest or not target:
        raise HTTPException(
            status_code=404,
            detail=f"Missing live telemetry or destination target for shipment {shipment_id}",
        )

    eta_metrics = compute_live_eta(
        current_lat=latest["lat"],
        current_lng=latest["lng"],
        dest_lat=target["dest_lat"],
        dest_lng=target["dest_lng"],
        current_speed_kmph=latest["speed_kmph"],
        sla_minutes_remaining=target["sla_minutes_remaining"],
    )

    return {
        "shipment_id": shipment_id,
        "customer_name": target["customer_name"],
        "destination_name": target["destination_name"],
        "current_location": latest["location_note"],
        "coordinates": {"lat": latest["lat"], "lng": latest["lng"]},
        "eta": eta_metrics,
    }


@app.post("/api/v1/ai/retrieve-telemetry")
def retrieve_ai_telemetry(req: TelemetryRetrievalRequest):
    q = req.query.lower()
    matched_positions = []

    for shp_id, pos in telemetry_store.latest_positions.items():
        if req.shipment_id and shp_id != req.shipment_id:
            continue
        if (
            req.shipment_id
            or shp_id.lower() in q
            or ("slow" in q or "delay" in q or "congestion" in q)
            and pos["speed_kmph"] < 25.0
            or "all" in q
            or "fleet" in q
        ):
            target = telemetry_store.shipment_targets.get(shp_id, {})
            matched_positions.append(
                {
                    "shipment_id": shp_id,
                    "customer_name": target.get("customer_name", "Unknown"),
                    "location_note": pos["location_note"],
                    "speed_kmph": pos["speed_kmph"],
                    "coordinates": {"lat": pos["lat"], "lng": pos["lng"]},
                    "recorded_at": pos["recorded_at"],
                }
            )

    return {
        "service": "routesphere-tracking-fastapi",
        "query": req.query,
        "matched_count": len(matched_positions),
        "telemetry_context": matched_positions,
    }