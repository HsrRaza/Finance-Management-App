import { forwardRef } from "react";
import { Calendar } from "lucide-react";
import { Input, type InputProps } from "./Input";

export type DatePickerProps = Omit<InputProps, "type">;

export const DatePicker = forwardRef<HTMLInputElement, DatePickerProps>(
  ({ icon, ...props }, ref) => {
    return (
      <Input
        ref={ref}
        type="date"
        icon={icon ?? <Calendar className="h-4 w-4" />}
        {...props}
      />
    );
  }
);
DatePicker.displayName = "DatePicker";
