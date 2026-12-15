import math


def haversine_km(lat1: float, lng1: float, lat2: float, lng2: float) -> float:
    """Calculate great-circle distance in kilometers between two GPS points."""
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


def estimate_road_trip(
    lat1: float,
    lng1: float,
    lat2: float,
    lng2: float,
    avg_speed_kmph: float = 52.0,
    traffic_multiplier: float = 1.15,
    circuity_factor: float = 1.22,
) -> dict:
    """
    Estimate road distance and travel time using highway circuity and traffic factors.
    """
    if avg_speed_kmph <= 0:
        raise ValueError("Average speed must be positive")
    if traffic_multiplier < 1.0:
        raise ValueError("Traffic multiplier must be >= 1.0")

    straight_km = haversine_km(lat1, lng1, lat2, lng2)
    road_km = round(straight_km * circuity_factor, 2)
    estimated_minutes = max(1, round((road_km / avg_speed_kmph) * 60.0 * traffic_multiplier))

    return {
        "straight_line_km": straight_km,
        "road_distance_km": road_km,
        "estimated_minutes": estimated_minutes,
    }