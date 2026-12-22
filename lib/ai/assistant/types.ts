// Shared (client-safe) types for the dashboard assistant.

export interface AssistantAction {
  tool: string;
  summary: string;
  ok: boolean;
}

export interface AssistantMessage {
  _id?: string;
  role: "user" | "assistant";
  content: string;
  actions?: AssistantAction[];
  createdAt?: string;
}

export interface AssistantTurnOutcome {
  ok: boolean;
  reply: string;
  actions: AssistantAction[];
  navigateTo?: string;
  error?: string;
}

export interface AssistantAskResult {
  success: boolean;
  reply?: string;
  actions?: AssistantAction[];
  navigateTo?: string;
  error?: string;
}
