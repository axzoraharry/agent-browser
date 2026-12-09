export type TaskStatus =
  | "intent_received"
  | "context_resolved"
  | "plan_created"
  | "risk_evaluated"
  | "awaiting_approval"
  | "approved"
  | "executing"
  | "verifying"
  | "succeeded"
  | "failed"
  | "cancelled";

export type StepStatus =
  | "queued"
  | "running"
  | "awaiting_approval"
  | "confirmed"
  | "failed"
  | "unavailable"
  | "skipped";

export type Permission = "read" | "prepare" | "reversible" | "consequential" | "admin";

export type StayStatus = "pending" | "confirmed" | "cancelled" | "expired";

export type PaymentStatus =
  | "prepared"
  | "awaiting_approval"
  | "submitted"
  | "confirmed"
  | "failed"
  | "rejected";

export interface VillaPublic {
  id: string;
  code: string;
  title: string;
  capacity: number;
  areaLabel: string;
  nightlyPriceCents: number;
  currency: "inr";
  rules: string;
}

export interface ExperienceRow {
  id: string;
  title: string;
  status: "draft" | "published" | "cancelled";
  priceCents: number | null;
  capacity: number | null;
  areaLabel: string;
}

export interface Stay {
  id: string;
  villaId: string;
  hostId: string;
  guestName: string;
  guestEmail: string;
  startDate: string;
  endDate: string;
  partySize: number;
  status: StayStatus;
  totalCents: number;
  currency: "inr";
  idempotencyKey: string;
}

export interface PaymentRequest {
  id: string;
  userId: string;
  taskId: string;
  purpose: "villa_stay";
  amountCents: number;
  currency: "inr";
  tokenSymbol: string;
  chainId: string;
  recipient: string;
  status: PaymentStatus;
  txHash: string | null;
  idempotencyKey: string;
}

export interface TripFacts {
  startDate?: string;
  endDate?: string;
  partySize?: number;
  budgetCents?: number;
  area?: string;
}

export interface TaskStep {
  id: string;
  taskId: string;
  userId: string;
  position: number;
  tool: string;
  permission: Permission;
  status: StepStatus;
  input: Record<string, unknown>;
  output: Record<string, unknown>;
  error: string | null;
}

export interface Approval {
  id: string;
  stepId: string;
  userId: string;
  summary: string;
  decision: "approved" | "rejected" | null;
  decidedAt: string | null;
}

export interface Task {
  id: string;
  userId: string;
  intent: string;
  mode: "travel";
  status: TaskStatus;
  facts: TripFacts;
  missing: string[];
  message: string;
  claims: string[];
}

export interface World {
  villas: VillaPublic[];
  experiences: ExperienceRow[];
  stays: Stay[];
  payments: PaymentRequest[];
}

export interface ToolRegistry {
  search_villas: boolean;
  search_events: boolean;
  quote_trip: boolean;
  create_stay: boolean;
  prepare_payment: boolean;
  submit_payment: boolean;
  confirm_payment: boolean;
}
