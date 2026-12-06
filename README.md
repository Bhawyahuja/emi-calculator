# Loan EMI Calculator

A responsive loan EMI calculator built with React and TypeScript. It calculates the monthly Equated Monthly Instalment (EMI), total interest payable, and total repayment for a loan in Indian rupees.

The calculator updates results as you enter or modify the loan amount, annual interest rate, and repayment tenure.

## Application Preview

![Loan EMI Calculator](screenshots/loan-calculator.png)

## Features

- Real-time calculation of monthly EMI, total interest, and total repayment.
- Loan tenure input in years or months.
- Switching between years and months while preserving the loan duration.
- Field-specific input validation with helpful error messages.
- Support for zero-interest loans.
- Indian currency formatting using the Indian numbering system.
- Principal and interest breakdown with percentage visualization.
- Responsive layout for desktop, tablet, and mobile devices.
- Keyboard and screen-reader accessibility.
- A **Clear inputs** button that resets the calculator.

## Tech Stack

- **React 19** – UI development
- **TypeScript** – Type safety
- **Vite** – Development server and build tooling
- **CSS** – Responsive styling
- **Vitest** – Unit testing
- **ESLint** – Code quality and linting

No UI component library is used. The application keeps its calculation and validation logic separate from the React components.

## Getting Started

### Prerequisites

- Node.js 24 LTS
- npm

### Installation

Clone the repository:

```bash
git clone https://github.com/Bhawyahuja/emi-calculator.git
```

Navigate to the project directory:

```bash
cd emi-calculator
```

Install dependencies:

```bash
npm ci
```

### Run the application

```bash
npm run dev
```

Open the local URL printed by Vite in your browser.

## Available Scripts

| Command         | Description                             |
|-----------------|-----------------------------------------|
| `npm run dev`   | Starts the development server           |
| `npm test`      | Runs unit tests                         |
| `npm run lint`  | Runs ESLint                             |
| `npm run build` | Creates the production build in `dist/` |

## Example Calculations

| Loan Amount | Annual Interest Rate | Tenure    | Monthly EMI | Total Interest | Total Repayment |
|-------------|---------------------:|-----------|------------:|---------------:|----------------:|
| ₹5,00,000   |                 8.9% | 5 years   |     ₹10,355 |      ₹1,21,296 |       ₹6,21,296 |
| ₹1,20,000   |                   0% | 12 months |     ₹10,000 |             ₹0 |       ₹1,20,000 |

*Displayed values are rounded to the nearest rupee. Calculations use the unrounded EMI internally.*

## Input Validation

The calculator applies the following input constraints:

- **Loan amount:** ₹1,000 to ₹100 crore.
- **Annual interest rate:** 0% to 50%.
- **Tenure in months:** 1 to 600 whole months.
- **Tenure in years:** Up to 50 years, with a maximum of two decimal places.
- Decimal years are converted to the nearest whole month.
- Switching between years and months preserves the valid loan duration.
- Invalid or incomplete inputs prevent calculation results from being displayed.
- Validation messages appear when the user leaves an invalid field.

The input fields also clean pasted values by removing currency symbols, commas, spaces, and other unsupported characters while retaining characters needed for validation.

## EMI Calculation

The calculator uses the standard fixed-rate reducing-balance EMI formula:

```math
EMI = \frac{P \times r \times (1+r)^n}{(1+r)^n-1}
```

Where:

- `P` = Principal loan amount
- `r` = Monthly interest rate (annual interest rate divided by 1,200)
- `n` = Total number of monthly instalments

For a zero-interest loan, the EMI is calculated separately:

```math
EMI = \frac{P}{n}
```

Total interest:

```math
\text{Total Interest} = (EMI \times n) - P
```

Total repayment:

```math
\text{Total Repayment} = EMI \times n
```

Calculations retain their precision internally. Currency values are rounded only when displayed.

## Project Structure

```text
src/
├── main.tsx                    # Entry point: renders <App />
├── App.tsx                     # Page shell: heading + calculator
├── App.css                     # Page layout styles
├── index.css                   # Colour tokens and base styles
├── types/
│   └── loan.ts                 # Shared TypeScript types
├── components/
│   ├── LoanCalculator.tsx      # Holds form state, derives errors and results
│   ├── LoanCalculator.css      # Calculator styles
│   ├── LoanForm.tsx            # The three inputs and the Clear inputs button
│   ├── NumberField.tsx         # Labelled numeric input with hint/error
│   ├── TenureUnitToggle.tsx    # Years / Months switch
│   ├── ResultsPanel.tsx        # Result cards, breakdown, or empty state
│   ├── ResultCard.tsx          # A single result value
│   └── BreakdownBar.tsx        # Principal vs interest bar and legend
└── utils/
    ├── emi.ts                  # EMI calculation
    ├── validation.ts           # Validation rules and limits
    ├── parse.ts                # Input cleaning and number parsing
    ├── tenure.ts               # Years ↔ months conversion
    ├── breakdown.ts            # Principal/interest percentages
    ├── format.ts               # Indian rupee formatting
    └── *.test.ts               # Unit tests, one file per module
```

The main calculator component manages form state and derives validation errors and calculation results.

Calculation, parsing, validation, tenure conversion, percentage breakdown, and currency formatting are maintained in separate utility modules. This keeps the core logic independent of the UI and makes it easier to test.

## Testing

Unit tests cover the calculation and utility logic, including:

- Standard EMI calculations.
- Zero-interest calculations.
- Input parsing and validation.
- Invalid and boundary values.
- Years-to-months and months-to-years conversions.
- Percentage breakdown calculations.
- Currency formatting.

Run the test suite using:

```bash
npm test
```

Run linting and the production build using:

```bash
npm run lint
npm run build
```

