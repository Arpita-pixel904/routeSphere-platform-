from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, Field


class GpsPingIn(BaseModel):
    event_id: str = Field(..., min_length=3, max_length=64)
    shipment_id: str = Field(..., min_length=3, max_length=32)
    vehicle_id: str = Field(..., min_length=3, max_length=32)
    lat: float = Field(..., ge=-90.0, le=90.0)
    lng: float = Field(..., ge=-180.0, le=180.0)
    speed_kmph: float = Field(..., ge=0.0, le=180.0)
    location_note: str = Field(default="En-route checkpoint", min_length=2, max_length=160)
    recorded_at: datetime


class ShipmentTarget(BaseModel):
    shipment_id: str
    customer_name: str
    destination_name: str
    dest_lat: float
    dest_lng: float
    sla_minutes_remaining: int


class TelemetryRetrievalRequest(BaseModel):
    query: str = Field(..., min_length=2)
    shipment_id: Optional[str] = None