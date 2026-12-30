import type { Mortgage, MortgageType } from "../types/Mortgage";
import { paymentCount } from "./calculate.ts";

export type MortgageFields = {
  amount: string;
  years: string;
  annualRate: string;
  type: MortgageType | "";
};

export type FieldName = keyof MortgageFields;
export type FieldErrors = Partial<Record<FieldName, string>>;

export const emptyFields: MortgageFields = {
  amount: "",
  years: "",
  annualRate: "",
  type: "",
};

export const fieldOrder: FieldName[] = ["amount", "years", "annualRate", "type"];

function parseDecimal(value: string, allowGrouping = false): number {
  const trimmed = value.trim();
  const pattern = allowGrouping
    ? /^(?:(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d*)?|\.\d+)$/
    : /^(?:\d+(?:\.\d*)?|\.\d+)$/;
  return pattern.test(trimmed) ? Number(trimmed.replaceAll(",", "")) : NaN;
}

export function validateMortgage(fields: MortgageFields):
  | { errors: FieldErrors; mortgage: null }
  | { errors: FieldErrors; mortgage: Mortgage } {
  const errors: FieldErrors = {};
  const amount = parseDecimal(fields.amount, true);
  const years = parseDecimal(fields.years);
  const annualRate = parseDecimal(fields.annualRate);
  const type = fields.type;

  if (!fields.amount.trim()) errors.amount = "This field is required";
  else if (!Number.isFinite(amount) || amount <= 0)
    errors.amount = "Enter a positive amount";
  else if (!Number.isSafeInteger(Math.round(amount * 100)))
    errors.amount = "Enter a smaller amount";
  else if ((fields.amount.trim().split(".")[1]?.length ?? 0) > 2)
    errors.amount = "Use up to 2 decimal places";

  if (!fields.years.trim()) errors.years = "This field is required";
  else if (paymentCount(years) === null)
    errors.years = "Enter a term in whole months";

  if (!fields.annualRate.trim()) errors.annualRate = "This field is required";
  else if (!Number.isFinite(annualRate) || annualRate < 0)
    errors.annualRate = "Enter a rate of 0 or more";

  if (type !== "repayment" && type !== "interestOnly")
    errors.type = "This field is required";

  if (Object.keys(errors).length || !type) return { errors, mortgage: null };
  return { errors, mortgage: { amount, years, annualRate, type } };
}
