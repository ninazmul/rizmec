import { Schema, model, models, Document } from "mongoose";

export interface IAiChatMessage extends Document {
  _id: any;
  role: "user" | "assistant";
  content: string;
  sources: { title: string; uri: string }[];
  createdAt: Date;
}

const AiChatMessageSchema = new Schema<IAiChatMessage>(
  {
    role: { type: String, enum: ["user", "assistant"], required: true },
    content: { type: String, required: true },
    sources: {
      type: [
        new Schema(
          { title: { type: String, default: "" }, uri: { type: String, default: "" } },
          { _id: false },
        ),
      ],
      default: [],
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

const AiChatMessage =
  models?.AiChatMessage || model<IAiChatMessage>("AiChatMessage", AiChatMessageSchema);
export default AiChatMessage;
