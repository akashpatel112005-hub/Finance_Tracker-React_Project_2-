import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  MdDashboard as DashboardIcon,
  MdList as ListIcon,
  MdAddBox as AddBoxIcon,
  MdAccountBalanceWallet as WalletIcon,
  MdAnalytics as AnalyticsIcon
} from 'react-icons/md';

export default function Navigation() {
  return (
    <nav className="sidebar">
      {/* 💰 FinanceTracker */}
      <div className="sidebar-logo">
        <h2>💠 FinanceTracker</h2>
      </div>

      <ul className="nav-links">
        <li>
          <NavLink to="/dashboard" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <DashboardIcon /> <span>Dashboard</span>
          </NavLink>
        </li>
        <li>
          <NavLink to="/transactions" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <ListIcon /> <span>Transactions</span>
          </NavLink>
        </li>
        <li>
          <NavLink to="/transactions/new" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <AddBoxIcon /> <span>Add Transaction</span>
          </NavLink>
        </li>
        <li>
          <NavLink to="/budget" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <WalletIcon /> <span>Budget</span>
          </NavLink>
        </li>
        <li>
          <NavLink to="/analytics" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <AnalyticsIcon /> <span>Analytics</span>
          </NavLink>
        </li>
      </ul>
    </nav>
  );
}
