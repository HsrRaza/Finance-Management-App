import { Income } from "../models/income.model";
import { ApiError } from "../utils/ApiError";

export class IncomeService {
  static async addIncome(
    userId: string,
    data: { source: string; category?: string; amount: number; date?: string; icon?: string }
  ) {
    const income = await Income.create({
      userId,
      source: data.source,
      category: data.category,
      amount: data.amount,
      date: data.date ? new Date(data.date) : new Date(),
      icon: data.icon,
    });
    return income;
  }

  static async getIncomes(userId: string) {
    return Income.find({ userId }).sort({ date: -1 }).lean();
  }

  static async deleteIncome(userId: string, incomeId: string) {
    const income = await Income.findOneAndDelete({ _id: incomeId, userId });
    if (!income) {
      throw new ApiError(404, "Income record not found or unauthorized");
    }
    return income;
  }
}
