import React, { useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import useCurrency from '../hooks/useCurrency';
import { toast } from 'react-toastify';

export default function Budget() {
  const { budget, updateBudget, transactions } = useFinance();

  const [budgetInput, setBudgetInput] = useState(budget.monthlyBudget || '');

  const handleSave = (e) => {
    e.preventDefault();
    updateBudget(budgetInput);
    toast.success('Budget updated successfully');
  };

  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();


  const currentMonthExpenses = transactions
    .filter(t => t.type === 'expense')
    .filter(t => {
      const date = new Date(t.date);
      return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
    })
    .reduce((acc, t) => acc + t.amount, 0);

  const budgetAmount = budget.monthlyBudget || 0;
  const remainingBudget = Math.max(0, budgetAmount - currentMonthExpenses);

  const percentageUsed = budgetAmount > 0
    ? Math.min(100, Math.round((currentMonthExpenses / budgetAmount) * 100))
    : 0;

  // Dynamic Progress Bar Color Logic
  let progressColor = 'var(--accent-primary)'; // Default Blue
  if (percentageUsed > 85) progressColor = 'var(--danger)'; // Turns Red if almost exhausted
  else if (percentageUsed > 60) progressColor = 'var(--warning)'; // Turns Orange/Yellow for caution

  return (
    <div className="page-container" style={{ maxWidth: '800px' }}>
      <header className="page-header">
        <h1>Budget Tracking</h1>
        <p>Set and monitor your monthly limits.</p>
      </header>

      <div className="card" style={{ marginBottom: '2rem' }}>
        <h2 style={{ marginBottom: '1.5rem', fontSize: '1.25rem' }}>Set Monthly Budget</h2>
        <form onSubmit={handleSave} style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end' }}>
          <div className="form-group" style={{ flex: 1, marginBottom: 0 }}>
            <label className="form-label">Total Budget Amount (₹)</label>
            <input
              type="number"
              className="form-input"
              value={budgetInput}
              onChange={(e) => setBudgetInput(e.target.value)}
              placeholder="e.g. 50000"
              required
              min="1"
            />
          </div>
          <button type="submit" className="btn btn-primary" style={{ padding: '0.75rem 2rem' }}>Save</button>
        </form>
      </div>

      {budgetAmount > 0 && (
        <div className="card">
          <h2 style={{ marginBottom: '1.5rem', fontSize: '1.25rem' }}>Current Month Overview</h2>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Monthly Budget</p>
              <h3 style={{ fontSize: '1.5rem' }}>{useCurrency(budgetAmount)}</h3>
            </div>
            <div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Total Spent</p>
              <h3 style={{ fontSize: '1.5rem', color: percentageUsed > 85 ? 'var(--danger)' : 'var(--text-primary)' }}>
                {useCurrency(currentMonthExpenses)}
              </h3>
            </div>
            <div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Remaining</p>
              <h3 style={{ fontSize: '1.5rem', color: remainingBudget < budgetAmount * 0.1 ? 'var(--danger)' : 'var(--success)' }}>
                {useCurrency(remainingBudget)}
              </h3>
            </div>
          </div>

          <div style={{ marginTop: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <span style={{ fontSize: '0.875rem', fontWeight: 600 }}>{percentageUsed}% Used</span>
            </div>
            <div style={{
              width: '100%',
              height: '1rem',
              backgroundColor: 'rgba(255,255,255,0.1)',
              borderRadius: 'var(--radius-xl)',
              overflow: 'hidden'
            }}>
              <div style={{
                height: '100%',
                width: `${percentageUsed}%`,
                backgroundColor: progressColor,
                transition: 'width 0.5s ease-out, background-color 0.5s ease-out'
              }}></div>
            </div>

            {percentageUsed >= 100 && (
              <p style={{ color: 'var(--danger)', marginTop: '1rem', fontSize: '0.875rem', fontWeight: 500 }}>
                ⚠️ You have exceeded your monthly budget limit!
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
