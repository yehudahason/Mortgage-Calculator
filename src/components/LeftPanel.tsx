import React, { useState, useEffect } from "react";
import { calculate } from "../utils/calculate";

type MortgageType = "repayment" | "interestOnly";

type ResultsProps = {
  setResults: React.Dispatch<
    React.SetStateAction<{
      monthly: number;
      total: number;
      interest: number;
    } | null>
  >;
};

const LeftPanel = ({ setResults }: ResultsProps) => {
  const base = import.meta.env.BASE_URL;

  const [amount, setAmount] = useState("");
  const [years, setYears] = useState("");
  const [annualRate, setAnnualRate] = useState("");
  const [type, setType] = useState<MortgageType | "">("");

  const [errors, setErrors] = useState({
    amount: false,
    years: false,
    annualRate: false,
    type: false,
  });

  const [touched, setTouched] = useState({
    amount: false,
    years: false,
    annualRate: false,
    type: false,
  });

  // ✅ Centralized validation logic
  function validateField() {
    return {
      amount:
        amount.trim() === "" ||
        isNaN(Number(amount)) ||
        parseFloat(amount) <= 0,
      years:
        years.trim() === "" || isNaN(Number(years)) || parseFloat(years) <= 0,
      annualRate:
        annualRate.trim() === "" ||
        isNaN(Number(annualRate)) ||
        parseFloat(annualRate) < 0,
      type: type.trim() === "",
    };
  }

  // ✅ Validate only touched fields
  useEffect(() => {
    const validation = validateField();

    const filteredErrors = {
      amount: touched.amount && validation.amount,
      years: touched.years && validation.years,
      annualRate: touched.annualRate && validation.annualRate,
      type: touched.type && validation.type,
    };

    setErrors(filteredErrors);
  }, [amount, years, annualRate, type, touched]);

  // ✅ Properly typed React Form Submit Event
  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    // Mark all fields touched on submit
    const allTouched = {
      amount: true,
      years: true,
      annualRate: true,
      type: true,
    };

    setTouched(allTouched);

    const validation = validateField();
    setErrors(validation);

    const hasErrors = Object.values(validation).some(Boolean);
    // Extra safety guard: ensure type isn't empty string before calculating
    if (hasErrors || type === "") return;

    const mortgage = {
      amount: parseFloat(amount),
      years: parseFloat(years),
      annualRate: parseFloat(annualRate),
      type, // TypeScript now guarantees this is strictly "repayment" | "interestOnly"
    };

    const result = calculate(mortgage);
    setResults(result);
  }

  return (
    <div className="calculator">
      <div className="calculator-header">
        <h1>Mortgage Calculator</h1>
        <a href={base}>Clear All</a>
      </div>

      {/* Simplified inline syntax passing the typed handler directly */}
      <form onSubmit={handleSubmit}>
        {/* Mortgage Amount */}
        <div className={`form-group ${errors.amount ? "err" : ""}`}>
          <label htmlFor="amount">Mortgage Amount</label>
          <div className="input-group">
            {errors.amount && (
              <span id="amount-error" className="err amount" role="alert">
                This field is required
              </span>
            )}
            <input
              type="text"
              id="amount"
              value={amount}
              aria-invalid={errors.amount ? "true" : "false"}
              aria-describedby={errors.amount ? "amount-error" : undefined}
              onChange={(e) => {
                setAmount(e.target.value);
                setTouched((prev) => ({ ...prev, amount: true }));
              }}
            />
            <span className="left" aria-hidden="true">
              £
            </span>
          </div>
        </div>

        {/* Term & Rate */}
        <div className="form-row">
          <div className={`form-group ${errors.years ? "err" : ""}`}>
            {/* Kept id/htmlFor matching while aligning the error hooks perfectly */}
            <label htmlFor="years">Mortgage Term</label>
            <div className="input-group">
              {errors.years && (
                <span id="years-error" className="err amount" role="alert">
                  This field is required
                </span>
              )}
              <input
                type="text"
                id="years"
                value={years}
                aria-invalid={errors.years ? "true" : "false"}
                aria-describedby={errors.years ? "years-error" : undefined}
                onChange={(e) => {
                  setYears(e.target.value);
                  setTouched((prev) => ({ ...prev, years: true }));
                }}
              />
              <span className="right" aria-hidden="true">
                years
              </span>
            </div>
          </div>

          <div className={`form-group ${errors.annualRate ? "err" : ""}`}>
            <label htmlFor="annualRate">Interest Rate</label>
            <div className="input-group">
              {errors.annualRate && (
                <span id="annualRate-error" className="err amount" role="alert">
                  This field is required
                </span>
              )}
              <input
                type="text"
                id="annualRate"
                value={annualRate}
                aria-invalid={errors.annualRate ? "true" : "false"}
                aria-describedby={
                  errors.annualRate ? "annualRate-error" : undefined
                }
                onChange={(e) => {
                  setAnnualRate(e.target.value);
                  setTouched((prev) => ({ ...prev, annualRate: true }));
                }}
              />
              <span className="right" aria-hidden="true">
                %
              </span>
            </div>
          </div>
        </div>

        {/* Mortgage Type */}
        <fieldset
          className={`form-group ${errors.type ? "err" : ""}`}
          aria-invalid={errors.type ? "true" : "false"}
        >
          <legend>Mortgage Type</legend>
          <div className="radio-group">
            {errors.type && (
              <span id="type-error" className="err amount" role="alert">
                This field is required
              </span>
            )}
            <label
              className={
                type === "repayment" ? "radio-label active" : "radio-label"
              }
            >
              <input
                type="radio"
                name="type"
                checked={type === "repayment"}
                aria-describedby={errors.type ? "type-error" : undefined}
                onChange={() => {
                  setType("repayment");
                  setTouched((prev) => ({ ...prev, type: true }));
                }}
              />
              Repayment
            </label>

            <label
              className={
                type === "interestOnly" ? "radio-label active" : "radio-label"
              }
            >
              <input
                type="radio"
                name="type"
                checked={type === "interestOnly"}
                aria-describedby={errors.type ? "type-error" : undefined}
                onChange={() => {
                  setType("interestOnly");
                  setTouched((prev) => ({ ...prev, type: true }));
                }}
              />
              Interest Only
            </label>
          </div>
        </fieldset>

        {/* Button */}
        <button type="submit">
          <img
            src={`${base}assets/images/icon-calculator.svg`}
            alt=""
            aria-hidden="true"
          />
          Calculate Repayments
        </button>
      </form>
    </div>
  );
};

export default LeftPanel;
