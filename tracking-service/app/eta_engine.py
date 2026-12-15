import math


def haversine_km(lat1: float, lng1: float, lat2: float, lng2: float) -> float:
    earth_radius_km = 6371.0
    phi1 = math.radians(lat1)
    phi2 = math.radians(lat2)
    d_phi = math.radians(lat2 - lat1)
    d_lambda = math.radians(lng2 - lng1)

    a = (
        math.sin(d_phi / 2.0) ** 2
        + math.cos(phi1) * math.cos(phi2) * math.sin(d_lambda / 2.0) ** 2
    )
    c = 2.0 * math.atan2(math.sqrt(a), math.sqrt(1.0 - a))
    return round(earth_radius_km * c, 2)


def compute_live_eta(
    current_lat: float,
    current_lng: float,
    dest_lat: float,
    dest_lng: float,
    current_speed_kmph: float,
    sla_minutes_remaining: int = 120,
) -> dict:
    straight_km = haversine_km(current_lat, current_lng, dest_lat, dest_lng)
    remaining_road_km = round(straight_km * 1.22, 2)

    # Blend current telemetry speed with baseline highway speed (48 km/h) to avoid divide-by-zero when stopped
    effective_speed = max(18.0, (current_speed_kmph * 0.6) + (48.0 * 0.4))
    eta_minutes = max(1, round((remaining_road_km / effective_speed) * 60.0))
    delay_risk = eta_minutes > sla_minutes_remaining or current_speed_kmph < 20.0

    return {
        "remaining_distance_km": remaining_road_km,
        "effective_speed_kmph": round(effective_speed, 1),
        "estimated_eta_minutes": eta_minutes,
        "sla_minutes_remaining": sla_minutes_remaining,
        "delay_risk": delay_risk,
    }