"use client";

import { useState } from "react";
import { PhoneMissed, Send, Calendar, DollarSign, Loader2 } from "lucide-react";

const TRADES = ["Salon", "Med Spa", "HVAC", "Plumbing", "Electrical", "Cleaning", "Landscaping", "Auto Repair", "Roofing"];

const inputClass =
  "mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900";

type Msg = { sender: "ai" | "customer"; text: string };
type Booking = { customerName: string; issue: string; address: string; timeWindow: string; estValue: string };

export default function Home() {
  const [businessName, setBusinessName] = useState("");
  const [trade, setTrade] = useState("Salon");
  const [services, setServices] = useState("Haircuts, color, blowouts, facials");
  const [hours, setHours] = useState("Tue-Sat 10am-7pm");

  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [booking, setBooking] = useState<Booking | null>(null);
  const [visibleCount, setVisibleCount] = useState(0);
  const [ringing, setRinging] = useState(false);

  const runDemo = async () => {
    if (!businessName.trim()) return;
    setLoading(true);
    setMessages([]);
    setBooking(null);
    setVisibleCount(0);
    setRinging(true);

    try {
      const res = await fetch("/api/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ businessName, trade, services, hours }),
      });
      const data = await res.json();
      setLoading(false);

      await new Promise((r) => setTimeout(r, 1800));
      setRinging(false);

      setMessages(data.messages);
      for (let i = 1; i <= data.messages.length; i++) {
        setVisibleCount(i);
        await new Promise((r) => setTimeout(r, 900));
      }
      await new Promise((r) => setTimeout(r, 400));
      setBooking(data.booking);
    } catch {
      setLoading(false);
      setRinging(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 py-6 px-4 sm:py-10">
      <div className="max-w-5xl mx-auto flex flex-col md:grid md:grid-cols-[360px_1fr] gap-6 md:gap-8">
        {/* Config panel */}
        <div className="bg-white rounded-2xl border border-zinc-200 p-5 sm:p-6 h-fit space-y-4 order-2 md:order-1">
          <div>
            <h1 className="text-lg font-semibold text-zinc-900">Never miss a client again</h1>
            <p className="text-sm text-zinc-500 mt-1">
              Enter the business info and see exactly what happens the next time a call goes unanswered.
            </p>
          </div>

          <div>
            <label className="text-xs font-medium text-zinc-600">Business name</label>
            <input
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              placeholder="e.g. Bloom Nail Studio"
              className={inputClass}
            />
          </div>

          <div>
            <label className="text-xs font-medium text-zinc-600">Type of business</label>
            <select value={trade} onChange={(e) => setTrade(e.target.value)} className={inputClass}>
              {TRADES.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-medium text-zinc-600">Services</label>
            <input value={services} onChange={(e) => setServices(e.target.value)} className={inputClass} />
          </div>

          <div>
            <label className="text-xs font-medium text-zinc-600">Hours</label>
            <input value={hours} onChange={(e) => setHours(e.target.value)} className={inputClass} />
          </div>

          <button
            onClick={runDemo}
            disabled={loading || !businessName.trim()}
            className="w-full flex items-center justify-center gap-2 rounded-lg bg-zinc-900 text-white py-2.5 text-sm font-medium disabled:opacity-40 hover:bg-zinc-800 transition"
          >
            {loading ? <Loader2 size={16} className="animate-spin" /> : <PhoneMissed size={16} />}
            Simulate a missed call
          </button>
        </div>

        {/* Phone mockup */}
        <div className="flex flex-col items-center order-1 md:order-2">
          <div className="w-full max-w-[320px] rounded-[2rem] border-8 border-zinc-900 bg-white shadow-xl overflow-hidden">
            <div className="bg-zinc-900 text-white text-center py-2 text-xs font-medium truncate px-3">
              {businessName || "Your Business"}
            </div>
            <div className="h-[480px] sm:h-[520px] flex flex-col p-4 gap-2 overflow-y-auto bg-zinc-50">
              {ringing && (
                <div className="flex-1 flex flex-col items-center justify-center gap-3 text-zinc-500">
                  <PhoneMissed className="animate-pulse text-red-500" size={40} />
                  <p className="text-sm font-medium">Missed call...</p>
                  <p className="text-xs">Everyone's with a client</p>
                </div>
              )}

              {!ringing &&
                messages.slice(0, visibleCount).map((m, i) => (
                  <div
                    key={i}
                    className={`max-w-[75%] rounded-2xl px-3 py-2 text-sm ${
                      m.sender === "ai"
                        ? "self-start bg-zinc-200 text-zinc-900"
                        : "self-end bg-blue-500 text-white"
                    }`}
                  >
                    {m.text}
                  </div>
                ))}

              {!ringing && messages.length === 0 && !loading && (
                <div className="flex-1 flex items-center justify-center text-center text-zinc-400 text-sm px-6">
                  Fill in the business info and hit &quot;Simulate a missed call&quot; to see it in action.
                </div>
              )}
            </div>
          </div>

          {booking && (
            <div className="mt-6 w-full max-w-[320px] bg-white rounded-2xl border border-emerald-200 p-4 space-y-2">
              <div className="flex items-center gap-2 text-emerald-600 font-medium text-sm">
                <Calendar size={16} /> Booked automatically
              </div>
              <div className="text-sm text-zinc-700 space-y-1">
                <p><span className="text-zinc-400">Customer:</span> {booking.customerName}</p>
                <p><span className="text-zinc-400">Issue:</span> {booking.issue}</p>
                <p><span className="text-zinc-400">Area:</span> {booking.address}</p>
                <p><span className="text-zinc-400">Window:</span> {booking.timeWindow}</p>
              </div>
              <div className="flex items-center gap-1.5 text-emerald-700 font-semibold text-sm pt-1 border-t border-zinc-100">
                <DollarSign size={14} /> Est. value: {booking.estValue}
              </div>
              <p className="text-xs text-zinc-400 pt-1">
                Without this, that customer books the next {trade.toLowerCase()} down the block. Most people go with whoever responds first.
              </p>
            </div>
          )}

          <div className="mt-6 flex items-center gap-2 text-xs text-zinc-400">
            <Send size={12} /> Built for {businessName || "your business"} in minutes, not months.
          </div>
        </div>
      </div>
    </div>
  );
}
