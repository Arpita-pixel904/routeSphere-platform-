INSERT INTO vehicles (id, plate, type, capacity_kg, status, fuel_pct) VALUES
  ('VEH-101', 'MH-12-TR-4410', '20ft Box Truck', 3500, 'ACTIVE', 78),
  ('VEH-104', 'MH-15-RF-8821', 'Reefer Van', 2000, 'ACTIVE', 54),
  ('VEH-108', 'MH-14-LG-1904', '32ft Container', 7000, 'AVAILABLE', 92)
ON CONFLICT (id) DO NOTHING;

INSERT INTO drivers (id, name, license_no, phone, status) VALUES
  ('DRV-01', 'Ramesh Kulkarni', 'MH12-2018-9941', '+91-9822011101', 'ON_ROUTE'),
  ('DRV-02', 'Suresh Jadhav', 'MH15-2017-4420', '+91-9822011102', 'ON_ROUTE'),
  ('DRV-03', 'Imran Shaikh', 'MH14-2020-7719', '+91-9822011103', 'AVAILABLE')
ON CONFLICT (id) DO NOTHING;

INSERT INTO routes (id, name, distance_km, estimated_minutes, waypoints) VALUES
  ('RTE-01', 'Pune-Mumbai Expressway Corridor', 158, 165, '["Chakan Hub", "Lonavala Toll", "Panvel Junction", "Mumbai Port T2"]'),
  ('RTE-02', 'Nashik-Pune NH60 Highway', 212, 260, '["Nashik Warehouse", "Sangamner Bypass", "Chakan", "Hinjewadi Phase 2"]')
ON CONFLICT (id) DO NOTHING;

INSERT INTO shipments (id, tracking_code, customer_name, origin, destination, status, priority, weight_kg, driver_id, vehicle_id, route_id, eta_minutes, delay_reason) VALUES
  ('SHP-1001', 'RS-88421-PNQ', 'Apex Electronics Ltd', 'Pune Hub (Chakan)', 'Mumbai Port Terminal 2', 'IN_TRANSIT', 'HIGH', 420, 'DRV-01', 'VEH-101', 'RTE-01', 45, NULL),
  ('SHP-1002', 'RS-88422-BLR', 'FreshMart Cold Chain', 'Nashik Agro Warehouse', 'Pune Hinjewadi Phase 2', 'DELAYED', 'CRITICAL', 890, 'DRV-02', 'VEH-104', 'RTE-02', 110, 'Heavy highway congestion near Sangamner bypass (+35m)'),
  ('SHP-1003', 'RS-88423-DEL', 'Vanguard MedTech', 'Pune Hadapsar Fulfillment', 'Bengaluru Electronic City', 'CREATED', 'HIGH', 310, NULL, NULL, NULL, 680, NULL)
ON CONFLICT (id) DO NOTHING;