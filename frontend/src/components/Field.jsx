
import React from 'react';

export function Field({ label, name, type = 'text', value, required = true, ...props }) {
  return (
    <div className="mb-3">
      <label className="form-label" htmlFor={`field-${name}`}>{label}</label>
      <input className="form-control" id={`field-${name}`} name={name} type={type} defaultValue={value} required={required} {...props} />
    </div>
  );
}
