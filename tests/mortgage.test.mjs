import assert from "node:assert/strict";
import { test } from "node:test";
import { calculate, paymentCount } from "../src/utils/calculate.ts";
import { emptyFields, validateMortgage } from "../src/utils/validation.ts";

const mortgage = {
  amount: 300000,
  years: 25,
  annualRate: 5.25,
  type: "repayment",
};
const validFields = {
  amount: "300,000",
  years: "25",
  annualRate: "5.25",
  type: "repayment",
};

test("repayment matches the completed reference design", () => {
  assert.deepEqual(calculate(mortgage), {
    monthly: 1797.74,
    total: 539322.94,
    interest: 239322.94,
  });
});

test("interest-only includes the original principal paid at maturity", () => {
  assert.deepEqual(calculate({ ...mortgage, type: "interestOnly" }), {
    monthly: 1312.5,
    total: 693750,
    interest: 393750,
  });
});

test("interest-only totals are not inflated by rounding monthly payments", () => {
  assert.deepEqual(calculate({ ...mortgage, amount: 1000, years: 1, annualRate: 5, type: "interestOnly" }), {
    monthly: 4.17,
    total: 1050,
    interest: 50,
  });
});

test("zero-interest repayment never creates negative interest from monthly rounding", () => {
  assert.deepEqual(calculate({ ...mortgage, amount: 1000, years: 1, annualRate: 0 }), {
    monthly: 83.33,
    total: 1000,
    interest: 0,
  });
});

test("zero-interest interest-only mortgage still includes the principal", () => {
  assert.deepEqual(calculate({ ...mortgage, annualRate: 0, type: "interestOnly" }), {
    monthly: 0,
    total: 300000,
    interest: 0,
  });
});

test("terms can include fractional years when they produce whole monthly payments", () => {
  assert.equal(paymentCount(1.5), 18);
  assert.equal(paymentCount(0.25), 3);
  assert.equal(paymentCount(1.1), null);
  assert.deepEqual(calculate({ ...mortgage, amount: 1000, years: 0.5, annualRate: 0 }), {
    monthly: 166.67,
    total: 1000,
    interest: 0,
  });
});

test("very small positive interest rates remain finite and nonnegative", () => {
  const result = calculate({ ...mortgage, annualRate: 0.000001 });
  assert.equal(result.monthly, 1000);
  assert.ok(result.interest >= 0);
  assert.ok(Number.isFinite(result.total));
});

test("invalid numerical inputs and unrepresentable totals are rejected", () => {
  for (const changes of [
    { amount: 0 }, { amount: -1 }, { amount: NaN },
    { amount: Infinity }, { amount: 1.001 },
    { years: 0 }, { years: -1 }, { years: 1.1 }, { years: Infinity },
    { annualRate: -1 }, { annualRate: NaN }, { annualRate: Infinity },
    { type: "unknown" }, { amount: 1e100 }, { annualRate: 1e100 },
  ]) {
    assert.throws(() => calculate({ ...mortgage, ...changes }), RangeError);
  }
});

test("all four empty fields are required", () => {
  const { errors, mortgage: parsed } = validateMortgage(emptyFields);
  assert.equal(parsed, null);
  assert.deepEqual(errors, {
    amount: "This field is required",
    years: "This field is required",
    annualRate: "This field is required",
    type: "This field is required",
  });
});

test("accepts formatted pounds, decimal amounts, fractional terms, and zero interest", () => {
  assert.deepEqual(validateMortgage(validFields), { errors: {}, mortgage });
  assert.deepEqual(validateMortgage({
    ...validFields, amount: "1,234.56", years: "1.5", annualRate: "0",
  }).mortgage, { ...mortgage, amount: 1234.56, years: 1.5, annualRate: 0 });
});

test("rejects malformed numbers, unsafe values and fractional months with field-specific errors", () => {
  for (const [field, values] of [
    ["amount", ["0", "-1", "12,34", "12abc", "0x10", "1e3", "Infinity", "0.001", "999999999999999999"]],
    ["years", ["0", "-1", "1.1", "abc", "0x10", "Infinity"]],
    ["annualRate", ["-0.5", "abc", "0x10", "Infinity", "5%"]],
    ["type", ["", "unknown"]],
  ]) {
    for (const value of values) {
      const result = validateMortgage({ ...validFields, [field]: value });
      assert.equal(result.mortgage, null, `${field}: ${value}`);
      assert.ok(result.errors[field], `${field}: ${value}`);
    }
  }
});
