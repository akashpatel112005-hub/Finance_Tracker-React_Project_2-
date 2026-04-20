import React, { useState, useEffect } from 'react';

export default function CurrencyConverter() {

  const [rates, setRates] = useState(null);

  const [amount, setAmount] = useState(1);

  const [fromCurrency, setFromCurrency] = useState('USD');
  const [toCurrency, setToCurrency] = useState('INR');

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);

    fetch(`https://api.exchangerate-api.com/v4/latest/${fromCurrency}`)
      .then(res => res.json())
      .then(data => {
        setRates(data.rates);
        setLoading(false);
      })
      .catch(err => {
        console.error('Something went wrong', err);
        setLoading(false);
      });

  }, [fromCurrency]);

  const currencies = rates ? Object.keys(rates) : ['USD', 'INR', 'EUR', 'GBP'];

  const convertedAmount = rates ? (amount * rates[toCurrency]).toFixed(2) : 0;

  return (
    <div className="card">
      <h2 style={{ marginBottom: '1rem', fontSize: '1.25rem' }}>Currency Converter</h2>

      <div style={{ display: 'flex', gap: '1rem', flexDirection: 'column' }}>

        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label">Amount</label>
          <input
            type="number"
            className="form-input"
            value={amount}
            onChange={(e) => setAmount(Number(e.target.value))}
            min="0"
          />
        </div>

        <div style={{ display: 'flex', gap: '1rem' }}>
          <div className="form-group" style={{ flex: 1, marginBottom: 0 }}>
            <label className="form-label">From</label>
            <select className="form-select" value={fromCurrency} onChange={(e) => setFromCurrency(e.target.value)}>
              {currencies.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <div className="form-group" style={{ flex: 1, marginBottom: 0 }}>
            <label className="form-label">To</label>
            <select className="form-select" value={toCurrency} onChange={(e) => setToCurrency(e.target.value)}>
              {currencies.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>

        <div style={{ marginTop: '1rem', padding: '1rem', background: 'rgba(255,255,255,0.05)', borderRadius: 'var(--radius-md)' }}>
          {loading ? (
            <p>Loading rates...</p>
          ) : (
            <div style={{ textAlign: 'center' }}>
              <span style={{ fontSize: '1.5rem', fontWeight: 600 }}>{convertedAmount} {toCurrency}</span>
              <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                1 {fromCurrency} = {rates ? rates[toCurrency] : '...'} {toCurrency}
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
