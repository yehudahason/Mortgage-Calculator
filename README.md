# Mortgage Repayment Calculator

A solution to the [Mortgage Repayment Calculator challenge on Frontend Mentor](https://www.frontendmentor.io/challenges/mortgage-repayment-calculator-Galx1LXK73).

A responsive, accessible mortgage calculator built with React and TypeScript that estimates monthly payments, total interest, and total repayment for repayment and interest-only mortgages.

## Screenshot

![Mortgage repayment calculator challenge design screenshot ](./screenshot.png)

## Links

- [Live site](https://yehudahason.github.io/Mortgage-Calculator/)
- [GitHub repository](https://github.com/yehudahason/Mortgage-Calculator)
- [Frontend Mentor challenge](https://www.frontendmentor.io/challenges/mortgage-repayment-calculator-Galx1LXK73)

## The challenge

Users should be able to:

- Enter a mortgage amount, term, and annual interest rate.
- Choose between repayment and interest-only mortgages.
- Calculate monthly repayments and the total amount repayable over the mortgage term.
- Receive clear validation feedback when fields are empty or invalid.
- Clear the form and start a new calculation.
- Complete the form using only a keyboard.
- View the calculator on mobile, tablet, and desktop screens.
- See appropriate hover, focus, selected, and error states.

The implementation also displays the total interest and explains that the original principal is due at the end of an interest-only mortgage.

## Built with

- React 19
- TypeScript
- Vite
- React Router
- CSS custom properties, Flexbox, and responsive media queries
- Locally hosted Plus Jakarta Sans fonts
- Node.js Test Runner for unit tests
- Playwright and axe-core for browser and accessibility tests
- GitHub Pages

## Accessibility

- Semantic landmarks, headings, form labels, and fieldsets.
- Native radio buttons with keyboard navigation.
- Visible keyboard focus indicators and focus management.
- Required-field validation with descriptive error messages linked using `aria-describedby` and `aria-invalid`.
- Live regions that announce validation feedback and calculation results to screen readers.
- Accessible names that include currency, years, and percentage units.
- Improved color contrast and forced-colors support.
- Responsive layouts that allow validation messages and larger text to reflow.

## What I learned

- Separating calculation and validation logic from React UI components.
- Using TypeScript types to model form fields, mortgage types, and calculation results.
- Implementing compound-interest calculations and handling zero-interest loans.
- Avoiding rounding errors by calculating totals before rounding displayed currency values.
- Parsing formatted currency amounts and validating numerical inputs.
- Managing controlled forms and deriving validation state without unnecessary React effects.
- Building accessible forms with semantic HTML, ARIA attributes, and predictable keyboard focus.
- Writing regression tests for financial calculations, user interactions, responsive layouts, and accessibility.

## Getting started

Node.js 24 is recommended so the built-in test runner can run the TypeScript calculation tests directly.

```bash
git clone https://github.com/yehudahason/Mortgage-Calculator.git
cd Mortgage-Calculator
npm ci
npm run dev
```

Open the local URL displayed by Vite. The app uses the `/Mortgage-Calculator/` base path for GitHub Pages.

## Testing

Run the unit tests, lint checks, and production build:

```bash
npm test
npm run lint
npm run build
```

Install Playwright's Chromium browser and run the browser tests:

```bash
npx playwright install chromium
npm run test:browser
```

The test suite covers repayment and interest-only calculations, zero-interest rates, currency formatting, validation, keyboard navigation, focus management, form resetting, responsive layouts, forced-colors mode, and automated WCAG accessibility checks.

## Deployment

The project is configured to deploy to GitHub Pages:

```bash
npm run deploy
```

## Author

Coded by **Yehuda Hason**.

- [GitHub](https://github.com/yehudahason)
- [Frontend Mentor](https://www.frontendmentor.io/profile/yehudahason)

## Acknowledgments

Thanks to [Frontend Mentor](https://www.frontendmentor.io/) for providing the challenge and design assets.

_This calculator provides estimates for educational purposes and does not account for lender-specific fees or rate changes._
