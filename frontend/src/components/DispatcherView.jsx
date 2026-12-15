"use client";

import { useState } from "react";
import { AlertTriangle, CheckCircle2, Clock, Navigation, Truck } from "lucide-react";

export default function DispatcherView({ shipments, vehicles, onReassignDriver }) {
  const [statusFilter, setStatusFilter] = useState("ALL");

  const filteredShipments =
    statusFilter === "ALL"
      ? shipments
      : shipments.filter((s) => s.status === statusFilter);

  const stats = {
    total: shipments.length,
    inTransit: shipments.filter((s) => s.status === "IN_TRANSIT").length,
    delayed: shipments.filter((s) => s.status === "DELAYED").length,
    delivered: shipments.filter((s) => s.status === "DELIVERED").length,
  };

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium uppercase text-slate-500">Active Fleet</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{vehicles.length} Units</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium uppercase text-blue-600">In Transit</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{stats.inTransit}</p>
        </div>
        <div className="rounded-xl border border-rose-200 bg-rose-50/50 p-4 shadow-sm">
          <p className="text-xs font-medium uppercase text-rose-600">Delayed Alerts</p>
          <p className="mt-1 text-2xl font-bold text-rose-700">{stats.delayed}</p>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 shadow-sm">
          <p className="text-xs font-medium uppercase text-emerald-700">Delivered Today</p>
          <p className="mt-1 text-2xl font-bold text-emerald-800">{stats.delivered}</p>
        </div>
      </div>

      {/* Main Split: Live Corridor Map Visualization + Shipment Board */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Simulated Live GPS Map Board */}
        <div className="rounded-xl border border-slate-200 bg-slate-900 p-5 text-white shadow-sm lg:col-span-1">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-semibold">
              <Navigation className="h-4 w-4 text-sky-400" />
              Live GPS Corridor Radar
            </h2>
            <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-xs text-emerald-300">
              Telemetry Live
            </span>
          </div>

          <div className="mt-4 space-y-3 rounded-lg border border-slate-700 bg-slate-800/80 p-4">
            {shipments.map((shp) => (
              <div
                key={shp.id}
                className="rounded-lg border border-slate-700 bg-slate-900/90 p-3 text-xs"
              >
                <div className="flex items-center justify-between font-semibold">
                  <span className="text-sky-400">{shp.id}</span>
                  <span
                    className={`rounded px-2 py-0.5 ${
                      shp.status === "DELAYED"
                        ? "bg-rose-500/20 text-rose-300"
                        : shp.status === "DELIVERED"
                        ? "bg-emerald-500/20 text-emerald-300"
                        : "bg-amber-500/20 text-amber-300"
                    }`}
                  >
                    {shp.status}
                  </span>
                </div>
                <p className="mt-1 text-slate-300">
                  {shp.origin} → {shp.destination}
                </p>
                <p className="mt-1 font-mono text-[11px] text-slate-400">
                  GPS: {shp.coordinates.lat}°N, {shp.coordinates.lng}°E • ETA: {shp.eta}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Shipment Dispatch Table */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <h2 className="text-base font-bold text-slate-900">Active Shipments & Dispatch</h2>
            <div className="flex flex-wrap gap-1.5">
              {["ALL", "IN_TRANSIT", "DELAYED", "ASSIGNED", "DELIVERED"].map((st) => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                    statusFilter === st
                      ? "bg-slate-900 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 divide-y divide-slate-100">
            {filteredShipments.map((shipment) => (
              <div key={shipment.id} className="py-4 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900">{shipment.id}</span>
                      <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs text-slate-600">
                        {shipment.trackingCode}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          shipment.status === "DELAYED"
                            ? "bg-rose-100 text-rose-700"
                            : shipment.status === "DELIVERED"
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-blue-100 text-blue-700"
                        }`}
                      >
                        {shipment.status === "DELAYED" && <AlertTriangle className="h-3 w-3" />}
                        {shipment.status === "DELIVERED" && <CheckCircle2 className="h-3 w-3" />}
                        {shipment.status === "IN_TRANSIT" && <Clock className="h-3 w-3" />}
                        {shipment.status}
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-medium text-slate-800">
                      {shipment.customerName} ({shipment.weightKg} kg)
                    </p>
                    <p className="text-xs text-slate-500">
                      {shipment.origin} → {shipment.destination}
                    </p>
                    {shipment.delayReason && (
                      <p className="mt-1.5 rounded bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700">
                        Alert: {shipment.delayReason}
                      </p>
                    )}
                  </div>

                  <div className="text-right">
                    <p className="text-xs font-medium text-slate-500">
                      Vehicle: <span className="font-semibold text-slate-800">{shipment.vehicleId}</span>
                    </p>
                    <p className="text-xs text-slate-500">ETA: {shipment.eta}</p>
                    {shipment.status !== "DELIVERED" && (
                      <button
                        onClick={() => onReassignDriver(shipment.id)}
                        className="mt-2 inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        <Truck className="h-3.5 w-3.5" />
                        Optimize / Reassign
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}