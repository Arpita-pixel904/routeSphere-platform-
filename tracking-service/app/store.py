from datetime import datetime, timezone
from typing import Dict, List, Any


class TelemetryStore:
    def __init__(self) -> None:
        self.reset()

    def reset(self) -> None:
        self.seen_event_ids: set[str] = {"TRK-9001", "TRK-9002"}
        self.events_by_shipment: Dict[str, List[Dict[str, Any]]] = {
            "SHP-1001": [
                {
                    "event_id": "TRK-9001",
                    "shipment_id": "SHP-1001",
                    "vehicle_id": "VEH-101",
                    "lat": 19.0176,
                    "lng": 73.0287,
                    "speed_kmph": 62.0,
                    "location_note": "Panvel Junction",
                    "recorded_at": "2026-12-15T10:50:00+00:00",
                }
            ],
            "SHP-1002": [
                {
                    "event_id": "TRK-9002",
                    "shipment_id": "SHP-1002",
                    "vehicle_id": "VEH-104",
                    "lat": 19.5123,
                    "lng": 74.1982,
                    "speed_kmph": 14.0,
                    "location_note": "Sangamner Bypass",
                    "recorded_at": "2026-12-15T09:15:00+00:00",
                }
            ],
        }
        self.latest_positions: Dict[str, Dict[str, Any]] = {
            "SHP-1001": self.events_by_shipment["SHP-1001"][0].copy(),
            "SHP-1002": self.events_by_shipment["SHP-1002"][0].copy(),
        }
        self.shipment_targets: Dict[str, Dict[str, Any]] = {
            "SHP-1001": {
                "shipment_id": "SHP-1001",
                "customer_name": "Apex Electronics Ltd",
                "destination_name": "Mumbai Port Terminal 2",
                "dest_lat": 18.9490,
                "dest_lng": 72.8446,
                "sla_minutes_remaining": 60,
            },
            "SHP-1002": {
                "shipment_id": "SHP-1002",
                "customer_name": "FreshMart Cold Chain",
                "destination_name": "Pune Hinjewadi Phase 2",
                "dest_lat": 18.5913,
                "dest_lng": 73.7389,
                "sla_minutes_remaining": 90,
            },
            "SHP-1003": {
                "shipment_id": "SHP-1003",
                "customer_name": "Vanguard MedTech",
                "destination_name": "Bengaluru Electronic City",
                "dest_lat": 12.8452,
                "dest_lng": 77.6602,
                "sla_minutes_remaining": 720,
            },
        }


telemetry_store = TelemetryStore()