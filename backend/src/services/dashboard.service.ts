import mongoose from "mongoose";
import { Income } from "../models/income.model";
import { Expense } from "../models/expense.model";

export function calculatePeriodTrend(curr: number, prev: number): number {
  if (prev === 0) return curr > 0 ? 100 : 0;
  return Number((((curr - prev) / prev) * 100).toFixed(1));
}

export class DashboardService {
  static async getDashboardMetrics(userId: string, periodDays: number = 30) {
    const userObjId = new mongoose.Types.ObjectId(userId);
    const now = new Date();

    const dateCutoff = new Date(now);
    dateCutoff.setDate(now.getDate() - periodDays);

    const prevDateCutoff = new Date(dateCutoff);
    prevDateCutoff.setDate(dateCutoff.getDate() - periodDays);

    const thirtyDaysAgo = new Date(now);
    thirtyDaysAgo.setDate(now.getDate() - 30);

    const sixtyDaysAgo = new Date(now);
    sixtyDaysAgo.setDate(now.getDate() - 60);

    const twelveMonthsAgo = new Date(now);
    twelveMonthsAgo.setMonth(now.getMonth() - 11);
    twelveMonthsAgo.setDate(1);

    const [
      totalIncomeResult,
      totalExpenseResult,
      currentIncomeRes,
      prevIncomeRes,
      currentExpenseRes,
      prevExpenseRes,
      last30DaysExpenseResult,
      last60DaysIncomeResult,
      categoryAgg,
      incomeTrendAgg,
      expenseTrendAgg,
      monthlyIncomeAgg,
      monthlyExpenseAgg,
      recentIncomes,
      recentExpenses,
    ] = await Promise.all([
      Income.aggregate([
        { $match: { userId: userObjId } },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]),
      Expense.aggregate([
        { $match: { userId: userObjId } },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]),
      Income.aggregate([
        { $match: { userId: userObjId, date: { $gte: dateCutoff } } },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]),
      Income.aggregate([
        { $match: { userId: userObjId, date: { $gte: prevDateCutoff, $lt: dateCutoff } } },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]),
      Expense.aggregate([
        { $match: { userId: userObjId, date: { $gte: dateCutoff } } },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]),
      Expense.aggregate([
        { $match: { userId: userObjId, date: { $gte: prevDateCutoff, $lt: dateCutoff } } },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]),
      Expense.aggregate([
        { $match: { userId: userObjId, date: { $gte: thirtyDaysAgo } } },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]),
      Income.aggregate([
        { $match: { userId: userObjId, date: { $gte: sixtyDaysAgo } } },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]),
      Expense.aggregate([
        { $match: { userId: userObjId } },
        { $group: { _id: "$category", totalAmount: { $sum: "$amount" } } },
        { $sort: { totalAmount: -1 } },
      ]),
      Income.aggregate([
        { $match: { userId: userObjId, date: { $gte: dateCutoff } } },
        {
          $group: {
            _id: { $dateToString: { format: "%Y-%m-%d", date: "$date" } },
            totalIncome: { $sum: "$amount" },
          },
        },
      ]),
      Expense.aggregate([
        { $match: { userId: userObjId, date: { $gte: dateCutoff } } },
        {
          $group: {
            _id: { $dateToString: { format: "%Y-%m-%d", date: "$date" } },
            totalExpense: { $sum: "$amount" },
          },
        },
      ]),
      Income.aggregate([
        { $match: { userId: userObjId, date: { $gte: twelveMonthsAgo } } },
        {
          $group: {
            _id: { $dateToString: { format: "%Y-%m", date: "$date" } },
            total: { $sum: "$amount" },
          },
        },
      ]),
      Expense.aggregate([
        { $match: { userId: userObjId, date: { $gte: twelveMonthsAgo } } },
        {
          $group: {
            _id: { $dateToString: { format: "%Y-%m", date: "$date" } },
            total: { $sum: "$amount" },
          },
        },
      ]),
      Income.find({ userId: userObjId }).sort({ date: -1 }).limit(5).lean(),
      Expense.find({ userId: userObjId }).sort({ date: -1 }).limit(5).lean(),
    ]);

    const totalIncome = totalIncomeResult[0]?.total || 0;
    const totalExpense = totalExpenseResult[0]?.total || 0;
    const totalBalance = totalIncome - totalExpense;

    const currentIncome = currentIncomeRes[0]?.total || 0;
    const prevIncome = prevIncomeRes[0]?.total || 0;
    const currentExpense = currentExpenseRes[0]?.total || 0;
    const prevExpense = prevExpenseRes[0]?.total || 0;

    const incomeTrend = calculatePeriodTrend(currentIncome, prevIncome);
    const expenseTrend = calculatePeriodTrend(currentExpense, prevExpense);
    const balanceTrend = calculatePeriodTrend(
      currentIncome - currentExpense,
      prevIncome - prevExpense
    );

    const last30DaysExpense = last30DaysExpenseResult[0]?.total || 0;
    const last60DaysIncome = last60DaysIncomeResult[0]?.total || 0;

    const categoryBreakdown = categoryAgg.map((cat) => ({
      category: cat._id,
      amount: cat.totalAmount,
      percentage:
        totalExpense > 0 ? Number(((cat.totalAmount / totalExpense) * 100).toFixed(1)) : 0,
    }));

    const dateMap: Record<string, { income: number; expense: number }> = {};
    incomeTrendAgg.forEach((item) => {
      dateMap[item._id] = { income: item.totalIncome, expense: 0 };
    });
    expenseTrendAgg.forEach((item) => {
      if (!dateMap[item._id]) {
        dateMap[item._id] = { income: 0, expense: item.totalExpense };
      } else {
        dateMap[item._id].expense = item.totalExpense;
      }
    });

    const chartData = Object.keys(dateMap)
      .sort()
      .map((date) => ({
        date,
        income: dateMap[date].income,
        expense: dateMap[date].expense,
      }));

    const monthMap: Record<string, { income: number; expense: number }> = {};
    monthlyIncomeAgg.forEach((item) => {
      monthMap[item._id] = { income: item.total, expense: 0 };
    });
    monthlyExpenseAgg.forEach((item) => {
      if (!monthMap[item._id]) {
        monthMap[item._id] = { income: 0, expense: item.total };
      } else {
        monthMap[item._id].expense = item.total;
      }
    });

    const monthlyData = Object.keys(monthMap)
      .sort()
      .map((month) => ({
        month,
        income: monthMap[month].income,
        expense: monthMap[month].expense,
      }));

    const recentTransactions = [
      ...recentIncomes.map((i) => ({ ...i, type: "income" as const, title: i.source })),
      ...recentExpenses.map((e) => ({
        ...e,
        type: "expense" as const,
        title: e.title || e.category,
      })),
    ]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 5);

    return {
      totalBalance,
      totalIncome,
      totalExpense,
      balanceTrend,
      incomeTrend,
      expenseTrend,
      last30DaysExpense,
      last60DaysIncome,
      categoryBreakdown,
      chartData,
      monthlyData,
      recentTransactions,
    };
  }
}
