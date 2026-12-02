import mongoose, { Model, model } from "mongoose";

export interface IExpense {
  userId: mongoose.Types.ObjectId | string;
  icon?: string;
  title?: string;
  category: string;
  amount: number;
  date: Date;
}

const ExpenseSchema = new mongoose.Schema<IExpense>(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    icon: {
      type: String,
    },
    title: {
      type: String,
      trim: true,
    },
    category: {
      type: String,
      required: true,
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

ExpenseSchema.index({ userId: 1, date: -1 });
ExpenseSchema.index({ userId: 1, category: 1 });

export const Expense: Model<IExpense> = model<IExpense>("Expense", ExpenseSchema);
