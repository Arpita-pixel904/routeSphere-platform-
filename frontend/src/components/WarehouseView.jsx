"use client";

import { PackageCheck, ArrowRightCircle } from "lucide-react";

export default function WarehouseView({ docks, onReleaseDock }) {
  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900">Warehouse Dock & Manifest Operations</h2>
        <p className="text-sm text-slate-500">
          Manage outbound loading bays, parcel scans, and carrier handoffs.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {docks.map((item) => (
          <div key={item.dock} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-base font-bold text-slate-900">{item.dock}</span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  item.status === "COMPLETED"
                    ? "bg-emerald-100 text-emerald-700"
                    : "bg-amber-100 text-amber-800"
                }`}
              >
                {item.status}
              </span>
            </div>
            <p className="mt-2 text-sm font-medium text-slate-700">
              Shipment: <span className="font-mono">{item.shipmentId}</span>
            </p>
            <p className="text-xs text-slate-500">
              Task: {item.task} • {item.packages} Pallets/Parcels
            </p>

            {item.status !== "COMPLETED" ? (
              <button
                onClick={() => onReleaseDock(item.dock)}
                className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700"
              >
                <ArrowRightCircle className="h-4 w-4" />
                Verify Scan & Release Bay
              </button>
            ) : (
              <div className="mt-4 flex items-center justify-center gap-1.5 rounded-lg bg-emerald-50 py-2 text-xs font-semibold text-emerald-700">
                <PackageCheck className="h-4 w-4" />
                Bay Cleared & Dispatched
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}