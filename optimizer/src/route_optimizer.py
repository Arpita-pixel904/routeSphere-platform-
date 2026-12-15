from typing import List, Dict, Any
from .geo_distance import estimate_road_trip


def optimize_dispatch_route(
    hub: Dict[str, float],
    vehicle: Dict[str, Any],
    stops: List[Dict[str, Any]],
    avg_speed_kmph: float = 50.0,
    traffic_multiplier: float = 1.15,
) -> Dict[str, Any]:
    """
    Capacity-constrained & delivery-window-aware greedy nearest-neighbor route optimizer.
    Each stop contains:
      - shipment_id (str)
      - lat (float), lng (float)
      - weight_kg (float)
      - window_end_min (int): SLA deadline in minutes from departure
      - priority (str): CRITICAL | HIGH | NORMAL | LOW
    """
    capacity_kg = float(vehicle.get("capacity_kg", 0))
    if capacity_kg <= 0:
        raise ValueError("Vehicle capacity must be positive")

    accepted_stops = []
    rejected_stops = []
    running_weight = 0.0

    # Sort by priority first so critical cargo gets capacity allocation
    priority_rank = {"CRITICAL": 0, "HIGH": 1, "NORMAL": 2, "LOW": 3}
    sorted_candidates = sorted(
        stops, key=lambda s: (priority_rank.get(s.get("priority", "NORMAL"), 2), s.get("window_end_min", 9999))
    )

    for stop in sorted_candidates:
        w = float(stop.get("weight_kg", 0))
        if running_weight + w <= capacity_kg:
            accepted_stops.append(stop)
            running_weight += w
        else:
            rejected_stops.append(
                {
                    "shipment_id": stop["shipment_id"],
                    "reason": "CAPACITY_EXCEEDED",
                    "weight_kg": w,
                }
            )

    # Order accepted stops using nearest-neighbor weighted by urgency window
    unvisited = list(accepted_stops)
    ordered_route = []
    current_lat = float(hub["lat"])
    current_lng = float(hub["lng"])
    elapsed_minutes = 0
    total_distance_km = 0.0
    sla_breaches = []

    while unvisited:
        best_idx = 0
        best_score = float("inf")
        best_leg = None

        for idx, candidate in enumerate(unvisited):
            leg = estimate_road_trip(
                current_lat,
                current_lng,
                float(candidate["lat"]),
                float(candidate["lng"]),
                avg_speed_kmph=avg_speed_kmph,
                traffic_multiplier=traffic_multiplier,
            )
            arrival_min = elapsed_minutes + leg["estimated_minutes"]
            window_end = int(candidate.get("window_end_min", 9999))
            urgency_penalty = max(0, arrival_min - window_end) * 5.0
            score = leg["estimated_minutes"] + urgency_penalty

            if score < best_score:
                best_score = score
                best_idx = idx
                best_leg = leg

        chosen = unvisited.pop(best_idx)
        elapsed_minutes += best_leg["estimated_minutes"]
        total_distance_km = round(total_distance_km + best_leg["road_distance_km"], 2)
        window_end = int(chosen.get("window_end_min", 9999))
        on_time = elapsed_minutes <= window_end

        if not on_time:
            sla_breaches.append(
                {
                    "shipment_id": chosen["shipment_id"],
                    "arrival_min": elapsed_minutes,
                    "window_end_min": window_end,
                    "delay_min": elapsed_minutes - window_end,
                }
            )

        ordered_route.append(
            {
                "sequence": len(ordered_route) + 1,
                "shipment_id": chosen["shipment_id"],
                "leg_distance_km": best_leg["road_distance_km"],
                "leg_minutes": best_leg["estimated_minutes"],
                "cumulative_minutes": elapsed_minutes,
                "window_end_min": window_end,
                "on_time": on_time,
            }
        )

        current_lat = float(chosen["lat"])
        current_lng = float(chosen["lng"])

    utilization_pct = round((running_weight / capacity_kg) * 100.0, 2)

    return {
        "vehicle_id": vehicle.get("id", "VEH-UNKNOWN"),
        "total_stops": len(ordered_route),
        "total_distance_km": total_distance_km,
        "total_duration_minutes": elapsed_minutes,
        "total_weight_kg": round(running_weight, 2),
        "capacity_utilization_pct": utilization_pct,
        "ordered_stops": ordered_route,
        "rejected_stops": rejected_stops,
        "sla_breaches": sla_breaches,
    }