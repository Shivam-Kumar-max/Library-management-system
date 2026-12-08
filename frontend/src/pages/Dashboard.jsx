import React from 'react';
import { DataTable, EmptyState, StatCard, StatusBadge } from '../components/Common.jsx';

export function Dashboard({ summary, loans, onNavigate }) {
  const recent = [...loans].reverse().slice(0, 5);
  return <>
    <div className="hero-card">
      <div className="hero-copy"><span className="eyebrow">YOUR LIBRARY AT A GLANCE</span><h2>A well-run library starts here.</h2><p>Keep your books, members and lending activity in one place.</p></div>
      <div className="hero-stat"><span>ACTIVE LOANS</span><strong>{loans.filter(loan => loan.status === 'BORROWED').length}</strong></div>
    </div>
    <div className="stat-grid">
      <StatCard label="Books in collection" value={summary.books} icon="▤" />
      <StatCard label="Registered members" value={summary.members} icon="♙" />
      <StatCard label="Book categories" value={summary.categories} icon="◈" />
      <StatCard label="Loan records" value={summary.loans} icon="↗" />
    </div>
    <div className="section-heading"><h2>Recent loan activity</h2><button className="btn btn-sm btn-light" onClick={() => onNavigate('loans')}>View all loans</button></div>
    {recent.length ? <DataTable columns={['Book', 'Member', 'Issued', 'Status']}>
      {recent.map(loan => <tr key={loan.id}><td className="table-title">{loan.book}</td><td>{loan.member}</td><td>{loan.issueDate}</td><td><StatusBadge status={loan.status} /></td></tr>)}
    </DataTable> : <EmptyState title="No loan activity yet">New checkouts will appear here.</EmptyState>}
  </>;
}
