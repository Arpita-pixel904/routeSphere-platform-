"use client";

import { useState } from "react";
import { CheckCircle, MapPin, Navigation, ShieldCheck } from "lucide-react";

export default function DriverView({ shipments, onCompleteDelivery, onPingLocation }) {
  const [podNote, setPodNote] = useState("");
  const activeJobs = shipments.filter((s) => s.status !== "DELIVERED");

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900">Driver Route & Delivery Console</h2>
        <p className="text-sm text-slate-500">
          Driver ID: <span className="font-semibold text-slate-800">DRV-01 (Ramesh Kulkarni)</span> • Active Assignments: {activeJobs.length}
        </p>
      </div>

      {activeJobs.map((job) => (
        <div key={job.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="rounded bg-blue-50 px-2 py-0.5 text-xs font-bold text-blue-700">
                {job.id}
              </span>
              <h3 className="mt-1 text-base font-bold text-slate-900">{job.customerName}</h3>
            </div>
            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
              ETA: {job.eta}
            </span>
          </div>

          <div className="mt-3 space-y-1 text-sm text-slate-600">
            <p className="flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-slate-400" />
              <span>Pickup: {job.origin}</span>
            </p>
            <p className="flex items-center gap-1.5 font-medium text-slate-800">
              <Navigation className="h-4 w-4 text-blue-600" />
              <span>Drop-off: {job.destination}</span>
            </p>
          </div>

          <div className="mt-4 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center">
            <input
              type="text"
              placeholder="Receiver name / POD signature note..."
              value={podNote}
              onChange={(e) => setPodNote(e.target.value)}
              className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
            <div className="flex gap-2">
              <button
                onClick={() => onPingLocation(job.id)}
                className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                Ping GPS
              </button>
              <button
                onClick={() => {
                  onCompleteDelivery(job.id, podNote || "Delivered & verified by recipient");
                  setPodNote("");
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                <CheckCircle className="h-4 w-4" />
                Submit POD & Deliver
              </button>
            </div>
          </div>
        </div>
      ))}

      {activeJobs.length === 0 && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-8 text-center">
          <ShieldCheck className="mx-auto h-10 w-10 text-emerald-600" />
          <p className="mt-2 font-semibold text-emerald-900">All assigned deliveries completed!</p>
        </div>
      )}
    </div>
  );
}