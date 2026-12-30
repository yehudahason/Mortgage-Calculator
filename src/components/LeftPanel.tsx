import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import type { DisplayedResults } from "../types/Mortgage";
import { calculate } from "../utils/calculate";
import {
  emptyFields,
  fieldOrder,
  validateMortgage,
} from "../utils/validation";
import type { FieldName, MortgageFields } from "../utils/validation";

type Props = {
  setResults: (results: DisplayedResults | null) => void;
};

type NumberField = Exclude<FieldName, "type">;

const fieldDetails = {
  amount: { label: "Mortgage Amount", unit: "£", spokenUnit: "pounds sterling", left: true },
  years: { label: "Mortgage Term", unit: "years", spokenUnit: "years", left: false },
  annualRate: { label: "Interest Rate", unit: "%", spokenUnit: "annual percent", left: false },
};

function fieldLabel(name: FieldName) {
  return name === "type" ? "Mortgage Type" : fieldDetails[name].label;
}

function MortgageInput({
  name,
  value,
  error,
  onChange,
  onBlur,
}: {
  name: NumberField;
  value: string;
  error?: string;
  onChange: (value: string) => void;
  onBlur: () => void;
}) {
  const { label, unit, spokenUnit, left } = fieldDetails[name];

  return (
    <div className={`form-group ${error ? "err" : ""}`}>
      <label htmlFor={name}>
        <span className="field-caption">
          {label}<span className="sr-only"> ({spokenUnit})</span>
        </span>
        <span className={`input-group ${left ? "has-prefix" : "has-suffix"}`}>
          <input
            type="text"
            id={name}
            name={name}
            inputMode="decimal"
            required
            value={value}
            aria-invalid={!!error}
            aria-describedby={error ? `${name}-error` : undefined}
            onChange={(event) => onChange(event.target.value)}
            onBlur={onBlur}
          />
          <span className={left ? "left" : "right"} aria-hidden="true">{unit}</span>
        </span>
      </label>
      {error && <p id={`${name}-error`} className="field-error">{error}</p>}
    </div>
  );
}

const LeftPanel = ({ setResults }: Props) => {
  const base = import.meta.env.BASE_URL;
  const [fields, setFields] = useState<MortgageFields>(emptyFields);
  const [touched, setTouched] = useState<Partial<Record<FieldName, boolean>>>({});
  const [calculationError, setCalculationError] = useState("");
  const [focusRequest, setFocusRequest] = useState<{ id: string } | null>(null);
  const validation = validateMortgage(fields);

  const errorFor = (name: FieldName) =>
    touched[name] ? validation.errors[name] : undefined;

  useEffect(() => {
    if (focusRequest) document.getElementById(focusRequest.id)?.focus();
  }, [focusRequest]);

  function updateField<K extends FieldName>(name: K, value: MortgageFields[K]) {
    setFields((previous) => ({ ...previous, [name]: value }));
    setCalculationError("");
  }

  function touchField(name: FieldName) {
    setTouched((previous) => ({ ...previous, [name]: true }));
  }

  function handleClear() {
    setFields(emptyFields);
    setTouched({});
    setCalculationError("");
    setResults(null);
    setFocusRequest({ id: "amount" });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setTouched({ amount: true, years: true, annualRate: true, type: true });
    setCalculationError("");

    if (!validation.mortgage) {
      setResults(null);
      const firstInvalid = fieldOrder.find((name) => validation.errors[name]);
      if (firstInvalid) setFocusRequest({ id: firstInvalid === "type" ? "repayment" : firstInvalid });
      return;
    }

    try {
      const result = calculate(validation.mortgage);
      setResults({ ...result, type: validation.mortgage.type });
    } catch (error) {
      if (!(error instanceof RangeError)) throw error;
      setResults(null);
      setCalculationError(error.message);
      setFocusRequest({ id: "calculation-error" });
    }
  }

  function renderInput(name: NumberField) {
    return (
      <MortgageInput
        name={name}
        value={fields[name]}
        error={errorFor(name)}
        onChange={(value) => updateField(name, value)}
        onBlur={() => touchField(name)}
      />
    );
  }

  const typeError = errorFor("type");
  const errorSummary = fieldOrder
    .filter((name) => errorFor(name))
    .map((name) => `${fieldLabel(name)}: ${errorFor(name)}.`)
    .join(" ");

  return (
    <div className="calculator">
      <div className="calculator-header">
        <h1>Mortgage Calculator</h1>
        <button type="button" className="clear-button" onClick={handleClear}>Clear All</button>
      </div>

      <form onSubmit={handleSubmit} noValidate autoComplete="off">
        {renderInput("amount")}
        <div className="form-row">
          {renderInput("years")}
          {renderInput("annualRate")}
        </div>

        <fieldset className={`form-group ${typeError ? "err" : ""}`}>
          <legend>Mortgage Type<span className="sr-only"> (required)</span></legend>
          <div className="radio-group">
            {([
              ["repayment", "Repayment"],
              ["interestOnly", "Interest Only"],
            ] as const).map(([type, label]) => (
              <label key={type} className={`radio-label ${fields.type === type ? "active" : ""}`}>
                <input
                  type="radio"
                  id={type}
                  name="type"
                  value={type}
                  required
                  checked={fields.type === type}
                  aria-invalid={!!typeError}
                  aria-describedby={typeError ? "type-error" : undefined}
                  onChange={() => updateField("type", type)}
                />
                {label}
              </label>
            ))}
          </div>
          {typeError && <p id="type-error" className="field-error">{typeError}</p>}
        </fieldset>

        <button type="submit" className="calculate-button">
          <img src={`${base}assets/images/icon-calculator.svg`} alt="" />
          Calculate Repayments
        </button>
        {calculationError && (
          <p className="field-error" id="calculation-error" tabIndex={-1}>
            {calculationError}
          </p>
        )}
        <div className="sr-only" role="status" aria-atomic="true">
          {errorSummary}
        </div>
      </form>
    </div>
  );
};

export default LeftPanel;
