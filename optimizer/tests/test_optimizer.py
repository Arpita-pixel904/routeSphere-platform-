import unittest
from src.geo_distance import haversine_km, estimate_road_trip
from src.route_optimizer import optimize_dispatch_route
from src.telemetry_pipeline import run_logistics_telemetry_pipeline


class TestRouteSphereOptimizer(unittest.TestCase):
    def test_haversine_and_road_trip_estimation(self):
        # Pune (18.5204, 73.8567) to Mumbai (19.0760, 72.8777)
        dist = haversine_km(18.5204, 73.8567, 19.0760, 72.8777)
        self.assertGreater(dist, 115.0)
        self.assertLess(dist, 130.0)

        trip = estimate_road_trip(18.5204, 73.8567, 19.0760, 72.8777, avg_speed_kmph=60.0)
        self.assertGreater(trip["road_distance_km"], dist)
        self.assertGreater(trip["estimated_minutes"], 120)

    def test_optimize_dispatch_route_respects_capacity_and_windows(self):
        hub = {"lat": 18.7557, "lng": 73.7580}  # Chakan Hub
        vehicle = {"id": "VEH-104", "capacity_kg": 1000}
        stops = [
            {
                "shipment_id": "SHP-1001",
                "lat": 18.7481,
                "lng": 73.4072,  # Lonavala
                "weight_kg": 400,
                "window_end_min": 90,
                "priority": "HIGH",
            },
            {
                "shipment_id": "SHP-1002",
                "lat": 18.9894,
                "lng": 73.1175,  # Panvel
                "weight_kg": 500,
                "window_end_min": 180,
                "priority": "NORMAL",
            },
            {
                "shipment_id": "SHP-OVERLOAD",
                "lat": 19.0760,
                "lng": 72.8777,
                "weight_kg": 450,  # Exceeds remaining 100kg capacity
                "window_end_min": 240,
                "priority": "LOW",
            },
        ]

        plan = optimize_dispatch_route(hub, vehicle, stops)
        self.assertEqual(plan["total_stops"], 2)
        self.assertEqual(plan["total_weight_kg"], 900.0)
        self.assertEqual(plan["capacity_utilization_pct"], 90.0)
        self.assertEqual(len(plan["rejected_stops"]), 1)
        self.assertEqual(plan["rejected_stops"][0]["shipment_id"], "SHP-OVERLOAD")
        self.assertEqual(plan["ordered_stops"][0]["shipment_id"], "SHP-1001")

    def test_telemetry_pipeline_deduplicates_validates_and_scores_congestion(self):
        raw_events = [
            {"id": "TRK-1", "shipment_id": "SHP-1002", "lat": 19.51, "lng": 74.19, "speed_kmph": 15, "location_note": "Sangamner"},
            {"id": "TRK-1", "shipment_id": "SHP-1002", "lat": 19.51, "lng": 74.19, "speed_kmph": 15, "location_note": "Sangamner"},  # duplicate
            {"id": "TRK-2", "shipment_id": "SHP-1002", "lat": 19.45, "lng": 74.15, "speed_kmph": 20, "location_note": "Alephata"},
            {"id": "TRK-BAD", "shipment_id": "SHP-1002", "lat": 195.0, "lng": 74.0, "speed_kmph": 50},  # invalid lat
        ]

        result = run_logistics_telemetry_pipeline(raw_events)
        self.assertEqual(result["processed_count"], 2)
        self.assertEqual(result["rejected_count"], 1)
        self.assertEqual(result["shipment_summaries"][0]["congestion_risk"], "HIGH")
        self.assertEqual(result["shipment_summaries"][0]["avg_speed_kmph"], 17.5)


if __name__ == "__main__":
    unittest.main()