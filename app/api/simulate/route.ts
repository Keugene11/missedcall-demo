import Anthropic from "@anthropic-ai/sdk";
import { NextResponse } from "next/server";

const anthropic = new Anthropic();

export async function POST(req: Request) {
  const { businessName, trade, services, hours } = await req.json();

  const prompt = `You are simulating a realistic text-message conversation for a demo of an AI missed-call assistant used by a local ${trade} business called "${businessName}".

Business services: ${services}
Business hours: ${hours}

Scenario: A customer just called ${businessName} and nobody picked up (crew is on a job site). The AI assistant immediately texts the customer back. Generate a short, realistic back-and-forth SMS conversation where:
1. The AI sends a friendly first text acknowledging the missed call and asking what's going on.
2. The customer replies describing a real, specific, slightly urgent problem typical for this trade, and signs off or is naturally addressed by a first name somewhere in the exchange.
3. The AI asks 1-2 quick qualifying questions (name if not yet known, address/area, urgency, best callback time) in a natural, non-robotic way.
4. The customer answers, including their first name.
5. The AI confirms it's booked a technician for a specific time window today or tomorrow and that someone will call to confirm.

Keep every message SHORT like a real text message (under 160 characters each). Make the customer's problem specific and realistic for a ${trade} business, not generic.

Return ONLY valid JSON, no markdown fences, in this exact shape:
{
  "messages": [
    {"sender": "ai", "text": "..."},
    {"sender": "customer", "text": "..."},
    ...
  ],
  "booking": {
    "customerName": "...",
    "issue": "...",
    "address": "...",
    "timeWindow": "...",
    "estValue": "$XXX-$XXX"
  }
}`;

  const msg = await anthropic.messages.create({
    model: "claude-sonnet-4-5",
    max_tokens: 1024,
    messages: [{ role: "user", content: prompt }],
  });

  const text = msg.content[0].type === "text" ? msg.content[0].text : "{}";
  const cleaned = text.replace(/^```json\s*|\s*```$/g, "").trim();

  return NextResponse.json(JSON.parse(cleaned));
}
