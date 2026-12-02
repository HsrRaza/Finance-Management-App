import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { DollarSign, Tag } from "lucide-react";
import { Modal } from "../../../components/ui/Modal";
import { Button } from "../../../components/ui/Button";
import { Input } from "../../../components/ui/Input";
import { Select } from "../../../components/ui/Select";
import { DatePicker } from "../../../components/ui/DatePicker";
import { useIncomes } from "../../income/hooks/useIncomes";
import { useExpenses } from "../../expenses/hooks/useExpenses";
import { EXPENSE_CATEGORIES, INCOME_SOURCES } from "../../../lib/constants";

const addTransactionSchema = z.object({
  type: z.enum(["income", "expense"]),
  titleOrSource: z.string().min(1, "Title or source is required"),
  category: z.string().min(1, "Category is required"),
  amount: z
    .number({ invalid_type_error: "Amount must be a number" })
    .positive("Amount must be greater than 0"),
  date: z.string().min(1, "Date is required"),
});

type TransactionFormValues = z.infer<typeof addTransactionSchema>;

interface AddTransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultType?: "income" | "expense";
}

export const AddTransactionModal: React.FC<AddTransactionModalProps> = ({
  isOpen,
  onClose,
  defaultType = "expense",
}) => {
  const { addIncome, isAdding: isAddingIncome } = useIncomes();
  const { addExpense, isAdding: isAddingExpense } = useExpenses();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<TransactionFormValues>({
    resolver: zodResolver(addTransactionSchema),
    defaultValues: {
      type: defaultType,
      titleOrSource: "",
      category: defaultType === "expense" ? EXPENSE_CATEGORIES[0] : INCOME_SOURCES[0],
      amount: undefined,
      date: new Date().toISOString().split("T")[0],
    },
  });

  const transactionType = watch("type");

  useEffect(() => {
    if (isOpen) {
      reset({
        type: defaultType,
        titleOrSource: "",
        category: defaultType === "expense" ? EXPENSE_CATEGORIES[0] : INCOME_SOURCES[0],
        amount: undefined,
        date: new Date().toISOString().split("T")[0],
      });
    }
  }, [isOpen, defaultType, reset]);

  const handleTypeChange = (type: "income" | "expense") => {
    setValue("type", type);
    setValue("category", type === "expense" ? EXPENSE_CATEGORIES[0] : INCOME_SOURCES[0]);
  };

  const onSubmit = async (data: TransactionFormValues) => {
    try {
      if (data.type === "income") {
        await addIncome({
          source: data.titleOrSource,
          amount: data.amount,
          date: data.date,
          category: data.category,
        });
        toast.success("Income entry recorded");
      } else {
        await addExpense({
          category: data.category,
          amount: data.amount,
          title: data.titleOrSource,
          date: data.date,
        });
        toast.success("Expense entry recorded");
      }
      reset();
      onClose();
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : "Failed to record transaction";
      toast.error(errorMessage);
    }
  };

  const categories = transactionType === "expense" ? EXPENSE_CATEGORIES : INCOME_SOURCES;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Record Transaction"
      description="Add a new entry to your financial ledger."
    >
      <div className="flex rounded-md bg-surface p-1 mb-5 border border-border">
        <button
          type="button"
          onClick={() => handleTypeChange("expense")}
          className={`flex-1 py-1.5 text-xs font-semibold rounded-sm transition-colors cursor-pointer ${
            transactionType === "expense"
              ? "bg-negative text-white shadow-2xs"
              : "text-secondary-foreground hover:text-foreground"
          }`}
        >
          Expense
        </button>
        <button
          type="button"
          onClick={() => handleTypeChange("income")}
          className={`flex-1 py-1.5 text-xs font-semibold rounded-sm transition-colors cursor-pointer ${
            transactionType === "income"
              ? "bg-positive text-white shadow-2xs"
              : "text-secondary-foreground hover:text-foreground"
          }`}
        >
          Income
        </button>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input
          label={transactionType === "income" ? "Income Source" : "Description / Title"}
          placeholder={
            transactionType === "income"
              ? "e.g. Primary Salary, Client Retainer"
              : "e.g. Office Supplies, Groceries"
          }
          icon={<Tag className="h-4 w-4" />}
          error={errors.titleOrSource?.message}
          {...register("titleOrSource")}
        />

        <Select
          label="Category"
          error={errors.category?.message}
          options={categories.map((cat) => ({ label: cat, value: cat }))}
          {...register("category")}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input
            label="Amount (USD)"
            type="number"
            step="0.01"
            placeholder="0.00"
            icon={<DollarSign className="h-4 w-4" />}
            error={errors.amount?.message}
            {...register("amount", { valueAsNumber: true })}
          />

          <DatePicker
            label="Date"
            error={errors.date?.message}
            {...register("date")}
          />
        </div>

        <div className="flex justify-end gap-2 pt-3 border-t border-border">
          <Button variant="secondary" onClick={onClose} type="button">
            Cancel
          </Button>
          <Button
            type="submit"
            variant={transactionType === "expense" ? "danger" : "primary"}
            isLoading={isAddingIncome || isAddingExpense}
          >
            Record {transactionType === "income" ? "Income" : "Expense"}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
