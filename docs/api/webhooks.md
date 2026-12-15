# RouteSphere Outbound Webhook & Event Contracts

RouteSphere emits idempotent domain events over its internal event bus (`dispatchEventBus`) and webhook subscribers.

## Standard Event Envelope
```json
{
  "id": "EVT-1001",
  "idempotencyKey": "delay-mitigation-WF-102911-SHP-1002",
  "eventType": "SHIPMENT_DELAY_MITIGATED",
  "processedAt": "2026-12-16T00:30:00.000Z",
  "payload": {
    "shipmentId": "SHP-1002",
    "actionTaken": "REROUTED_TO_VEH-108_WITH_DRV-03",
    "appliedSop": "SOP-COLD-01"
  }
}