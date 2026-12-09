import type { TripFacts } from "./types.ts";

const FACT_LABEL: Record<keyof TripFacts, string> = {
  startDate: "dates",
  endDate: "dates",
  partySize: "party size",
  budgetCents: "budget",
  area: "area",
};

export function perceive(text: string, prior: TripFacts = {}): TripFacts {
  const facts: TripFacts = { ...prior };
  const budget = text.match(/(?:₹|rs\.?|inr)\s*([\d,]+)|([\d,]+)\s*(?:inr|rupees)/i);
  const amount = budget?.[1] ?? budget?.[2];
  if (amount) facts.budgetCents = Number(amount.replace(/,/g, "")) * 100;

  const party = text.match(/(\d+)\s*(?:people|person|guests|guest)/i);
  if (party) facts.partySize = Number(party[1]);

  const range = text.match(/(\d{4}-\d{2}-\d{2})\s+(?:to|through|-)\s+(\d{4}-\d{2}-\d{2})/);
  if (range) {
    facts.startDate = range[1];
    facts.endDate = range[2];
  }

  if (/\bgoa\b/i.test(text)) facts.area = "Goa";
  return facts;
}

export function missingFacts(facts: TripFacts): string[] {
  const missing: string[] = [];
  if (!facts.startDate || !facts.endDate) missing.push(FACT_LABEL.startDate);
  if (!facts.partySize) missing.push(FACT_LABEL.partySize);
  if (facts.budgetCents == null) missing.push(FACT_LABEL.budgetCents);
  return missing;
}

export function nightsBetween(startDate: string, endDate: string): number {
  const start = Date.parse(`${startDate}T00:00:00Z`);
  const end = Date.parse(`${endDate}T00:00:00Z`);
  return Math.round((end - start) / 86_400_000);
}

export function rangesOverlap(aStart: string, aEnd: string, bStart: string, bEnd: string): boolean {
  return aStart < bEnd && bStart < aEnd;
}
