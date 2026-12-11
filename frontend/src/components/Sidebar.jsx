import React from 'react';
import { Brand } from './Brand.jsx';
import { pages } from '../data/navigation.js';

export function Sidebar({ user, page, onNavigate, onSignOut, onProfile }) {
  return (
    <aside className="sidebar">
      <Brand />
      <div className="sidebar-label">WORKSPACE</div>
      <nav className="nav flex-column" aria-label="Main navigation">
        {pages.map(item => <button key={item.id} className={`nav-link${page === item.id ? ' active' : ''}`} onClick={() => onNavigate(item.id)}><span>{item.icon}</span>{item.title}</button>)}
      </nav>
      <div className="sidebar-bottom">
        <button className="profile-button" type="button" onClick={onProfile} aria-label="Open profile" title="Profile">
        <span className="profile-avatar">{user.name.trim().charAt(0).toUpperCase()}</span>
        <span className="profile-copy"><strong>{user.name}</strong><span>{user.email}</span></span>
        </button>
        <button className="signout" onClick={onSignOut} aria-label="Sign out" title="Sign out">↪</button>
      </div>
    </aside>
  );
}
