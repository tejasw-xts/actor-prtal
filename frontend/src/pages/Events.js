import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import API from '../utils/api';
import toast from 'react-hot-toast';

const TYPES = ['all', 'audition', 'workshop', 'festival', 'seminar', 'other'];
const TYPE_COLORS = { audition: '#e50914', workshop: '#4a90e2', festival: '#f5a623', seminar: '#7ed321', other: '#888' };
const TYPE_ICONS  = { audition: '🎭', workshop: '🎓', festival: '🎪', seminar: '📢', other: '📅' };

const Events = () => {
  const { user }                = useAuth();
  const [events, setEvents]     = useState([]);
  const [total, setTotal]       = useState(0);
  const [loading, setLoading]   = useState(true);
  const [type, setType]         = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [interested, setInterested] = useState(new Set());
  const [form, setForm]         = useState({ title: '', description: '', type: 'audition', location: '', date: '', link: '' });

  const load = (t = type) => {
    setLoading(true);
    const q = t !== 'all' ? `?type=${t}` : '';
    API.get(`/events${q}`)
      .then(r => { setEvents(r.data.events); setTotal(r.data.total); })
      .catch(() => toast.error('Failed to load'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [type]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.post('/events', form);
      toast.success('Event posted!');
      setShowForm(false);
      setForm({ title: '', description: '', type: 'audition', location: '', date: '', link: '' });
      load();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to post'); }
  };

  const handleInterest = async (id) => {
    if (!user) return toast.error('Please login to mark interest');
    try {
      const r = await API.post(`/events/${id}/interest`);
      if (r.data.interested) {
        setInterested(prev => new Set([...prev, id]));
        toast.success('Marked as interested! ⭐');
      } else {
        setInterested(prev => { const s = new Set(prev); s.delete(id); return s; });
        toast.success('Interest removed');
      }
      load();
    } catch { toast.error('Failed'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this event?')) return;
    try { await API.delete(`/events/${id}`); toast.success('Deleted'); load(); }
    catch { toast.error('Failed to delete'); }
  };

  const formatDate = (d) => new Date(d).toLocaleDateString('en-IN', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' });
  const formatTime = (d) => new Date(d).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="cp-page">

      {/* Hero Banner */}
      <div className="cp-hero events-hero">
        <div className="cp-hero-content">
          <span className="cp-hero-tag">📅 Upcoming</span>
          <h1>Events & Auditions</h1>
          <p>Stay updated with the latest auditions, workshops, film festivals and industry events.</p>
          <div className="cp-hero-stats">
            <div className="cp-hero-stat"><strong>{total}</strong><span>Upcoming Events</span></div>
            <div className="cp-hero-stat"><strong>{TYPES.length - 1}</strong><span>Categories</span></div>
          </div>
        </div>
        {user?.isAdmin && (
          <button className="cp-post-btn" onClick={() => setShowForm(!showForm)}>
            {showForm ? '✕ Cancel' : '+ Post Event'}
          </button>
        )}
      </div>

      {/* Admin Post Form */}
      {showForm && (
        <div className="cp-form-wrap">
          <h3>Post New Event</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-group"><label>Title</label><input required value={form.title} onChange={e => setForm({...form, title: e.target.value})} placeholder="Event title" /></div>
              <div className="form-group"><label>Type</label>
                <select value={form.type} onChange={e => setForm({...form, type: e.target.value})}>
                  {['audition','workshop','festival','seminar','other'].map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="form-group"><label>Date & Time</label><input type="datetime-local" required value={form.date} onChange={e => setForm({...form, date: e.target.value})} /></div>
              <div className="form-group"><label>Location</label><input value={form.location} onChange={e => setForm({...form, location: e.target.value})} placeholder="Mumbai / Online" /></div>
              <div className="form-group"><label>Registration Link <span className="hint">(optional)</span></label><input value={form.link} onChange={e => setForm({...form, link: e.target.value})} placeholder="https://..." /></div>
              <div className="form-group" style={{gridColumn:'1/-1'}}><label>Description</label><textarea required rows={4} value={form.description} onChange={e => setForm({...form, description: e.target.value})} placeholder="Describe the event..." /></div>
            </div>
            <div style={{display:'flex',gap:'12px',marginTop:'16px'}}>
              <button type="submit" className="btn-primary">Post Event</button>
              <button type="button" className="btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Filter */}
      <div className="cp-filter-bar">
        {TYPES.map(t => (
          <button key={t} className={`cp-filter-btn ${type === t ? 'active' : ''}`} onClick={() => setType(t)}>
            {t !== 'all' && TYPE_ICONS[t]} {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {/* Cards */}
      {loading ? (
        <div className="loading">Loading events...</div>
      ) : events.length === 0 ? (
        <div className="cp-empty">
          <span>📅</span>
          <p>No upcoming events.</p>
          <span className="hint">Check back soon for new events</span>
        </div>
      ) : (
        <div className="cp-grid">
          {events.map(e => (
            <div key={e._id} className="cp-card">
              <div className="cp-card-top">
                <span className="cp-type-badge" style={{background: TYPE_COLORS[e.type] || '#888'}}>
                  {TYPE_ICONS[e.type]} {e.type}
                </span>
                <span className="cp-date-chip">
                  {formatDate(e.date)}
                </span>
              </div>

              <h3 className="cp-card-title">{e.title}</h3>
              <p className="cp-card-desc">{e.description}</p>

              <div className="cp-card-meta">
                <span>📍 {e.location || 'TBD'}</span>
                <span>🕐 {formatTime(e.date)}</span>
                <span>⭐ {e.interested?.length || 0} interested</span>
              </div>

              <div className="cp-card-footer">
                <div className="cp-posted-by">
                  <div className="cp-avatar">{e.postedBy?.name?.charAt(0).toUpperCase()}</div>
                  <span>{e.postedBy?.name}</span>
                </div>
                <div style={{display:'flex', gap:'8px', flexWrap:'wrap'}}>
                  <button
                    className={`cp-interest-btn ${interested.has(e._id) ? 'active' : ''}`}
                    onClick={() => handleInterest(e._id)}
                  >
                    {interested.has(e._id) ? '⭐ Interested' : '☆ Interested'}
                  </button>
                  {e.link && (
                    <a href={e.link} target="_blank" rel="noreferrer" className="cp-apply-btn">Register →</a>
                  )}
                  {user?.isAdmin && (
                    <button className="cp-delete-btn" onClick={() => handleDelete(e._id)}>🗑️</button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Events;
