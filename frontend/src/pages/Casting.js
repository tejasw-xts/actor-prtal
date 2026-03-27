import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import API from '../utils/api';
import toast from 'react-hot-toast';

const TYPES = ['all', 'film', 'series', 'ad', 'show', 'theatre', 'other'];
const TYPE_COLORS = { film: '#e50914', series: '#4a90e2', ad: '#7ed321', show: '#f5a623', theatre: '#9b59b6', other: '#888' };
const TYPE_ICONS  = { film: '🎬', series: '📺', ad: '📢', show: '🎭', theatre: '🎪', other: '🎯' };

const Casting = () => {
  const { user }                = useAuth();
  const [calls, setCalls]       = useState([]);
  const [total, setTotal]       = useState(0);
  const [loading, setLoading]   = useState(true);
  const [type, setType]         = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [applying, setApplying] = useState(null);
  const [applied, setApplied]   = useState(new Set());
  const [form, setForm]         = useState({ title: '', description: '', rolesNeeded: '', location: '', deadline: '', projectType: 'film' });

  const load = (t = type) => {
    setLoading(true);
    const q = t !== 'all' ? `?type=${t}` : '';
    API.get(`/casting${q}`)
      .then(r => { setCalls(r.data.calls); setTotal(r.data.total); })
      .catch(() => toast.error('Failed to load'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [type]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...form, rolesNeeded: form.rolesNeeded.split(',').map(r => r.trim()).filter(Boolean) };
      await API.post('/casting', payload);
      toast.success('Casting call posted!');
      setShowForm(false);
      setForm({ title: '', description: '', rolesNeeded: '', location: '', deadline: '', projectType: 'film' });
      load();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to post'); }
  };

  const handleApply = async (id) => {
    if (!user) return toast.error('Please login to apply');
    setApplying(id);
    try {
      await API.post(`/casting/${id}/apply`);
      setApplied(prev => new Set([...prev, id]));
      toast.success('Applied successfully! 🎉');
      load();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to apply'); }
    finally { setApplying(null); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this casting call?')) return;
    try { await API.delete(`/casting/${id}`); toast.success('Deleted'); load(); }
    catch { toast.error('Failed to delete'); }
  };

  const daysLeft = (deadline) => {
    if (!deadline) return null;
    const diff = Math.ceil((new Date(deadline) - new Date()) / (1000 * 60 * 60 * 24));
    if (diff < 0) return <span className="deadline-badge expired">Expired</span>;
    if (diff === 0) return <span className="deadline-badge urgent">Last Day!</span>;
    if (diff <= 3) return <span className="deadline-badge urgent">{diff}d left</span>;
    return <span className="deadline-badge">{diff}d left</span>;
  };

  return (
    <div className="cp-page">

      {/* Hero Banner */}
      <div className="cp-hero casting-hero">
        <div className="cp-hero-content">
          <span className="cp-hero-tag">🎬 Open Opportunities</span>
          <h1>Casting Calls</h1>
          <p>Discover your next big role. Browse open casting calls from top directors and production houses.</p>
          <div className="cp-hero-stats">
            <div className="cp-hero-stat"><strong>{total}</strong><span>Open Calls</span></div>
            <div className="cp-hero-stat"><strong>{TYPES.length - 1}</strong><span>Categories</span></div>
          </div>
        </div>
        {user?.isAdmin && (
          <button className="cp-post-btn" onClick={() => setShowForm(!showForm)}>
            {showForm ? '✕ Cancel' : '+ Post Casting Call'}
          </button>
        )}
      </div>

      {/* Admin Post Form */}
      {showForm && (
        <div className="cp-form-wrap">
          <h3>Post New Casting Call</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-group"><label>Title</label><input required value={form.title} onChange={e => setForm({...form, title: e.target.value})} placeholder="e.g. Lead Actor for Short Film" /></div>
              <div className="form-group"><label>Project Type</label>
                <select value={form.projectType} onChange={e => setForm({...form, projectType: e.target.value})}>
                  {['film','series','ad','show','theatre','other'].map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="form-group"><label>Location</label><input value={form.location} onChange={e => setForm({...form, location: e.target.value})} placeholder="e.g. Mumbai" /></div>
              <div className="form-group"><label>Application Deadline</label><input type="date" value={form.deadline} onChange={e => setForm({...form, deadline: e.target.value})} /></div>
              <div className="form-group" style={{gridColumn:'1/-1'}}><label>Roles Needed <span className="hint">(comma separated)</span></label><input value={form.rolesNeeded} onChange={e => setForm({...form, rolesNeeded: e.target.value})} placeholder="Lead Actor, Supporting Actress, Child Artist" /></div>
              <div className="form-group" style={{gridColumn:'1/-1'}}><label>Description</label><textarea required rows={4} value={form.description} onChange={e => setForm({...form, description: e.target.value})} placeholder="Describe the project, requirements, compensation..." /></div>
            </div>
            <div style={{display:'flex',gap:'12px',marginTop:'16px'}}>
              <button type="submit" className="btn-primary">Post Casting Call</button>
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
        <div className="loading">Loading casting calls...</div>
      ) : calls.length === 0 ? (
        <div className="cp-empty">
          <span>🎬</span>
          <p>No casting calls found.</p>
          <span className="hint">Check back soon for new opportunities</span>
        </div>
      ) : (
        <div className="cp-grid">
          {calls.map(c => (
            <div key={c._id} className="cp-card">
              <div className="cp-card-top">
                <span className="cp-type-badge" style={{background: TYPE_COLORS[c.projectType] || '#888'}}>
                  {TYPE_ICONS[c.projectType]} {c.projectType}
                </span>
                {daysLeft(c.deadline)}
              </div>
              <h3 className="cp-card-title">{c.title}</h3>
              <p className="cp-card-desc">{c.description}</p>

              {c.rolesNeeded?.length > 0 && (
                <div className="cp-roles">
                  <span className="cp-roles-label">Roles:</span>
                  <div className="tags">
                    {c.rolesNeeded.map((r, i) => <span key={i} className="tag">{r}</span>)}
                  </div>
                </div>
              )}

              <div className="cp-card-meta">
                <span>📍 {c.location || 'Remote'}</span>
                <span>👥 {c.applicants?.length || 0} applied</span>
                {c.deadline && <span>📅 {new Date(c.deadline).toLocaleDateString('en-IN', {day:'2-digit', month:'short', year:'numeric'})}</span>}
              </div>

              <div className="cp-card-footer">
                <div className="cp-posted-by">
                  <div className="cp-avatar">{c.postedBy?.name?.charAt(0).toUpperCase()}</div>
                  <span>{c.postedBy?.name}</span>
                </div>
                <div style={{display:'flex', gap:'8px'}}>
                  {user && !applied.has(c._id) && (
                    <button
                      className="cp-apply-btn"
                      onClick={() => handleApply(c._id)}
                      disabled={applying === c._id}
                    >
                      {applying === c._id ? 'Applying...' : '✋ Apply Now'}
                    </button>
                  )}
                  {applied.has(c._id) && <span className="cp-applied-badge">✅ Applied</span>}
                  {!user && <button className="cp-apply-btn" onClick={() => toast.error('Please login to apply')}>Apply Now</button>}
                  {user?.isAdmin && (
                    <button className="cp-delete-btn" onClick={() => handleDelete(c._id)}>🗑️</button>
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

export default Casting;
