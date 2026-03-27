import { useEffect, useState } from 'react';
import API from '../utils/api';
import toast from 'react-hot-toast';

const TYPES_CASTING = ['film', 'series', 'ad', 'show', 'theatre', 'other'];
const TYPES_EVENT   = ['audition', 'workshop', 'festival', 'seminar', 'other'];
const CATS_BLOG     = ['news', 'tips', 'industry', 'casting', 'other'];

const AdminDashboard = () => {
  const [tab, setTab] = useState('blog'); // 'blog' | 'events' | 'casting'

  // Blog state
  const [blogs, setBlogs]     = useState([]);
  const [blogForm, setBlogForm] = useState({ title: '', content: '', category: 'news', tags: '' });
  const [showBlogForm, setShowBlogForm] = useState(false);

  // Events state
  const [events, setEvents]   = useState([]);
  const [eventForm, setEventForm] = useState({ title: '', description: '', type: 'audition', location: '', date: '', link: '' });
  const [showEventForm, setShowEventForm] = useState(false);

  // Casting state
  const [castings, setCastings] = useState([]);
  const [castingForm, setCastingForm] = useState({ title: '', description: '', rolesNeeded: '', location: '', deadline: '', projectType: 'film' });
  const [showCastingForm, setShowCastingForm] = useState(false);

  // Load data
  useEffect(() => {
    if (tab === 'blog')    API.get('/blog').then(r => setBlogs(r.data.blogs)).catch(() => {});
    if (tab === 'events')  API.get('/events').then(r => setEvents(r.data.events)).catch(() => {});
    if (tab === 'casting') API.get('/casting').then(r => setCastings(r.data.calls)).catch(() => {});
  }, [tab]);

  // ── Blog handlers ──
  const handleBlogSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...blogForm, tags: blogForm.tags.split(',').map(t => t.trim()).filter(Boolean) };
      await API.post('/blog', payload);
      toast.success('Blog posted!');
      setShowBlogForm(false);
      setBlogForm({ title: '', content: '', category: 'news', tags: '' });
      API.get('/blog').then(r => setBlogs(r.data.blogs));
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const handleBlogDelete = async (id) => {
    if (!window.confirm('Delete this blog post?')) return;
    try {
      await API.delete(`/blog/${id}`);
      toast.success('Deleted');
      setBlogs(prev => prev.filter(b => b._id !== id));
    } catch { toast.error('Failed to delete'); }
  };

  // ── Event handlers ──
  const handleEventSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.post('/events', eventForm);
      toast.success('Event posted!');
      setShowEventForm(false);
      setEventForm({ title: '', description: '', type: 'audition', location: '', date: '', link: '' });
      API.get('/events').then(r => setEvents(r.data.events));
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const handleEventDelete = async (id) => {
    if (!window.confirm('Delete this event?')) return;
    try {
      await API.delete(`/events/${id}`);
      toast.success('Deleted');
      setEvents(prev => prev.filter(e => e._id !== id));
    } catch { toast.error('Failed to delete'); }
  };

  // ── Casting handlers ──
  const handleCastingSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...castingForm, rolesNeeded: castingForm.rolesNeeded.split(',').map(r => r.trim()).filter(Boolean) };
      await API.post('/casting', payload);
      toast.success('Casting call posted!');
      setShowCastingForm(false);
      setCastingForm({ title: '', description: '', rolesNeeded: '', location: '', deadline: '', projectType: 'film' });
      API.get('/casting').then(r => setCastings(r.data.calls));
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const handleCastingDelete = async (id) => {
    if (!window.confirm('Delete this casting call?')) return;
    try {
      await API.delete(`/casting/${id}`);
      toast.success('Deleted');
      setCastings(prev => prev.filter(c => c._id !== id));
    } catch { toast.error('Failed to delete'); }
  };

  return (
    <div className="admin-content">
      <div className="admin-content-header">
        <h2>🎛️ Admin Dashboard</h2>
        <p className="adm-sub">Manage content for the platform</p>
      </div>

      {/* Tabs */}
      <div className="adm-tabs">
        <button className={`adm-tab ${tab === 'blog' ? 'active' : ''}`} onClick={() => setTab('blog')}>📰 Blog</button>
        <button className={`adm-tab ${tab === 'events' ? 'active' : ''}`} onClick={() => setTab('events')}>📅 Events</button>
        <button className={`adm-tab ${tab === 'casting' ? 'active' : ''}`} onClick={() => setTab('casting')}>🎬 Casting</button>
      </div>

      {/* ══ BLOG TAB ══ */}
      {tab === 'blog' && (
        <>
          <button className="btn-primary" onClick={() => setShowBlogForm(!showBlogForm)} style={{marginBottom:'20px'}}>
            {showBlogForm ? 'Cancel' : '+ New Blog Post'}
          </button>

          {showBlogForm && (
            <form className="content-form" onSubmit={handleBlogSubmit}>
              <div className="form-grid">
                <div className="form-group"><label>Title</label><input required value={blogForm.title} onChange={e => setBlogForm({...blogForm, title: e.target.value})} /></div>
                <div className="form-group"><label>Category</label>
                  <select value={blogForm.category} onChange={e => setBlogForm({...blogForm, category: e.target.value})}>
                    {CATS_BLOG.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="form-group"><label>Tags <span className="hint">(comma separated)</span></label><input value={blogForm.tags} onChange={e => setBlogForm({...blogForm, tags: e.target.value})} placeholder="Bollywood, Acting" /></div>
                <div className="form-group" style={{gridColumn:'1/-1'}}><label>Content</label><textarea required rows={5} value={blogForm.content} onChange={e => setBlogForm({...blogForm, content: e.target.value})} /></div>
              </div>
              <button type="submit" className="btn-primary" style={{marginTop:'12px'}}>Publish Post</button>
            </form>
          )}

          <div className="admin-list">
            {blogs.length === 0 && <p className="empty">No blog posts yet.</p>}
            {blogs.map(b => (
              <div key={b._id} className="admin-list-item">
                <div>
                  <strong>{b.title}</strong>
                  <p>{b.content?.slice(0, 100)}...</p>
                  <span className="admin-meta">{b.category} · {new Date(b.createdAt).toLocaleDateString('en-IN')}</span>
                </div>
                <button className="admin-delete-btn" onClick={() => handleBlogDelete(b._id)}>🗑️ Delete</button>
              </div>
            ))}
          </div>
        </>
      )}

      {/* ══ EVENTS TAB ══ */}
      {tab === 'events' && (
        <>
          <button className="btn-primary" onClick={() => setShowEventForm(!showEventForm)} style={{marginBottom:'20px'}}>
            {showEventForm ? 'Cancel' : '+ New Event'}
          </button>

          {showEventForm && (
            <form className="content-form" onSubmit={handleEventSubmit}>
              <div className="form-grid">
                <div className="form-group"><label>Title</label><input required value={eventForm.title} onChange={e => setEventForm({...eventForm, title: e.target.value})} /></div>
                <div className="form-group"><label>Type</label>
                  <select value={eventForm.type} onChange={e => setEventForm({...eventForm, type: e.target.value})}>
                    {TYPES_EVENT.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div className="form-group"><label>Date</label><input type="datetime-local" required value={eventForm.date} onChange={e => setEventForm({...eventForm, date: e.target.value})} /></div>
                <div className="form-group"><label>Location</label><input value={eventForm.location} onChange={e => setEventForm({...eventForm, location: e.target.value})} placeholder="Mumbai / Online" /></div>
                <div className="form-group"><label>Registration Link</label><input value={eventForm.link} onChange={e => setEventForm({...eventForm, link: e.target.value})} placeholder="https://..." /></div>
                <div className="form-group" style={{gridColumn:'1/-1'}}><label>Description</label><textarea required rows={3} value={eventForm.description} onChange={e => setEventForm({...eventForm, description: e.target.value})} /></div>
              </div>
              <button type="submit" className="btn-primary" style={{marginTop:'12px'}}>Post Event</button>
            </form>
          )}

          <div className="admin-list">
            {events.length === 0 && <p className="empty">No events yet.</p>}
            {events.map(ev => (
              <div key={ev._id} className="admin-list-item">
                <div>
                  <strong>{ev.title}</strong>
                  <p>{ev.description?.slice(0, 100)}...</p>
                  <span className="admin-meta">{ev.type} · {new Date(ev.date).toLocaleDateString('en-IN')} · {ev.location || 'TBD'}</span>
                </div>
                <button className="admin-delete-btn" onClick={() => handleEventDelete(ev._id)}>🗑️ Delete</button>
              </div>
            ))}
          </div>
        </>
      )}

      {/* ══ CASTING TAB ══ */}
      {tab === 'casting' && (
        <>
          <button className="btn-primary" onClick={() => setShowCastingForm(!showCastingForm)} style={{marginBottom:'20px'}}>
            {showCastingForm ? 'Cancel' : '+ New Casting Call'}
          </button>

          {showCastingForm && (
            <form className="content-form" onSubmit={handleCastingSubmit}>
              <div className="form-grid">
                <div className="form-group"><label>Title</label><input required value={castingForm.title} onChange={e => setCastingForm({...castingForm, title: e.target.value})} /></div>
                <div className="form-group"><label>Project Type</label>
                  <select value={castingForm.projectType} onChange={e => setCastingForm({...castingForm, projectType: e.target.value})}>
                    {TYPES_CASTING.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div className="form-group"><label>Location</label><input value={castingForm.location} onChange={e => setCastingForm({...castingForm, location: e.target.value})} placeholder="Mumbai" /></div>
                <div className="form-group"><label>Deadline</label><input type="date" value={castingForm.deadline} onChange={e => setCastingForm({...castingForm, deadline: e.target.value})} /></div>
                <div className="form-group" style={{gridColumn:'1/-1'}}><label>Roles Needed <span className="hint">(comma separated)</span></label><input value={castingForm.rolesNeeded} onChange={e => setCastingForm({...castingForm, rolesNeeded: e.target.value})} placeholder="Lead Actor, Supporting Actress" /></div>
                <div className="form-group" style={{gridColumn:'1/-1'}}><label>Description</label><textarea required rows={3} value={castingForm.description} onChange={e => setCastingForm({...castingForm, description: e.target.value})} /></div>
              </div>
              <button type="submit" className="btn-primary" style={{marginTop:'12px'}}>Post Casting Call</button>
            </form>
          )}

          <div className="admin-list">
            {castings.length === 0 && <p className="empty">No casting calls yet.</p>}
            {castings.map(c => (
              <div key={c._id} className="admin-list-item">
                <div>
                  <strong>{c.title}</strong>
                  <p>{c.description?.slice(0, 100)}...</p>
                  <span className="admin-meta">{c.projectType} · {c.location || 'Remote'} · {c.applicants?.length || 0} applicants</span>
                </div>
                <button className="admin-delete-btn" onClick={() => handleCastingDelete(c._id)}>🗑️ Delete</button>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default AdminDashboard;
