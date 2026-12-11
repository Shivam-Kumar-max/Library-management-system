import React from 'react';
import { SectionHeading } from '../components/Common.jsx';

export function ProfilePage({ user }) {
  const initial = user.name.trim().charAt(0).toUpperCase();
  return <>
    <SectionHeading title="Your profile" subtitle="Account details for your library workspace." />
    <section className="profile-card">
      <div className="profile-large-avatar" aria-hidden="true">{initial}</div>
      <div className="profile-details">
        <div><span>Name</span><strong>{user.name}</strong></div>
        <div><span>Email address</span><strong>{user.email}</strong></div>
        <div><span>Workspace</span><strong>Northstar Library</strong></div>
        <div><span>Account status</span><strong><span className="profile-status-dot" /> Active</strong></div>
      </div>
    </section>
  </>;
}
