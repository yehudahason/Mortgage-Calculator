import { useEffect, useRef } from "react";
import type { DisplayedResults } from "../types/Mortgage";

const currency = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
});

const RightPanel = ({ results }: { results: DisplayedResults | null }) => {
  const base = import.meta.env.BASE_URL;
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (results) headingRef.current?.focus();
  }, [results]);

  return (
    <section className="results" aria-labelledby="results-title">
      {results ? (
        <>
          <h2 id="results-title" ref={headingRef} tabIndex={-1}>Your results</h2>
          <p>
            Your results are shown below based on the information you provided.
            To adjust the results, edit the form and click “calculate
            repayments” again.
            {results.type === "interestOnly" && " The original mortgage amount is due at the end of the term."}
          </p>

          <dl className="result-card">
            <div className="result-item">
              <dt>Your monthly repayments</dt>
              <dd className="monthly-payment">{currency.format(results.monthly)}</dd>
            </div>
            <div className="result-item">
              <dt>Total interest you'll pay over the term</dt>
              <dd>{currency.format(results.interest)}</dd>
            </div>
            <div className="result-item">
              <dt>Total you'll repay over the term</dt>
              <dd>{currency.format(results.total)}</dd>
            </div>
          </dl>
        </>
      ) : (
        <div className="start">
          <img src={`${base}assets/images/illustration-empty.svg`} alt="" />
          <h2 id="results-title">Results shown here</h2>
          <p>
            Complete the form and click “calculate repayments” to see what
            your monthly repayments would be.
          </p>
        </div>
      )}
      <div className="sr-only" role="status" aria-atomic="true">
        {results && `Monthly repayments: ${currency.format(results.monthly)}. Total interest: ${currency.format(results.interest)}. Total repayment: ${currency.format(results.total)}.`}
      </div>
    </section>
  );
};

export default RightPanel;
