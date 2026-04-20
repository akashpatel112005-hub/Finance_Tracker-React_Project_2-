import React, { useState, useMemo } from 'react';
import { useFinance } from '../context/FinanceContext';
import useDebounce from '../hooks/useDebounce';
import useCurrency from '../hooks/useCurrency';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { MdEdit, MdDelete, MdRepeat } from 'react-icons/md';
import { toast } from 'react-toastify';

export default function Transactions() {
  const { transactions, deleteTransaction } = useFinance();
  const navigate = useNavigate();

  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');
  const [sortBy, setSortBy] = useState('date-desc'); // Default sorting: Latest first

  const debouncedSearch = useDebounce(searchTerm, 300);

  // useMemo ensures we only recalculate the active categories if the actual 'transactions' list changes.
  // We extract all unique category names so the dropdown Filter list matches the actual data.
  const categories = useMemo(() => {
    const cats = new Set(transactions.map(t => t.category));
    return Array.from(cats);
  }, [transactions]);

  const filteredAndSortedTransactions = useMemo(() => {
    let result = [...transactions];

    if (debouncedSearch) {
      const lowerSearch = debouncedSearch.toLowerCase();
      result = result.filter(t =>
        t.title.toLowerCase().includes(lowerSearch) ||
        (t.notes && t.notes.toLowerCase().includes(lowerSearch))
      );
    }

    if (filterType !== 'all') {
      result = result.filter(t => t.type === filterType);
    }
    if (filterCategory !== 'all') {
      result = result.filter(t => t.category === filterCategory);
    }

    result.sort((a, b) => {
      switch (sortBy) {
        case 'date-desc': return new Date(b.date) - new Date(a.date); // Newest Date
        case 'date-asc': return new Date(a.date) - new Date(b.date);  // Oldest Date
        case 'amount-desc': return b.amount - a.amount;               // High to Low Amount
        case 'amount-asc': return a.amount - b.amount;                // Low to High Amount
        case 'category': return a.category.localeCompare(b.category); // Alphabetical String comparison
        default: return 0;
      }
    });

    return result;
  }, [transactions, debouncedSearch, filterType, filterCategory, sortBy]);

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this transaction?')) {
      deleteTransaction(id);
      toast.success('Transaction deleted');
    }
  };

  return (
    <div className="page-container" style={{ maxWidth: '1000px' }}>
      <header className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1>Transactions</h1>
          <p>View, search and manage your history.</p>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/transactions/new')}>+ Add New</button>
      </header>

      <div className="card" style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>

          <div>
            <label className="form-label">Search</label>
            <input
              className="form-input"
              placeholder="Search by title or notes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div>
            <label className="form-label">Type Filter</label>
            <select className="form-select" value={filterType} onChange={(e) => setFilterType(e.target.value)}>
              <option value="all">All Types</option>
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>
          </div>
          <div>
            <label className="form-label">Category Filter</label>
            <select className="form-select" value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)}>
              <option value="all">All Categories</option>
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="form-label">Sort By</label>
            <select className="form-select" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="date-desc">Date (Newest First)</option>
              <option value="date-asc">Date (Oldest First)</option>
              <option value="amount-desc">Amount (High to Low)</option>
              <option value="amount-asc">Amount (Low to High)</option>
              <option value="category">Category (A-Z)</option>
            </select>
          </div>

        </div>
      </div>

      <div className="transactions-list" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {filteredAndSortedTransactions.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
            <p style={{ color: 'var(--text-muted)' }}>No transactions found.</p>
          </div>
        ) : (
          filteredAndSortedTransactions.map((t) => (
            <div key={t.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem 1.5rem' }}>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <h3 style={{ margin: 0, fontSize: '1.1rem' }}>{t.title}</h3>
                  {t.recurring && <MdRepeat title="Recurring" style={{ color: 'var(--accent-primary)' }} />}
                </div>
                <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', display: 'flex', gap: '1rem' }}>
                  <span>{format(new Date(t.date), 'MMM dd, yyyy')}</span>
                  <span style={{
                    background: 'rgba(255,255,255,0.1)',
                    padding: '2px 8px',
                    borderRadius: '12px',
                    fontSize: '0.75rem'
                  }}>{t.category}</span>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                <div style={{
                  fontWeight: '600',
                  fontSize: '1.1rem',
                  color: t.type === 'income' ? 'var(--success)' : 'var(--danger)'
                }}>
                  {t.type === 'income' ? '+' : '-'}{useCurrency(t.amount)}
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    onClick={() => navigate('/transactions/new', { state: { transaction: t } })}
                    style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', fontSize: '1.25rem' }}
                  >
                    <MdEdit />
                  </button>
                  <button
                    onClick={() => handleDelete(t.id)}
                    style={{ background: 'transparent', border: 'none', color: 'var(--danger)', fontSize: '1.25rem' }}
                  >
                    <MdDelete />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
