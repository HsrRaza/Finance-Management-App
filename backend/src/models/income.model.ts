import mongoose, { Model, model } from "mongoose";

export interface IIncome {
  userId: mongoose.Types.ObjectId | string;
  icon?: string;
  source: string;
  category?: string;
  amount: number;
  date: Date;
}

const IncomeSchema = new mongoose.Schema<IIncome>(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    icon: {
      type: String,
    },
    source: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      trim: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    date: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

IncomeSchema.index({ userId: 1, date: -1 });
IncomeSchema.index({ userId: 1, source: 1 });

export const Income: Model<IIncome> = model<IIncome>("Income", IncomeSchema);
