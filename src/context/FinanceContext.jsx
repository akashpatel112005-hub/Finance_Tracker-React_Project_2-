import { createContext, useContext } from 'react';
import useLocalStorage from '../hooks/useLocalStrorage';
import { v4 as uuidv4 } from 'uuid';

const FinanceContext = createContext();

export function FinanceProvider({ children }) {
  const [transactions, setTransactions] = useLocalStorage('transactions', []);
  const [budget, setBudget] = useLocalStorage('budget', { monthlyBudget: 0 });

  const addTransaction = (transaction) => {
    setTransactions([
      ...transactions,
      { ...transaction, id: uuidv4() }
    ]);
  };

  const updateTransaction = (id, updatedTransaction) => {
    setTransactions(
      transactions.map((t) => (t.id === id ? { ...updatedTransaction, id } : t))
    );
  };

  const deleteTransaction = (id) => {
    setTransactions(transactions.filter((t) => t.id !== id));
  };

  const updateBudget = (amount) => {
    setBudget({ monthlyBudget: Number(amount) });
  };

  return (
    <FinanceContext.Provider
      value={{
        transactions,
        addTransaction,
        updateTransaction,
        deleteTransaction,
        budget,
        updateBudget
      }}
    >
      {children}
    </FinanceContext.Provider>
  );
}

export const useFinance = () => useContext(FinanceContext);
