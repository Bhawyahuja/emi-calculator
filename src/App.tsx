import { LoanCalculator } from './components/LoanCalculator'
import './App.css'

export default function App() {
  return (
    <main className="app">
      <header className="app__header">
        <h1>Loan EMI Calculator</h1>
        <p className="app__subtitle">
          Estimate your monthly instalment and see how much interest you’ll pay.
        </p>
      </header>
      <LoanCalculator />
    </main>
  )
}
