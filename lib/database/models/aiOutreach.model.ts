import { Schema, model, models, Document, Types } from "mongoose";

export interface IAiOutreach extends Document {
  _id: any;
  leadId?: Types.ObjectId;
  leadName: string;
  company?: string;
  to: string;
  subject: string;
  body: string; // plain-text body authored by the AI (editable before send)
  status: "draft" | "approved" | "sending" | "sent" | "failed";
  tone: string;
  goal: string;
  aiModel?: string;
  error?: string;
  sentAt?: Date;
  createdBy?: string;
  createdAt: Date;
  updatedAt: Date;
}

const AiOutreachSchema = new Schema<IAiOutreach>(
  {
    leadId: { type: Schema.Types.ObjectId, ref: "Lead", index: true },
    leadName: { type: String, required: true, trim: true },
    company: { type: String, default: "" },
    to: { type: String, required: true, lowercase: true, trim: true, index: true },
    subject: { type: String, required: true, trim: true },
    body: { type: String, required: true },
    status: {
      type: String,
      enum: ["draft", "approved", "sending", "sent", "failed"],
      default: "draft",
      index: true,
    },
    tone: { type: String, default: "consultative" },
    goal: { type: String, default: "Book a discovery call" },
    aiModel: { type: String, default: "" },
    error: { type: String, default: "" },
    sentAt: { type: Date },
    createdBy: { type: String, default: "AI Copilot" },
  },
  { timestamps: true },
);

const AiOutreach =
  models?.AiOutreach || model<IAiOutreach>("AiOutreach", AiOutreachSchema);
export default AiOutreach;
