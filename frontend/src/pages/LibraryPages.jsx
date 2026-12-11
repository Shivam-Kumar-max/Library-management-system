import React from 'react';
import { Actions, DataTable, EmptyState, SectionHeading, StatusBadge } from '../components/Common.jsx';

export function BooksPage({ books, query, setQuery, onSearch, onClear, onAdd, onEdit, onDelete }) {
  return <>
    <SectionHeading title="Collection" subtitle={`${books.length} ${books.length === 1 ? 'title' : 'titles'} in your catalogue`}>
      <form className="book-search" role="search" onSubmit={onSearch}>
        <input className="form-control search-box" placeholder="Search title or author" aria-label="Search books" value={query} onChange={event => setQuery(event.target.value)} />
        <button className="btn btn-outline-secondary btn-sm" type="submit">Search</button>
        {query && <button className="btn btn-light btn-sm" type="button" onClick={onClear}>Clear</button>}
      </form>
      <button className="btn btn-dark btn-sm" onClick={onAdd}>+ Add book</button>
    </SectionHeading>
    {books.length ? <DataTable columns={['Title', 'Category', 'Copies', '']}>
      {books.map(book => <tr key={book.id}>
        <td><div className="table-title">{book.title}</div><div className="subtext">by {book.author}</div></td>
        <td>{book.categories.map(category => <span className="badge badge-soft me-1" key={category}>{category}</span>)}</td>
        <td><span className="table-title">{book.availableCopies}</span><span className="subtext"> / {book.totalCopies} available</span></td>
        <td><Actions onEdit={() => onEdit(book)} onDelete={() => onDelete(book.id, 'book')} /></td>
      </tr>)}
    </DataTable> : <EmptyState title="No books found">Add a title or change your search.</EmptyState>}
  </>;
}

export function MembersPage({ members, onAdd, onEdit, onDelete }) {
  return <>
    <SectionHeading title="Membership" subtitle={`${members.length} registered ${members.length === 1 ? 'member' : 'members'}`}><button className="btn btn-dark btn-sm" onClick={onAdd}>+ Add member</button></SectionHeading>
    {members.length ? <DataTable columns={['Member', 'Email', 'Location', '']}>
      {members.map(member => <tr key={member.id}><td className="table-title">{member.name}</td><td>{member.email}</td><td>{[member.city, member.state].filter(Boolean).join(', ') || '—'}</td><td><Actions onEdit={() => onEdit(member)} onDelete={() => onDelete(member.id, 'member')} /></td></tr>)}
    </DataTable> : <EmptyState title="No members yet">Add a member to start tracking loans.</EmptyState>}
  </>;
}

export function CategoriesPage({ categories, onAdd, onDelete }) {
  return <>
    <SectionHeading title="Categories" subtitle={`${categories.length} labels help keep the collection organised`}><button className="btn btn-dark btn-sm" onClick={onAdd}>+ Add category</button></SectionHeading>
    {categories.length ? <DataTable columns={['Category', '']}>
      {categories.map(category => <tr key={category.id}><td className="table-title">{category.name}</td><td><Actions onDelete={() => onDelete(category.id, 'category')} /></td></tr>)}
    </DataTable> : <EmptyState title="No categories yet">Add one here or while creating a book.</EmptyState>}
  </>;
}

export function LoansPage({ loans, onAdd, onReturn }) {
  return <>
    <SectionHeading title="Circulation" subtitle={`${loans.length} total loan ${loans.length === 1 ? 'record' : 'records'}`}><button className="btn btn-dark btn-sm" onClick={onAdd}>+ Issue a book</button></SectionHeading>
    {loans.length ? <DataTable columns={['Book', 'Member', 'Issue date', 'Status', '']}>
      {[...loans].reverse().map(loan => <tr key={loan.id}><td className="table-title">{loan.book}</td><td>{loan.member}</td><td>{loan.issueDate}</td><td><StatusBadge status={loan.status} /></td><td>{loan.status === 'BORROWED' && <button className="icon-button" onClick={() => onReturn(loan.id)}>Mark returned</button>}</td></tr>)}
    </DataTable> : <EmptyState title="No loans yet">Issue a book to begin tracking circulation.</EmptyState>}
  </>;
}
