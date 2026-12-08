
import React from 'react';

export function Brand({ dark = false }) {
  return <div className={`brand-mark${dark ? ' brand-dark' : ''}`}><span className="brand-icon">N</span><span>Northstar<span className="brand-muted"> Library</span></span></div>;
}
