"use client";

import { useState } from "react";
import { Sparkles, X, Send } from "lucide-react";

export default function AiAssistantDrawer({ isOpen, onClose, shipments }) {
  const [prompt, setPrompt] = useState("");
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "Hello! I am RouteSphere AI. Ask me about delayed shipments, ETA risks, or route optimization.",
    },
  ]);

  if (!isOpen) return null;

  const generateGroundedReply = (query) => {
    const q = query.toLowerCase();
    const delayed = shipments.filter((s) => s.status === "DELAYED");

    if (q.includes("delay") || q.includes("alert") || q.includes("risk")) {
      if (delayed.length === 0) {
        return "All active shipments are currently operating within SLA windows with zero active delay alerts.";
      }
      const details = delayed
        .map((d) => `${d.id} (${d.customerName}): ${d.delayReason} — Current ETA: ${d.eta}`)
        .join("; ");
      return `Delayed Shipment Summary (${delayed.length} active): ${details}. Recommended action: Notify Cold Chain receiving dock and prioritize express corridor bypass.`;
    }

    if (q.includes("eta") || q.includes("status") || q.includes("summary")) {
      return `Fleet Status: ${shipments.length} total shipments tracked. ${
        shipments.filter((s) => s.status === "IN_TRANSIT").length
      } in transit, ${delayed.length} delayed, and ${
        shipments.filter((s) => s.status === "DELIVERED").length
      } delivered.`;
    }

    return `Grounded Telemetry Check: Tracking ${shipments.length} shipments across Maharashtra & South India corridors. Ask about "delayed shipments" or "fleet summary" for live operational insights.`;
  };

  const handleSend = (e) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    const userMsg = { role: "user", text: prompt };
    const aiMsg = { role: "assistant", text: generateGroundedReply(prompt) };
    setMessages((prev) => [...prev, userMsg, aiMsg]);
    setPrompt("");
  };

  return (
    <aside className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-slate-200 bg-white shadow-2xl">
      <div className="flex items-center justify-between border-b border-slate-200 bg-indigo-600 px-4 py-3.5 text-white">
        <div className="flex items-center gap-2 font-semibold">
          <Sparkles className="h-4 w-4" />
          <span>RouteSphere Dispatch Copilot</span>
        </div>
        <button onClick={onClose} aria-label="Close AI Assistant" className="rounded p-1 hover:bg-indigo-500">
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`rounded-xl px-3.5 py-2.5 text-sm ${
              m.role === "user"
                ? "ml-8 bg-blue-600 text-white"
                : "mr-8 border border-slate-200 bg-slate-50 text-slate-800"
            }`}
          >
            {m.text}
          </div>
        ))}
      </div>

      <form onSubmit={handleSend} className="border-t border-slate-200 p-3">
        <div className="flex gap-2">
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Ask about delayed shipments or ETAs..."
            className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-600 focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
      </form>
    </aside>
  );
}