export const LOGISTICS_SOP_DOCS = [
  {
    docId: "SOP-COLD-01",
    category: "COLD_CHAIN_SLA",
    title: "Cold Chain Temperature & Delay Escalation Protocol",
    content:
      "Refrigerated (Reefer) shipments must stay between 2°C and 8°C. Any highway delay exceeding 30 minutes triggers a CRITICAL SLA alert and requires immediate dispatcher rerouting or dock pre-cooling notification.",
  },
  {
    docId: "SOP-LOAD-02",
    category: "FLEET_CAPACITY",
    title: "Vehicle Payload & Load Safety Standard",
    content:
      "Total shipment weight must never exceed 100% of rated vehicle capacity. Vehicles flagged under HIGH or CRITICAL maintenance severity are automatically locked from dispatch assignments.",
  },
  {
    docId: "SOP-POD-03",
    category: "DELIVERY_VERIFICATION",
    title: "Proof of Delivery (POD) & Geofence Completion Rule",
    content:
      "A shipment can only transition to DELIVERED once a verified recipient name and cryptographic signature hash are recorded alongside the destination checkpoint.",
  },
  {
    docId: "SOP-CORRIDOR-04",
    category: "ROUTE_CORRIDORS",
    title: "Maharashtra Expressway & NH60 Contingency Corridors",
    content:
      "For Pune-Mumbai corridor congestion near Lonavala, switch to expressway night-slot windows. For Nashik-Pune NH60 Sangamner bypass bottlenecks, dispatchers should notify receiving bays 60 minutes prior to revised ETA.",
  },
];