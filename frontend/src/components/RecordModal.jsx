import React, { useCallback } from 'react';
import { Modal } from 'bootstrap';
import { Field } from './Field.jsx';

export function RecordModal({ record, onClose, onSave, books, members }) {
  const modalRef = useCallback(node => {
    if (!node || !record) return undefined;
    const modal = Modal.getOrCreateInstance(node);
    modal.show();
    const clear = () => onClose();
    node.addEventListener('hidden.bs.modal', clear, { once: true });
    return () => node.removeEventListener('hidden.bs.modal', clear);
  }, [record, onClose]);

  if (!record) return null;
  const { resource, values } = record;
  const label = resource === 'books' ? 'book' : resource === 'members' ? 'member' : resource === 'categories' ? 'category' : 'loan';

  async function submit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    let body;
    if (resource === 'books') body = { title: form.get('title'), author: form.get('author'), totalCopies: Number(form.get('totalCopies')), categories: String(form.get('categories') || '').split(',').map(value => value.trim()).filter(Boolean) };
    if (resource === 'members') body = { name: form.get('name'), email: form.get('email'), gender: form.get('gender'), city: form.get('city'), state: form.get('state'), pinCode: Number(form.get('pinCode') || 0) };
    if (resource === 'categories') body = { name: form.get('name') };
    if (resource === 'loans') body = { bookId: Number(form.get('bookId')), memberId: Number(form.get('memberId')) };
    if (await onSave(resource, values.id, body)) Modal.getInstance(event.currentTarget.closest('.modal'))?.hide();
  }

  return <div className="modal fade" ref={modalRef} tabIndex="-1" aria-hidden="true">
    <div className="modal-dialog modal-dialog-centered"><div className="modal-content">
      <div className="modal-header"><div><span className="eyebrow">LIBRARY RECORD</span><h2 className="modal-title fs-4">{values.id ? 'Edit' : 'Add'} {label}</h2></div><button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close" /></div>
      <form onSubmit={submit}>
        <div className="modal-body">
          {resource === 'books' && <>
            <Field label="Title" name="title" value={values.title} maxLength={180} />
            <Field label="Author" name="author" value={values.author} maxLength={140} />
            <Field label="Total copies" name="totalCopies" type="number" value={values.totalCopies ?? 1} min="0" />
            <Field label="Categories" name="categories" value={(values.categories || []).join(', ')} required={false} />
            <p className="field-hint">Separate multiple category names with commas.</p>
          </>}
          {resource === 'members' && <>
            <Field label="Full name" name="name" value={values.name} maxLength={100} />
            <Field label="Email" name="email" type="email" value={values.email} maxLength={190} />
            <Field label="Gender" name="gender" value={values.gender} required={false} maxLength={40} />
            <Field label="City" name="city" value={values.city} required={false} maxLength={100} />
            <Field label="State" name="state" value={values.state} required={false} maxLength={100} />
            <Field label="PIN code" name="pinCode" type="number" value={values.pinCode} required={false} min="0" />
          </>}
          {resource === 'categories' && <Field label="Category name" name="name" value={values.name} maxLength={100} />}
          {resource === 'loans' && <>
            <label className="form-label" htmlFor="field-bookId">Book</label>
            <select className="form-select mb-3" id="field-bookId" name="bookId" required>
              {books.filter(book => book.availableCopies > 0).map(book => <option key={book.id} value={book.id}>{book.title} ({book.availableCopies} available)</option>)}
            </select>
            <label className="form-label" htmlFor="field-memberId">Member</label>
            <select className="form-select" id="field-memberId" name="memberId" required>{members.map(member => <option key={member.id} value={member.id}>{member.name}</option>)}</select>
          </>}
        </div>
        <div className="modal-footer"><button type="button" className="btn btn-light" data-bs-dismiss="modal">Cancel</button><button className="btn btn-dark px-4">Save record</button></div>
      </form>
    </div></div>
  </div>;
}
