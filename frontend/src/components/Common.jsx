
import React from 'react';

export function SectionHeading({ title, subtitle, children }) {
  return <div className="section-heading mb-3"><div><h2>{title}</h2><div className="subtext">{subtitle}</div></div><div className="toolbar">{children}</div></div>;
}

export function EmptyState({ title, children }) {
  return <div className="panel-card empty-state"><strong>{title}</strong>{children}</div>;
}

export function StatCard({ label, value, icon }) {
  return <div className="stat-card"><div className="stat-top"><span>{label}</span><span className="stat-icon">{icon}</span></div><strong>{value}</strong></div>;
}

export function DataTable({ columns, children }) {
  return <div className="panel-card table-responsive"><table className="table"><thead><tr>{columns.map(column => <th key={column}>{column}</th>)}</tr></thead><tbody>{children}</tbody></table></div>;
}

export function StatusBadge({ status }) {
  const borrowed = status === 'BORROWED';
  return <span className={`badge ${borrowed ? 'badge-warm' : 'badge-soft'}`}>{borrowed ? 'On loan' : 'Returned'}</span>;
}

export function Actions({ onEdit, onDelete }) {
  return <div className="row-actions">{onEdit && <button className="icon-button" onClick={onEdit}>Edit</button>}<button className="icon-button" onClick={onDelete}>Delete</button></div>;
}
