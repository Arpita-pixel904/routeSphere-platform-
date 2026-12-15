"use client";

import { useState } from "react";
import { initialShipments, fleetVehicles, warehouseDocks } from "../data/mockLogistics";
import Navbar from "../components/Navbar";
import DispatcherView from "../components/DispatcherView";
import DriverView from "../components/DriverView";
import WarehouseView from "../components/WarehouseView";
import CustomerTrackView from "../components/CustomerTrackView";
import AiAssistantDrawer from "../components/AiAssistantDrawer";

export default function HomePage() {
  const [activeTab, setActiveTab] = useState("dispatcher");
  const [shipments, setShipments] = useState(initialShipments);
  const [docks, setDocks] = useState(warehouseDocks);
  const [aiOpen, setAiOpen] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const handleReassignDriver = (shipmentId) => {
    setShipments((prev) =>
      prev.map((s) =>
        s.id === shipmentId
          ? {
              ...s,
              vehicleId: "VEH-108",
              status: s.status === "DELAYED" ? "IN_TRANSIT" : s.status,
              delayReason: null,
              eta: "55 mins (Rerouted)",
            }
          : s
      )
    );
    showToast(`Route optimized & reassigned for ${shipmentId}`);
  };

  const handleCompleteDelivery = (shipmentId, podNote) => {
    setShipments((prev) =>
      prev.map((s) =>
        s.id === shipmentId
          ? {
              ...s,
              status: "DELIVERED",
              eta: "Delivered",
              progress: 100,
              delayReason: null,
              checkpoints: [
                ...s.checkpoints,
                { time: "Just Now", location: s.destination, note: `POD: ${podNote}` },
              ],
            }
          : s
      )
    );
    showToast(`Proof of Delivery recorded for ${shipmentId}`);
  };

  const handlePingLocation = (shipmentId) => {
    showToast(`Live GPS telemetry synced for ${shipmentId}`);
  };

  const handleReleaseDock = (dockName) => {
    setDocks((prev) =>
      prev.map((d) => (d.dock === dockName ? { ...d, status: "COMPLETED" } : d))
    );
    showToast(`${dockName} verified and cleared for dispatch`);
  };

  const alertCount = shipments.filter((s) => s.status === "DELAYED").length;

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onToggleAi={() => setAiOpen((prev) => !prev)}
        alertCount={alertCount}
      />

      {toast && (
        <div className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white shadow-lg">
          {toast}
        </div>
      )}

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {activeTab === "dispatcher" && (
          <DispatcherView
            shipments={shipments}
            vehicles={fleetVehicles}
            onReassignDriver={handleReassignDriver}
          />
        )}
        {activeTab === "driver" && (
          <DriverView
            shipments={shipments}
            onCompleteDelivery={handleCompleteDelivery}
            onPingLocation={handlePingLocation}
          />
        )}
        {activeTab === "warehouse" && (
          <WarehouseView docks={docks} onReleaseDock={handleReleaseDock} />
        )}
        {activeTab === "customer" && <CustomerTrackView shipments={shipments} />}
      </main>

      <AiAssistantDrawer
        isOpen={aiOpen}
        onClose={() => setAiOpen(false)}
        shipments={shipments}
      />
    </div>
  );
}