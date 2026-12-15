const HUB_DIRECTORY = {
  "pune hub (chakan)": { lat: 18.7557, lng: 73.758, zone: "WEST-MH-01" },
  "mumbai port terminal 2": { lat: 18.949, lng: 72.8446, zone: "WEST-MH-02" },
  "nashik agro warehouse": { lat: 19.9975, lng: 73.7898, zone: "NORTH-MH-01" },
  "pune hinjewadi phase 2": { lat: 18.5913, lng: 73.7389, zone: "WEST-MH-03" },
  "bengaluru electronic city": { lat: 12.8452, lng: 77.6602, zone: "SOUTH-KA-01" },
};

/**
 * Bounded external geocoding call with timeout and graceful fallback.
 */
export async function geocodeLocation(address, { simulateFailure = false, timeoutMs = 500 } = {}) {
  const start = Date.now();

  if (simulateFailure) {
    return {
      source: "DEGRADED_FALLBACK",
      address,
      lat: 18.5204,
      lng: 73.8567,
      zone: "DEFAULT-HUB-FALLBACK",
      warning: "External geocoding sandbox unavailable; returned default regional centroid.",
      latencyMs: Date.now() - start,
    };
  }

  const key = String(address || "").trim().toLowerCase();
  const match = HUB_DIRECTORY[key];

  if (Date.now() - start > timeoutMs) {
    throw new Error("Geocoding sandbox exceeded bounded timeout");
  }

  if (match) {
    return {
      source: "ROUTESPHERE_GEO_SANDBOX",
      address,
      ...match,
      latencyMs: Date.now() - start,
    };
  }

  // Deterministic pseudo-geocode for custom addresses
  const hash = [...key].reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return {
    source: "ROUTESPHERE_GEO_SANDBOX",
    address,
    lat: Number((18.5 + (hash % 150) * 0.01).toFixed(4)),
    lng: Number((73.5 + (hash % 180) * 0.01).toFixed(4)),
    zone: "CUSTOM-CORRIDOR",
    latencyMs: Date.now() - start,
  };
}