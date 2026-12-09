import type { World } from "./types.ts";

export const sampleUserId = "host-1";

export const sampleWorld: World = {
  villas: [
    {
      id: "villa-1",
      code: "SV-GOA-0108",
      title: "Coast house",
      capacity: 6,
      areaLabel: "North Goa",
      nightlyPriceCents: 800_000,
      currency: "inr",
      rules: "Address stays off this row.",
    },
  ],
  experiences: [
    {
      id: "event-1",
      title: "Beach morning",
      status: "published",
      priceCents: 200_000,
      capacity: 20,
      areaLabel: "Goa",
    },
  ],
  stays: [],
  payments: [],
};
