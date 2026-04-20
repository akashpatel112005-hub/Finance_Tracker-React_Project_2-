import React, { useMemo } from 'react';
import { useFinance } from '../context/FinanceContext';
import useCurrency from '../hooks/useCurrency';
import CurrencyConverter from '../components/CurrencyConverter';
import { format } from 'date-fns';
import { useNavigate } from 'react-router-dom';

export default function Dashboard() {
  const { transactions } = useFinance();
  const navigate = useNavigate();

  const { totalIncome, totalExpense, netBalance, topCategory } = useMemo(() => {
    let inc = 0;
    let exp = 0;
    const categories = {};

    transactions.forEach(t => {
      if (t.type === 'income') {
        inc += t.amount;
      } else {
        exp += t.amount;
        categories[t.category] = (categories[t.category] || 0) + t.amount;
      }
    });

    let topCat = 'None';
    let maxExp = 0;
    Object.entries(categories).forEach(([cat, amount]) => {
      if (amount > maxExp) { maxExp = amount; topCat = cat; }
    });

    return { totalIncome: inc, totalExpense: exp, netBalance: inc - exp, topCategory: topCat };
  }, [transactions]);

  const recentTransactions = [...transactions]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5);

  return (
    <div className="page-container">
      <header className="page-header">
        <h1>Overview Dashboard</h1>
        <p>A high-level view of your personal finances.</p>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginBottom: '1.75rem' }}>
        <div className="card">
          <h3 style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '0.5rem' }}>Total Income</h3>
          <p style={{ fontSize: '1.6rem', fontWeight: '700', color: 'var(--success)' }}>+{useCurrency(totalIncome)}</p>
        </div>
        <div className="card">
          <h3 style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '0.5rem' }}>Total Expenses</h3>
          <p style={{ fontSize: '1.6rem', fontWeight: '700', color: 'var(--danger)' }}>-{useCurrency(totalExpense)}</p>
        </div>
        <div className="card">
          <h3 style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '0.5rem' }}>Net Balance</h3>
          <p style={{ fontSize: '1.6rem', fontWeight: '700', color: netBalance >= 0 ? 'var(--success)' : 'var(--danger)' }}>
            {useCurrency(netBalance)}
          </p>
        </div>
        <div className="card">
          <h3 style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '0.5rem' }}>Top Category</h3>
          <p style={{ fontSize: '1.4rem', fontWeight: '600' }}>{topCategory}</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>

        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <h2 style={{ fontSize: '1rem', fontWeight: '600' }}>Recent Transactions</h2>
            <button className="btn btn-primary" style={{ fontSize: '0.78rem', padding: '0.35rem 0.8rem' }} onClick={() => navigate('/transactions')}>
              View All
            </button>
          </div>
          {recentTransactions.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '1rem 0' }}>No transactions yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {recentTransactions.map(t => (
                <div key={t.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.6rem 0', borderBottom: '1px solid var(--border-color)' }}>
                  <div>
                    <p style={{ fontWeight: '500', fontSize: '0.9rem' }}>{t.title}</p>
                    <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      {format(new Date(t.date), 'MMM dd, yyyy')} · {t.category}
                    </p>
                  </div>
                  <span style={{ fontWeight: '600', fontSize: '0.95rem', color: t.type === 'income' ? 'var(--success)' : 'var(--danger)' }}>
                    {t.type === 'income' ? '+' : '-'}{useCurrency(t.amount)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          <CurrencyConverter />
        </div>

      </div>
    </div>
  );
}
