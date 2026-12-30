import type { Mortgage, MortgageResult } from "../types/Mortgage";

// The mortgage must have a positive, whole number of monthly payments.
export function paymentCount(years: number): number | null {
  const months = years * 12;
  const rounded = Math.round(months);
  return Number.isSafeInteger(rounded) &&
    rounded > 0 &&
    Math.abs(months - rounded) < 1e-8
    ? rounded
    : null;
}

export function calculate({
  amount,
  years,
  annualRate,
  type,
}: Mortgage): MortgageResult {
  const months = paymentCount(years);
  const principalCents = Math.round(amount * 100);

  if (
    !Number.isSafeInteger(principalCents) ||
    principalCents <= 0 ||
    Math.abs(amount - principalCents / 100) > 1e-8 ||
    months === null ||
    !Number.isFinite(annualRate) ||
    annualRate < 0 ||
    (type !== "repayment" && type !== "interestOnly")
  ) {
    throw new RangeError("Enter valid mortgage details.");
  }

  const monthlyRate = annualRate / 1200;
  // log1p/expm1 avoid cancellation at tiny rates and overflow at large ones.
  const monthly =
    type === "interestOnly"
      ? amount * monthlyRate
      : monthlyRate === 0
        ? amount / months
        : amount * (monthlyRate / -Math.expm1(-months * Math.log1p(monthlyRate)));

  // Round totals independently from the displayed monthly payment.
  // An interest-only mortgage includes the principal due at the end.
  const rawTotal = type === "interestOnly"
    ? monthly * months + amount
    : monthly * months;
  const totalCents = Math.max(principalCents, Math.round(rawTotal * 100));
  const monthlyCents = Math.round(monthly * 100);

  if (!Number.isSafeInteger(totalCents) || !Number.isSafeInteger(monthlyCents)) {
    throw new RangeError("These values are too large to calculate accurately.");
  }

  return {
    monthly: monthlyCents / 100,
    total: totalCents / 100,
    interest: (totalCents - principalCents) / 100,
  };
}
