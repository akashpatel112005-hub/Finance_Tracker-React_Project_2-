import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
// Yup is used for declarative object schema validation
import * as yup from 'yup';

import { useFinance } from '../context/FinanceContext';
import { useNavigate, useLocation } from 'react-router-dom';
import { toast } from 'react-toastify';

//Validation Schema using Yup
const schema = yup.object().shape({
  title: yup.string().required('Title is required'),
  amount: yup.number().typeError('Amount must be a number').positive('Amount must be positive').required('Amount is required'),
  type: yup.string().oneOf(['income', 'expense']).required('Transaction type is required'),
  category: yup.string().required('Category is required'),
  date: yup.date().required('Date is required').typeError('Valid date is required'),
  notes: yup.string(),
  recurring: yup.boolean().default(false),
});

const EXPENSE_CATEGORIES = ['Food', 'Travel', 'Rent', 'Shopping', 'Entertainment', 'Health', 'Utilities', 'Subscriptions', 'Other'];
const INCOME_CATEGORIES = ['Salary', 'Freelance', 'Investments', 'Gift', 'Other'];

//AddTransaction Page Component
export default function AddTransaction() {
  const { addTransaction, updateTransaction } = useFinance();

  const navigate = useNavigate();
  const location = useLocation();

  const editData = location.state?.transaction;

  // Initialize react-hook-form
  const { register, handleSubmit, formState: { errors }, watch, reset } = useForm({
    resolver: yupResolver(schema),
    defaultValues: editData ? {
      ...editData,
      date: new Date(editData.date).toISOString().split('T')[0]
    } : {
      type: 'expense',
      date: new Date().toISOString().split('T')[0],
      recurring: false,
    }
  });

  const selectedType = watch('type');
  const categories = selectedType === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;

  const onSubmit = (data) => {
    const transaction = {
      ...data,
      date: data.date.toISOString(),
      amount: Number(data.amount)
    };

    if (editData) {
      updateTransaction(editData.id, transaction);
      toast.success('Transaction updated successfully');
    } else {
      addTransaction(transaction);
      toast.success('Transaction added successfully');
    }

    navigate('/transactions');
  };

  return (
    <div className="page-container">
      <header className="page-header">
        <h1>{editData ? 'Edit Transaction' : 'Add Transaction'}</h1>
        <p>{editData ? 'Update your financial record' : 'Record a new income or expense'}</p>
      </header>

      <div className="card" style={{ maxWidth: '600px' }}>
        <form onSubmit={handleSubmit(onSubmit)}>

          <div className="form-group">
            <label className="form-label">Type</label>
            <select className="form-select" {...register('type')}>
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>
            {errors.type && <p className="error-text">{errors.type.message}</p>}
          </div>

          <div className="form-group">
            <label className="form-label">Title</label>
            <input className="form-input" placeholder="e.g. Groceries, Salary" {...register('title')} />
            {errors.title && <p className="error-text">{errors.title.message}</p>}
          </div>

          <div className="form-group">
            <label className="form-label">Amount (₹)</label>
            <input className="form-input" type="number" step="0.01" placeholder="0.00" {...register('amount')} />
            {errors.amount && <p className="error-text">{errors.amount.message}</p>}
          </div>

          <div className="form-group">
            <label className="form-label">Category</label>
            <select className="form-select" {...register('category')}>
              <option value="">Select a category</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
            {errors.category && <p className="error-text">{errors.category.message}</p>}
          </div>

          <div className="form-group">
            <label className="form-label">Date</label>
            <input className="form-input" type="date" {...register('date')} />
            {errors.date && <p className="error-text">{errors.date.message}</p>}
          </div>

          <div className="form-group">
            <label className="form-label">Notes</label>
            <textarea className="form-textarea" rows="3" placeholder="Optional details..." {...register('notes')}></textarea>
            {errors.notes && <p className="error-text">{errors.notes.message}</p>}
          </div>

          <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <input type="checkbox" id="recurring" {...register('recurring')} />
            <label htmlFor="recurring" style={{ color: 'var(--text-primary)', cursor: 'pointer' }}>Mark as Recurring Expense/Income</label>
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }}>
            {editData ? 'Update Transaction' : 'Save Transaction'}
          </button>

        </form>
      </div>
    </div>
  );
}
