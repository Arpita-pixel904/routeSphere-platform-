-- RouteSphere Logistics Relational Schema + Grounded RAG Knowledge Store
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS vehicles (
  id VARCHAR(20) PRIMARY KEY,
  plate VARCHAR(32) UNIQUE NOT NULL,
  type VARCHAR(64) NOT NULL,
  capacity_kg INTEGER NOT NULL CHECK (capacity_kg > 0),
  status VARCHAR(24) NOT NULL DEFAULT 'AVAILABLE',
  fuel_pct INTEGER NOT NULL DEFAULT 100 CHECK (fuel_pct BETWEEN 0 AND 100),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS drivers (
  id VARCHAR(20) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  license_no VARCHAR(50) UNIQUE NOT NULL,
  phone VARCHAR(25) NOT NULL,
  status VARCHAR(24) NOT NULL DEFAULT 'AVAILABLE',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS routes (
  id VARCHAR(20) PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  distance_km NUMERIC(8,2) NOT NULL,
  estimated_minutes INTEGER NOT NULL,
  waypoints JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TABLE IF NOT EXISTS shipments (
  id VARCHAR(20) PRIMARY KEY,
  tracking_code VARCHAR(32) UNIQUE NOT NULL,
  customer_name VARCHAR(120) NOT NULL,
  origin VARCHAR(140) NOT NULL,
  destination VARCHAR(140) NOT NULL,
  status VARCHAR(24) NOT NULL DEFAULT 'CREATED',
  priority VARCHAR(16) NOT NULL DEFAULT 'NORMAL',
  weight_kg NUMERIC(10,2) NOT NULL CHECK (weight_kg > 0),
  driver_id VARCHAR(20) REFERENCES drivers(id) ON DELETE SET NULL,
  vehicle_id VARCHAR(20) REFERENCES vehicles(id) ON DELETE SET NULL,
  route_id VARCHAR(20) REFERENCES routes(id) ON DELETE SET NULL,
  eta_minutes INTEGER NOT NULL DEFAULT 180,
  delay_reason TEXT,
  pod JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS dispatch_assignments (
  id VARCHAR(20) PRIMARY KEY,
  shipment_id VARCHAR(20) NOT NULL REFERENCES shipments(id) ON DELETE CASCADE,
  driver_id VARCHAR(20) NOT NULL REFERENCES drivers(id),
  vehicle_id VARCHAR(20) NOT NULL REFERENCES vehicles(id),
  route_id VARCHAR(20) REFERENCES routes(id),
  status VARCHAR(24) NOT NULL DEFAULT 'ACTIVE',
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS tracking_events (
  id VARCHAR(20) PRIMARY KEY,
  shipment_id VARCHAR(20) NOT NULL REFERENCES shipments(id) ON DELETE CASCADE,
  lat NUMERIC(9,6) NOT NULL,
  lng NUMERIC(9,6) NOT NULL,
  speed_kmph NUMERIC(6,2) NOT NULL DEFAULT 0,
  location_note VARCHAR(160) NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS maintenance_logs (
  id VARCHAR(20) PRIMARY KEY,
  vehicle_id VARCHAR(20) NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
  issue TEXT NOT NULL,
  severity VARCHAR(16) NOT NULL DEFAULT 'MEDIUM',
  status VARCHAR(24) NOT NULL DEFAULT 'OPEN',
  logged_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS logistics_knowledge_docs (
  doc_id VARCHAR(32) PRIMARY KEY,
  category VARCHAR(48) NOT NULL,
  title VARCHAR(160) NOT NULL,
  content TEXT NOT NULL,
  embedding JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_shipments_status ON shipments(status);
CREATE INDEX IF NOT EXISTS idx_tracking_shipment_time ON tracking_events(shipment_id, recorded_at DESC);