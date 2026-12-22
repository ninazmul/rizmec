import { Schema, model, models, Document } from "mongoose";

export interface IAiAssistantAction {
  tool: string;
  summary: string;
  ok: boolean;
}

export interface IAiAssistantMessage extends Document {
  _id: any;
  role: "user" | "assistant";
  content: string;
  actions: IAiAssistantAction[];
  createdAt: Date;
}

const ActionSchema = new Schema<IAiAssistantAction>(
  {
    tool: { type: String, default: "" },
    summary: { type: String, default: "" },
    ok: { type: Boolean, default: true },
  },
  { _id: false },
);

const AiAssistantMessageSchema = new Schema<IAiAssistantMessage>(
  {
    role: { type: String, enum: ["user", "assistant"], required: true },
    content: { type: String, required: true },
    actions: { type: [ActionSchema], default: [] },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

const AiAssistantMessage =
  models?.AiAssistantMessage ||
  model<IAiAssistantMessage>("AiAssistantMessage", AiAssistantMessageSchema);
export default AiAssistantMessage;
