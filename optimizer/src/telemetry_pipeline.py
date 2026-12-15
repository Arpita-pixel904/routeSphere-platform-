from typing import List, Dict, Any


def run_logistics_telemetry_pipeline(raw_events: List[Dict[str, Any]]) -> Dict[str, Any]:
    """
    Cleans, validates, deduplicates, and aggregates raw GPS & shipment telemetry events
    into operational KPIs and AI-ready delay risk summaries.
    """
    seen_event_ids = set()
    valid_events = []
    invalid_records = []

    for record in raw_events:
        event_id = record.get("id")
        shipment_id = record.get("shipment_id")
        lat = record.get("lat")
        lng = record.get("lng")
        speed = record.get("speed_kmph", 0)

        if not event_id or not shipment_id:
            invalid_records.append({"record": record, "error": "MISSING_IDS"})
            continue

        if event_id in seen_event_ids:
            continue

        if lat is None or lng is None or not (-90.0 <= float(lat) <= 90.0) or not (-180.0 <= float(lng) <= 180.0):
            invalid_records.append({"id": event_id, "error": "INVALID_COORDINATES"})
            continue

        if float(speed) < 0 or float(speed) > 180:
            invalid_records.append({"id": event_id, "error": "IMPLAUSIBLE_SPEED"})
            continue

        seen_event_ids.add(event_id)
        valid_events.append(
            {
                "id": event_id,
                "shipment_id": shipment_id,
                "lat": round(float(lat), 6),
                "lng": round(float(lng), 6),
                "speed_kmph": float(speed),
                "location_note": record.get("location_note", "Unknown Checkpoint"),
            }
        )

    # Group by shipment to compute average speed & congestion risk
    by_shipment: Dict[str, List[Dict[str, Any]]] = {}
    for ev in valid_events:
        by_shipment.setdefault(ev["shipment_id"], []).append(ev)

    shipment_summaries = []
    for shp_id, events in by_shipment.items():
        avg_speed = round(sum(e["speed_kmph"] for e in events) / len(events), 2)
        risk_level = "HIGH" if avg_speed < 25.0 else ("MEDIUM" if avg_speed < 45.0 else "LOW")
        shipment_summaries.append(
            {
                "shipment_id": shp_id,
                "event_count": len(events),
                "avg_speed_kmph": avg_speed,
                "latest_location": events[-1]["location_note"],
                "congestion_risk": risk_level,
            }
        )

    return {
        "processed_count": len(valid_events),
        "rejected_count": len(invalid_records),
        "invalid_records": invalid_records,
        "shipment_summaries": shipment_summaries,
    }