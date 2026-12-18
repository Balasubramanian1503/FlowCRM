
import { useEffect, useMemo, useState } from 'react';
import {
  Activity, ArrowDownUp, Bell, ChartNoAxesCombined,
  CheckCircle2, ChevronDown, CircleHelp, Clock3,
  Inbox, LayoutDashboard, LogOut, Plus, Search,
  Send, Settings, ShieldCheck, Users, X, Pencil,
  Trash2, Phone, Building2, Mail, Eye
} from 'lucide-react';

const API = const API = import.meta.env.VITE_API_URL || 'http://localhost:4000/api/v1';

type Ticket = {
  id: string;
  subject: string;
  description: string;
  status: string;
  priority: string;
  category: string;
  customer?: { name: string; email?: string } | null;
  createdAt: string;
};

type Contact = {
  id: string;
  name: string;
  email?: string | null;
  phone?: string | null;
  company?: string | null;
  jobTitle?: string | null;
  notes?: string | null;
  createdAt?: string;
};

type ContactForm = {
  name: string;
  email: string;
  phone: string;
  company: string;
  jobTitle: string;
  notes: string;
};

const emptyContact: ContactForm = {
  name: '',
  email: '',
  phone: '',
  company: '',
  jobTitle: '',
  notes: ''
};

const emptyTicket = {
  subject: '',
  description: '',
  priority: 'MEDIUM',
  category: 'General',
  customerId: ''
};

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('flow_token') || '');
  const [view, setView] = useState('Overview');

  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [stats, setStats] = useState<any>({
    total: 0, open: 0, inProgress: 0,
    waiting: 0, resolved: 0, urgent: 0
  });

  const [contacts, setContacts] = useState<Contact[]>([]);
  const [search, setSearch] = useState('');
  const [customerSearch, setCustomerSearch] = useState('');
  const [filter, setFilter] = useState('ALL');

  const [modal, setModal] = useState(false);
  const [contactModal, setContactModal] = useState(false);
  const [editingContact, setEditingContact] = useState<Contact | null>(null);
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState(emptyTicket);
  const [contactForm, setContactForm] = useState<ContactForm>(emptyContact);

  const [auth, setAuth] = useState({
    name: '', email: '', password: ''
  });
  const [register, setRegister] = useState(false);

  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`
  };

  async function request(path: string, options: any = {}) {
    const response = await fetch(API + path, {
      ...options,
      headers: { ...headers, ...options.headers }
    });

    const result = response.status === 204 ? null : await response.json();

    if (!response.ok) {
      throw new Error(result?.message || 'Request failed');
    }

    return result?.data;
  }

  async function load() {
    try {
      const [ticketData, statsData, contactData] = await Promise.all([
        request('/tickets?limit=100'),
        request('/tickets/stats'),
        request('/contacts?limit=100')
      ]);

      setTickets(ticketData.items || []);
      setStats(statsData || {});
      setContacts(contactData.items || []);
    } catch (err: any) {
      setError(err.message);
    }
  }

  useEffect(() => {
    if (token) load();
  }, [token]);

  async function submitAuth(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    try {
      const response = await fetch(
        API + '/auth/' + (register ? 'register' : 'login'),
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(auth)
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Authentication failed');
      }

      localStorage.setItem('flow_token', result.data.token);
      setToken(result.data.token);
    } catch (err: any) {
      setError(err.message);
    }
  }

  async function saveTicket(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');

    try {
      await request('/tickets', {
        method: 'POST',
        body: JSON.stringify({
          ...form,
          customerId: form.customerId || null
        })
      });

      setModal(false);
      setForm(emptyTicket);
      await load();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function updateStatus(ticket: Ticket, status: string) {
    try {
      await request('/tickets/' + ticket.id, {
        method: 'PATCH',
        body: JSON.stringify({ status })
      });

      await load();
    } catch (err: any) {
      setError(err.message);
    }
  }

  function openAddContact() {
    setEditingContact(null);
    setContactForm(emptyContact);
    setContactModal(true);
  }

  function openEditContact(contact: Contact) {
    setEditingContact(contact);

    setContactForm({
      name: contact.name || '',
      email: contact.email || '',
      phone: contact.phone || '',
      company: contact.company || '',
      jobTitle: contact.jobTitle || '',
      notes: contact.notes || ''
    });

    setContactModal(true);
  }

  async function saveContact(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');

    try {
      const payload = {
        name: contactForm.name.trim(),
        email: contactForm.email.trim(),
        phone: contactForm.phone.trim(),
        company: contactForm.company.trim(),
        jobTitle: contactForm.jobTitle.trim(),
        notes: contactForm.notes.trim()
      };

      await request(
        editingContact ? `/contacts/${editingContact.id}` : '/contacts',
        {
          method: editingContact ? 'PATCH' : 'POST',
          body: JSON.stringify(payload)
        }
      );

      setContactModal(false);
      setEditingContact(null);
      setContactForm(emptyContact);
      await load();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function deleteContact(contact: Contact) {
    if (!window.confirm(`Are you sure you want to delete ${contact.name}?`)) {
      return;
    }

    try {
      await request(`/contacts/${contact.id}`, { method: 'DELETE' });

      if (selectedContact?.id === contact.id) {
        setSelectedContact(null);
      }

      await load();
    } catch (err: any) {
      setError(err.message);
    }
  }

  const visible = useMemo(() => tickets.filter(ticket =>
    (filter === 'ALL' || ticket.status === filter) &&
    `${ticket.subject} ${ticket.description} ${ticket.customer?.name || ''}`
      .toLowerCase().includes(search.toLowerCase())
  ), [tickets, filter, search]);

  const visibleContacts = useMemo(() => {
    const term = customerSearch.toLowerCase();

    return contacts.filter(contact =>
      `${contact.name} ${contact.email || ''} ${contact.phone || ''} ${contact.company || ''}`
        .toLowerCase().includes(term)
    );
  }, [contacts, customerSearch]);

  if (!token) {
    return (
      <main className="auth">
        <div className="auth-card">
          <div className="brand-mark">F</div>
          <p className="eyebrow">FLOWCRM SUPPORT DESK</p>
          <h1>{register ? 'Create your workspace' : 'Welcome back'}</h1>
          <p className="muted">
            A calmer way to keep every customer conversation moving.
          </p>

          <form onSubmit={submitAuth}>
            {register && (
              <input
                placeholder="Your name"
                required
                value={auth.name}
                onChange={e => setAuth({ ...auth, name: e.target.value })}
              />
            )}

            <input
              type="email"
              placeholder="Work email"
              required
              value={auth.email}
              onChange={e => setAuth({ ...auth, email: e.target.value })}
            />

            <input
              type="password"
              placeholder="Password (8+ characters)"
              minLength={8}
              required
              value={auth.password}
              onChange={e => setAuth({ ...auth, password: e.target.value })}
            />

            <button className="primary full">
              {register ? 'Create account' : 'Sign in'}
            </button>
          </form>

          {error && <p className="error">{error}</p>}

          <p className="switch" onClick={() => setRegister(!register)}>
            {register
              ? 'Already have an account? Sign in'
              : 'New to FlowCRM? Create an account'}
          </p>

          <div className="secure">
            <ShieldCheck size={15} />
            Your workspace is private and protected
          </div>
        </div>
      </main>
    );
  }

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="logo">
          <div className="brand-mark small">F</div>
          <span>flowcrm</span>
          <span className="tag">SUPPORT</span>
        </div>

        <div className="workspace">
          <div className="avatar">W</div>
          <div>
            <b>Support workspace</b>
            <small>Customer operations</small>
          </div>
          <ChevronDown size={15} />
        </div>

        <p className="nav-label">WORKSPACE</p>

        {[
          ['Overview', LayoutDashboard],
          ['Tickets', Inbox],
          ['Customers', Users],
          ['Insights', ChartNoAxesCombined]
        ].map(([name, Icon]: any) => (
          <button
            key={name}
            className={'nav ' + (view === name ? 'active' : '')}
            onClick={() => setView(name)}
          >
            <Icon size={18} />
            {name}
            {name === 'Tickets' && (
              <span className="nav-count">{stats.open || 0}</span>
            )}
          </button>
        ))}

        <p className="nav-label second">PREFERENCES</p>

        <button
          className={'nav ' + (view === 'Settings' ? 'active' : '')}
          onClick={() => setView('Settings')}
        >
          <Settings size={18} />
          Settings
        </button>

        <div className="sidebar-bottom">
          <div className="help">
            <CircleHelp size={18} />
            <div>
              <b>Need a hand?</b>
              <small>Visit our help center</small>
            </div>
          </div>

          <button
            className="nav"
            onClick={() => {
              localStorage.removeItem('flow_token');
              setToken('');
            }}
          >
            <LogOut size={18} />
            Sign out
          </button>
        </div>
      </aside>

      <main className="main">
        <header>
          <div>
            <p className="eyebrow">
              CUSTOMER SUPPORT / {view.toUpperCase()}
            </p>
            <h1>{view === 'Overview' ? 'Good morning.' : view}</h1>
            <p className="muted">
              Here's what's happening with your customer conversations.
            </p>
          </div>

          <div className="header-actions">
            <button className="icon-btn">
              <Bell size={18} />
              <i />
            </button>

            <div className="profile">
              <div className="avatar">W</div>
              <div>
                <b>Workspace Admin</b>
                <small>Support agent</small>
              </div>
            </div>
          </div>
        </header>

        {error && (
          <div className="notice">
            {error}
            <button onClick={() => setError('')}>
              <X size={14} />
            </button>
          </div>
        )}

        {view === 'Overview' && (
          <>
            <div className="welcome">
              <div>
                <span className="welcome-label">YOUR SUPPORT PULSE</span>
                <h2>Every conversation counts.</h2>
                <p>
                  Stay on top of customer needs and make every response feel personal.
                </p>
              </div>

              <div className="welcome-art">
                <div className="art-circle"><HeadsetIcon /></div>
                <div className="floating f1">✦</div>
                <div className="floating f2">↗</div>
              </div>
            </div>

            <section className="metrics">
              {[
                ['Total tickets', stats.total, Inbox, '#e9efff'],
                ['Open', stats.open, Activity, '#fff1e8'],
                ['In progress', stats.inProgress, Clock3, '#f2edff'],
                ['Resolved', stats.resolved, CheckCircle2, '#e9f8f0']
              ].map(([label, value, Icon, bg]: any) => (
                <div className="metric" key={label}>
                  <div className="metric-top">
                    <span>{label}</span>
                    <span className="metric-icon" style={{ background: bg }}>
                      <Icon size={17} />
                    </span>
                  </div>
                  <strong>{value}</strong>
                  <small>Across your workspace</small>
                </div>
              ))}
            </section>

            <section className="content-card">
              <div className="section-head">
                <div>
                  <h3>Recent tickets</h3>
                  <p>Keep the latest customer requests moving.</p>
                </div>
                <button className="primary" onClick={() => setModal(true)}>
                  <Plus size={17} /> New ticket
                </button>
              </div>

              <TicketTable rows={visible.slice(0, 5)} updateStatus={updateStatus} />

              <button className="text-btn" onClick={() => setView('Tickets')}>
                View all tickets →
              </button>
            </section>
          </>
        )}

        {view === 'Tickets' && (
          <section className="content-card ticket-page">
            <div className="section-head">
              <div>
                <h3>All tickets</h3>
                <p>Manage, prioritize and resolve customer requests.</p>
              </div>
              <button className="primary" onClick={() => setModal(true)}>
                <Plus size={17} /> Create ticket
              </button>
            </div>

            <div className="toolbar">
              <div className="search">
                <Search size={17} />
                <input
                  placeholder="Search tickets or customers..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
              </div>

              <select value={filter} onChange={e => setFilter(e.target.value)}>
                <option value="ALL">All statuses</option>
                {['OPEN', 'IN_PROGRESS', 'WAITING', 'RESOLVED', 'CLOSED'].map(status => (
                  <option key={status} value={status}>
                    {status.replace('_', ' ')}
                  </option>
                ))}
              </select>
            </div>

            <TicketTable rows={visible} updateStatus={updateStatus} />
          </section>
        )}

        {view === 'Customers' && (
          <section className="content-card customer-page">
            <div className="section-head">
              <div>
                <h3>Customers</h3>
                <p>Manage your customer contacts and their information.</p>
              </div>
              <button className="primary" onClick={openAddContact}>
                <Plus size={17} /> Add customer
              </button>
            </div>

            <div className="customer-summary">
              <div className="customer-summary-icon"><Users size={20} /></div>
              <div>
                <small>Total customers</small>
                <strong>{contacts.length}</strong>
              </div>
            </div>

            <div className="toolbar">
              <div className="search">
                <Search size={17} />
                <input
                  placeholder="Search by name, email, phone or company..."
                  value={customerSearch}
                  onChange={e => setCustomerSearch(e.target.value)}
                />
              </div>
            </div>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>CUSTOMER</th>
                    <th>EMAIL</th>
                    <th>PHONE</th>
                    <th>COMPANY</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>

                <tbody>
                  {visibleContacts.map(contact => (
                    <tr key={contact.id}>
                      <td>
                        <div className="customer-cell">
                          <div className="avatar">
                            {contact.name?.[0]?.toUpperCase()}
                          </div>
                          <div>
                            <b>{contact.name}</b>
                            <small>{contact.jobTitle || 'Customer'}</small>
                          </div>
                        </div>
                      </td>
                      <td>{contact.email || '—'}</td>
                      <td>{contact.phone || '—'}</td>
                      <td>{contact.company || 'Individual'}</td>
                      <td>
                        <div className="customer-actions">
                          <button title="View details" onClick={() => setSelectedContact(contact)}>
                            <Eye size={15} />
                          </button>
                          <button title="Edit customer" onClick={() => openEditContact(contact)}>
                            <Pencil size={15} />
                          </button>
                          <button title="Delete customer" className="delete-action" onClick={() => deleteContact(contact)}>
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {!visibleContacts.length && (
                <div className="empty">
                  <Users size={30} />
                  <b>{customerSearch ? 'No matching customers' : 'No customers yet'}</b>
                  <span>
                    {customerSearch
                      ? 'Try another search.'
                      : 'Add your first customer to get started.'}
                  </span>
                  {!customerSearch && (
                    <button className="primary" onClick={openAddContact}>
                      <Plus size={16} /> Add customer
                    </button>
                  )}
                </div>
              )}
            </div>
          </section>
        )}

        {view === 'Insights' && (
          <section className="content-card">
            <h3>Support insights</h3>
            <p className="muted">A live snapshot of your support workload.</p>
            <div className="insight-row">
              {[
                ['Open workload', stats.open],
                ['Urgent unresolved', stats.urgent],
                ['Waiting on customer', stats.waiting],
                ['Resolved tickets', stats.resolved]
              ].map(([label, value]: any) => (
                <div key={label}>
                  <small>{label}</small>
                  <strong>{value}</strong>
                </div>
              ))}
            </div>
          </section>
        )}

        {view === 'Settings' && (
          <section className="content-card">
            <h3>Workspace settings</h3>
            <p className="muted">Your FlowCRM support workspace is active.</p>
            <div className="secure">
              <ShieldCheck />
              Authenticated session · PostgreSQL-backed workspace
            </div>
          </section>
        )}

        <footer>
          © 2026 FlowCRM
          <span>Thoughtful support starts here.</span>
        </footer>
      </main>

      {modal && (
        <div className="overlay">
          <form className="modal" onSubmit={saveTicket}>
            <div className="modal-head">
              <div>
                <p className="eyebrow">CUSTOMER SUPPORT</p>
                <h2>Create a ticket</h2>
              </div>
              <button type="button" className="icon-btn" onClick={() => setModal(false)}>
                <X />
              </button>
            </div>

            <label>
              Subject
              <input
                required minLength={3} maxLength={180}
                value={form.subject}
                onChange={e => setForm({ ...form, subject: e.target.value })}
                placeholder="What does the customer need help with?"
              />
            </label>

            <label>
              Description
              <textarea
                required minLength={5} rows={4}
                value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })}
                placeholder="Add useful context for the support team..."
              />
            </label>

            <div className="form-row">
              <label>
                Priority
                <select value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })}>
                  {['LOW', 'MEDIUM', 'HIGH', 'URGENT'].map(x => <option key={x}>{x}</option>)}
                </select>
              </label>
              <label>
                Category
                <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                  {['General', 'Billing', 'Technical', 'Account', 'Delivery', 'Feedback'].map(x => <option key={x}>{x}</option>)}
                </select>
              </label>
            </div>

            <label>
              Customer (optional)
              <select value={form.customerId} onChange={e => setForm({ ...form, customerId: e.target.value })}>
                <option value="">No customer linked</option>
                {contacts.map(contact => (
                  <option key={contact.id} value={contact.id}>
                    {contact.name} — {contact.email}
                  </option>
                ))}
              </select>
            </label>

            <div className="modal-actions">
              <button type="button" className="secondary" onClick={() => setModal(false)}>
                Cancel
              </button>
              <button className="primary" disabled={busy}>
                <Send size={16} /> {busy ? 'Creating...' : 'Create ticket'}
              </button>
            </div>
          </form>
        </div>
      )}

      {contactModal && (
        <div className="overlay">
          <form className="modal contact-modal" onSubmit={saveContact}>
            <div className="modal-head">
              <div>
                <p className="eyebrow">CUSTOMER MANAGEMENT</p>
                <h2>{editingContact ? 'Edit customer' : 'Add new customer'}</h2>
              </div>
              <button type="button" className="icon-btn" onClick={() => setContactModal(false)}>
                <X />
              </button>
            </div>

            <label>
              Full name *
              <input
                required minLength={2} maxLength={120}
                placeholder="Enter customer name"
                value={contactForm.name}
                onChange={e => setContactForm({ ...contactForm, name: e.target.value })}
              />
            </label>

            <div className="form-row">
              <label>
                Email address
                <input
                  type="email" maxLength={255}
                  placeholder="customer@example.com"
                  value={contactForm.email}
                  onChange={e => setContactForm({ ...contactForm, email: e.target.value })}
                />
              </label>
              <label>
                Phone number
                <input
                  maxLength={30}
                  placeholder="Enter phone number"
                  value={contactForm.phone}
                  onChange={e => setContactForm({ ...contactForm, phone: e.target.value })}
                />
              </label>
            </div>

            <div className="form-row">
              <label>
                Company
                <input
                  maxLength={120}
                  placeholder="Company name"
                  value={contactForm.company}
                  onChange={e => setContactForm({ ...contactForm, company: e.target.value })}
                />
              </label>
              <label>
                Job title
                <input
                  maxLength={120}
                  placeholder="Job title"
                  value={contactForm.jobTitle}
                  onChange={e => setContactForm({ ...contactForm, jobTitle: e.target.value })}
                />
              </label>
            </div>

            <label>
              Notes
              <textarea
                rows={3} maxLength={5000}
                placeholder="Additional customer information..."
                value={contactForm.notes}
                onChange={e => setContactForm({ ...contactForm, notes: e.target.value })}
              />
            </label>

            <div className="modal-actions">
              <button type="button" className="secondary" onClick={() => setContactModal(false)}>
                Cancel
              </button>
              <button className="primary" disabled={busy}>
                <Plus size={16} />
                {busy ? 'Saving...' : editingContact ? 'Save changes' : 'Add customer'}
              </button>
            </div>
          </form>
        </div>
      )}

      {selectedContact && (
        <div className="overlay">
          <div className="modal">
            <div className="modal-head">
              <div>
                <p className="eyebrow">CUSTOMER DETAILS</p>
                <h2>{selectedContact.name}</h2>
              </div>
              <button className="icon-btn" onClick={() => setSelectedContact(null)}>
                <X />
              </button>
            </div>

            <div className="contact-details">
              <p><Mail size={16} /> {selectedContact.email || 'No email provided'}</p>
              <p><Phone size={16} /> {selectedContact.phone || 'No phone provided'}</p>
              <p><Building2 size={16} /> {selectedContact.company || 'Individual customer'}</p>
              <p><Users size={16} /> {selectedContact.jobTitle || 'No job title provided'}</p>
            </div>

            {selectedContact.notes && (
              <div className="contact-notes">
                <b>Notes</b>
                <p>{selectedContact.notes}</p>
              </div>
            )}

            <div className="modal-actions">
              <button className="secondary" onClick={() => setSelectedContact(null)}>
                Close
              </button>
              <button
                className="primary"
                onClick={() => {
                  const contact = selectedContact;
                  setSelectedContact(null);
                  openEditContact(contact);
                }}
              >
                <Pencil size={15} /> Edit customer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function TicketTable({ rows, updateStatus }: any) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Ticket</th>
            <th>Customer</th>
            <th>Priority</th>
            <th>Status</th>
            <th>Updated</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {rows.map((ticket: Ticket) => (
            <tr key={ticket.id}>
              <td>
                <div className="ticket-title">
                  <span className="ticket-id">#{ticket.id.slice(0, 6).toUpperCase()}</span>
                  <b>{ticket.subject}</b>
                  <small>{ticket.category}</small>
                </div>
              </td>
              <td>{ticket.customer?.name || '—'}</td>
              <td>
                <span className={'priority ' + ticket.priority.toLowerCase()}>
                  {ticket.priority.toLowerCase()}
                </span>
              </td>
              <td>
                <select
                  className={'status ' + ticket.status.toLowerCase()}
                  value={ticket.status}
                  onChange={e => updateStatus(ticket, e.target.value)}
                >
                  {['OPEN', 'IN_PROGRESS', 'WAITING', 'RESOLVED', 'CLOSED'].map(status => (
                    <option key={status} value={status}>{status.replace('_', ' ')}</option>
                  ))}
                </select>
              </td>
              <td>{new Date(ticket.createdAt).toLocaleDateString()}</td>
              <td><ArrowDownUp size={15} className="subtle" /></td>
            </tr>
          ))}
        </tbody>
      </table>

      {!rows.length && (
        <div className="empty">
          <Inbox size={28} />
          <b>Nothing in the queue</b>
          <span>Try another filter or create a new ticket.</span>
        </div>
      )}
    </div>
  );
}

function HeadsetIcon() {
  return <div className="headset">◖<span>••</span>◗</div>;
}
