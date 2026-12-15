"use client";

import { Truck, MapPin, PackageCheck, Search, Sparkles } from "lucide-react";

const TABS = [
  { id: "dispatcher", label: "Dispatcher Control", icon: MapPin },
  { id: "driver", label: "Driver Console", icon: Truck },
  { id: "warehouse", label: "Warehouse Docks", icon: PackageCheck },
  { id: "customer", label: "Customer Tracking", icon: Search },
];

export default function Navbar({ activeTab, setActiveTab, onToggleAi, alertCount }) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white shadow-sm">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 font-bold text-white shadow">
            RS
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-slate-900">RouteSphere</h1>
            <p className="text-xs text-slate-500">Fleet, Dispatch & Telemetry Hub</p>
          </div>
        </div>

        <nav className="flex flex-wrap items-center gap-1.5" aria-label="Workspace Views">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
                  isActive
                    ? "bg-blue-600 text-white shadow-sm"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        <button
          onClick={onToggleAi}
          className="flex items-center gap-2 rounded-lg border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-sm font-semibold text-indigo-700 hover:bg-indigo-100"
        >
          <Sparkles className="h-4 w-4" />
          <span>RouteSphere AI</span>
          {alertCount > 0 && (
            <span className="rounded-full bg-rose-600 px-2 py-0.5 text-xs text-white">
              {alertCount}
            </span>
          )}
        </button>
      </div>
    </header>
  );
}