export type MortgageType = "repayment" | "interestOnly";

export type Mortgage = {
  amount: number;
  years: number;
  annualRate: number;
  type: MortgageType;
};

export type MortgageResult = {
  monthly: number;
  total: number;
  interest: number;
};

export type DisplayedResults = MortgageResult & { type: MortgageType };
