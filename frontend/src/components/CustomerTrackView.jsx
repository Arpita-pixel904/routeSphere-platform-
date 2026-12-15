"use client";

import { useState } from "react";
import { Search, CheckCircle2, Clock } from "lucide-react";

export default function CustomerTrackView({ shipments }) {
  const [query, setQuery] = useState("RS-88421-PNQ");

  const matched = shipments.find(
    (s) =>
      s.trackingCode.toLowerCase() === query.trim().toLowerCase() ||
      s.id.toLowerCase() === query.trim().toLowerCase()
  );

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900">Track Your Shipment</h2>
        <p className="text-sm text-slate-500">
          Enter your RouteSphere tracking code (e.g., <code className="font-mono">RS-88421-PNQ</code> or <code className="font-mono">RS-88422-BLR</code>).
        </p>

        <div className="mt-4 flex gap-2">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Enter tracking code..."
            aria-label="Tracking Code"
            className="flex-1 rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none"
          />
          <button
            type="button"
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <Search className="h-4 w-4" />
            Track
          </button>
        </div>
      </div>

      {matched ? (
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
            <div>
              <p className="font-mono text-xs text-slate-500">{matched.trackingCode}</p>
              <h3 className="text-lg font-bold text-slate-900">{matched.customerName}</h3>
            </div>
            <div className="text-right">
              <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-blue-800">
                {matched.status}
              </span>
              <p className="mt-1 text-xs text-slate-500">Estimated Arrival: {matched.eta}</p>
            </div>
          </div>

          <div className="mt-4">
            <div className="mb-1 flex justify-between text-xs font-medium text-slate-600">
              <span>{matched.origin}</span>
              <span>{matched.progress}%</span>
              <span>{matched.destination}</span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-blue-600 transition-all"
                style={{ width: `${matched.progress}%` }}
              />
            </div>
          </div>

          <div className="mt-6 space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Shipment Timeline
            </h4>
            {matched.checkpoints.map((cp, index) => (
              <div key={index} className="flex items-start gap-3">
                {index === matched.checkpoints.length - 1 ? (
                  <Clock className="mt-0.5 h-4 w-4 text-blue-600" />
                ) : (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-600" />
                )}
                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    {cp.location} <span className="text-xs font-normal text-slate-400">({cp.time})</span>
                  </p>
                  <p className="text-xs text-slate-600">{cp.note}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-500">
          No shipment found matching &ldquo;{query}&rdquo;. Verify your tracking ID and try again.
        </div>
      )}
    </div>
  );
}