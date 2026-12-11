import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { api, refreshCsrf } from './services/api.js';
import { AuthScreen } from './components/AuthScreen.jsx';
import { Sidebar } from './components/Sidebar.jsx';
import { RecordModal } from './components/RecordModal.jsx';
import { ThemeToggle } from './components/ThemeToggle.jsx';
import { Dashboard } from './pages/Dashboard.jsx';
import { BooksPage, CategoriesPage, LoansPage, MembersPage } from './pages/LibraryPages.jsx';
import { ProfilePage } from './pages/ProfilePage.jsx';
import { pages } from './data/navigation.js';

const emptyData = { books: [], members: [], categories: [], loans: [] };
export default function App() {
  const [theme, setTheme] = useState(() => window.localStorage.getItem('library-theme') || 'light');
  const [user, setUser] = useState(null);
  const [registrationAvailable, setRegistrationAvailable] = useState(false);
  const [page, setPage] = useState('dashboard');
  const [data, setData] = useState(emptyData);
  const [summary, setSummary] = useState({ books: 0, members: 0, categories: 0, loans: 0 });
  const [query, setQuery] = useState('');
  const [searchText, setSearchText] = useState('');
  const [loading, setLoading] = useState(false);
  const [pageError, setPageError] = useState('');
  const [notice, setNotice] = useState(null);
  const [modalRecord, setModalRecord] = useState(null);
  const [reload, setReload] = useState(0);

  const load = useCallback(async () => {
    if (!user || page === 'profile') return;
    setLoading(true);
    setPageError('');
    try {
      if (page === 'dashboard') {
        const [stats, loans] = await Promise.all([api('/dashboard'), api('/loans')]);
        setSummary(stats);
        setData(current => ({ ...current, loans }));
      } else if (page === 'loans') {
        const [loans, books, members] = await Promise.all([api('/loans'), api('/books'), api('/members')]);
        setData(current => ({ ...current, loans, books, members }));
      } else {
        const endpoint = page === 'books' ? `/books${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ''}` : `/${page}`;
        const result = await api(endpoint);
        setData(current => ({ ...current, [page]: result }));
      }
    } catch (error) {
      setPageError(error.message);
    } finally {
      setLoading(false);
    }
  }, [user, page, query, reload]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.dataset.bsTheme = theme;
    window.localStorage.setItem('library-theme', theme);
  }, [theme]);

  useEffect(() => {
    let active = true;
    async function restoreSession() {
      try {
        await refreshCsrf();
        const currentUser = await api('/auth/me');
        if (active) setUser(currentUser);
      } catch {
        try {
          const setup = await api('/auth/setup');
          if (active) setRegistrationAvailable(setup.registrationAvailable);
        } catch { if (active) setRegistrationAvailable(false); }
      }
    }
    restoreSession();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!notice) return undefined;
    const timer = window.setTimeout(() => setNotice(null), 4200);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const showNotice = useCallback((message, type = 'success') => setNotice({ message, type }), []);
  const toggleTheme = useCallback(() => setTheme(current => current === 'light' ? 'dark' : 'light'), []);
  const changePage = useCallback(nextPage => { setPage(nextPage); setQuery(''); setSearchText(''); }, []);
  const searchBooks = useCallback(event => { event.preventDefault(); setQuery(searchText.trim()); }, [searchText]);
  const clearBookSearch = useCallback(() => { setQuery(''); setSearchText(''); }, []);
  const openModal = useCallback((resource, values = {}) => setModalRecord({ resource, values }), []);
  const closeModal = useCallback(() => setModalRecord(null), []);
  const refreshPage = useCallback(() => setReload(value => value + 1), []);

  async function signOut() {
    try { await api('/auth/logout', { method: 'POST' }); } catch { }
    setUser(null);
    setPage('dashboard');
    try { setRegistrationAvailable((await api('/auth/setup')).registrationAvailable); } catch { setRegistrationAvailable(false); }
  }

  async function saveRecord(resource, id, body) {
    const path = resource === 'loans' ? '/loans' : `/${resource}${id ? `/${id}` : ''}`;
    try {
      await api(path, { method: id ? 'PUT' : 'POST', body: JSON.stringify(body) });
      showNotice(resource === 'loans' ? 'Book issued successfully.' : 'Record saved successfully.');
      refreshPage();
      return true;
    } catch (error) {
      showNotice(error.message, 'error');
      return false;
    }
  }

  async function deleteRecord(resource, id, label) {
    if (!window.confirm(`Delete this ${label}? This action cannot be undone.`)) return;
    try {
      await api(`/${resource}/${id}`, { method: 'DELETE' });
      showNotice(`${label[0].toUpperCase()}${label.slice(1)} deleted.`);
      refreshPage();
    } catch (error) { showNotice(error.message, 'error'); }
  }

  async function returnBook(id) {
    try {
      await api(`/loans/${id}/return`, { method: 'POST' });
      showNotice('Book marked as returned.');
      refreshPage();
    } catch (error) { showNotice(error.message, 'error'); }
  }

  const view = useMemo(() => {
    if (page === 'dashboard') return <Dashboard summary={summary} loans={data.loans} onNavigate={changePage} />;
    if (page === 'books') return <BooksPage books={data.books} query={searchText} setQuery={setSearchText} onSearch={searchBooks} onClear={clearBookSearch} onAdd={() => openModal('books')} onEdit={book => openModal('books', book)} onDelete={(id, label) => deleteRecord('books', id, label)} />;
    if (page === 'members') return <MembersPage members={data.members} onAdd={() => openModal('members')} onEdit={member => openModal('members', member)} onDelete={(id, label) => deleteRecord('members', id, label)} />;
    if (page === 'categories') return <CategoriesPage categories={data.categories} onAdd={() => openModal('categories')} onDelete={(id, label) => deleteRecord('categories', id, label)} />;
    if (page === 'loans') return <LoansPage loans={data.loans} onAdd={() => openModal('loans')} onReturn={returnBook} />;
    if (page === 'profile') return <ProfilePage user={user} />;
    return null;
  }, [page, summary, data, query, searchText, searchBooks, clearBookSearch, user, changePage, openModal, deleteRecord]);

  if (!user) return <AuthScreen registrationAvailable={registrationAvailable} onAuth={setUser} theme={theme} onToggleTheme={toggleTheme} />;
  const title = pages.find(item => item.id === page)?.title || 'Overview';

  return <div className="app-shell">
    <Sidebar user={user} page={page} onNavigate={changePage} onSignOut={signOut} onProfile={() => changePage('profile')} />
    <main className="main-panel">
      <header className="topbar"><div><span className="eyebrow">LIBRARY WORKSPACE</span><h1>{title}</h1></div><div className="topbar-tools"><div className="topbar-date">{new Intl.DateTimeFormat(undefined, { dateStyle: 'full' }).format(new Date())}</div><ThemeToggle theme={theme} onToggle={toggleTheme} /></div></header>
      {notice && <div className={`alert alert-${notice.type === 'error' ? 'danger' : 'success'}`} role="status">{notice.message}</div>}
      {pageError && <div className="alert alert-danger" role="alert">{pageError}</div>}
      {loading ? <div className="empty-state">Loading your library…</div> : view}
      <footer>Northstar Library <span>·</span> A calmer way to manage your collection</footer>
    </main>
    <RecordModal record={modalRecord} onClose={closeModal} onSave={saveRecord} books={data.books} members={data.members} />
  </div>;
}
