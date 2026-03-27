import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import API from '../utils/api';
import toast from 'react-hot-toast';

const CATS = ['all', 'news', 'tips', 'industry', 'casting', 'other'];
const CAT_COLORS = { news: '#e50914', tips: '#7ed321', industry: '#4a90e2', casting: '#f5a623', other: '#888' };
const CAT_ICONS  = { news: '📰', tips: '💡', industry: '🏭', casting: '🎬', other: '📝' };

const Blog = () => {
  const { user }                = useAuth();
  const [blogs, setBlogs]       = useState([]);
  const [total, setTotal]       = useState(0);
  const [loading, setLoading]   = useState(true);
  const [cat, setCat]           = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [expanded, setExpanded] = useState(null);
  const [form, setForm]         = useState({ title: '', content: '', category: 'news', tags: '' });

  const load = (c = cat) => {
    setLoading(true);
    const q = c !== 'all' ? `?category=${c}` : '';
    API.get(`/blog${q}`)
      .then(r => { setBlogs(r.data.blogs); setTotal(r.data.total); })
      .catch(() => toast.error('Failed to load'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [cat]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...form, tags: form.tags.split(',').map(t => t.trim()).filter(Boolean) };
      await API.post('/blog', payload);
      toast.success('Blog posted!');
      setShowForm(false);
      setForm({ title: '', content: '', category: 'news', tags: '' });
      load();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to post'); }
  };

  const handleLike = async (id) => {
    if (!user) return toast.error('Please login to like');
    try {
      const r = await API.post(`/blog/${id}/like`);
      setBlogs(prev => prev.map(b =>
        b._id === id
          ? { ...b, likes: r.data.liked ? [...(b.likes || []), user._id] : (b.likes || []).filter(l => l !== user._id) }
          : b
      ));
    } catch { toast.error('Failed'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this post?')) return;
    try { await API.delete(`/blog/${id}`); toast.success('Deleted'); load(); }
    catch { toast.error('Failed to delete'); }
  };

  const isLiked = (b) => user && b.likes?.includes(user._id);

  return (
    <div className="cp-page">

      {/* Hero Banner */}
      <div className="cp-hero blog-hero">
        <div className="cp-hero-content">
          <span className="cp-hero-tag">📰 Industry Insights</span>
          <h1>News & Blog</h1>
          <p>Stay updated with the latest news, tips and insights from the Indian entertainment industry.</p>
          <div className="cp-hero-stats">
            <div className="cp-hero-stat"><strong>{total}</strong><span>Articles</span></div>
            <div className="cp-hero-stat"><strong>{CATS.length - 1}</strong><span>Categories</span></div>
          </div>
        </div>
        {user?.isAdmin && (
          <button className="cp-post-btn" onClick={() => setShowForm(!showForm)}>
            {showForm ? '✕ Cancel' : '+ Write Post'}
          </button>
        )}
      </div>

      {/* Admin Post Form */}
      {showForm && (
        <div className="cp-form-wrap">
          <h3>Write New Blog Post</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-group"><label>Title</label><input required value={form.title} onChange={e => setForm({...form, title: e.target.value})} placeholder="Post title" /></div>
              <div className="form-group"><label>Category</label>
                <select value={form.category} onChange={e => setForm({...form, category: e.target.value})}>
                  {['news','tips','industry','casting','other'].map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group"><label>Tags <span className="hint">(comma separated)</span></label><input value={form.tags} onChange={e => setForm({...form, tags: e.target.value})} placeholder="Bollywood, Acting, Tips" /></div>
              <div className="form-group" style={{gridColumn:'1/-1'}}><label>Content</label><textarea required rows={6} value={form.content} onChange={e => setForm({...form, content: e.target.value})} placeholder="Write your article..." /></div>
            </div>
            <div style={{display:'flex',gap:'12px',marginTop:'16px'}}>
              <button type="submit" className="btn-primary">Publish Post</button>
              <button type="button" className="btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Category Filter */}
      <div className="cp-filter-bar">
        {CATS.map(c => (
          <button key={c} className={`cp-filter-btn ${cat === c ? 'active' : ''}`} onClick={() => setCat(c)}>
            {c !== 'all' && CAT_ICONS[c]} {c.charAt(0).toUpperCase() + c.slice(1)}
          </button>
        ))}
      </div>

      {/* Cards */}
      {loading ? (
        <div className="loading">Loading articles...</div>
      ) : blogs.length === 0 ? (
        <div className="cp-empty">
          <span>📰</span>
          <p>No articles yet.</p>
          <span className="hint">Check back soon for industry updates</span>
        </div>
      ) : (
        <div className="blog-pro-grid">
          {blogs.map(b => (
            <div key={b._id} className="blog-pro-card">
              {/* Category strip */}
              <div className="blog-pro-top" style={{borderColor: CAT_COLORS[b.category] || '#888'}}>
                <span className="cp-type-badge" style={{background: CAT_COLORS[b.category] || '#888'}}>
                  {CAT_ICONS[b.category]} {b.category}
                </span>
                <span className="blog-pro-date">
                  {new Date(b.createdAt).toLocaleDateString('en-IN', {day:'2-digit', month:'short', year:'numeric'})}
                </span>
              </div>

              <h3 className="blog-pro-title">{b.title}</h3>

              <p className="blog-pro-content">
                {expanded === b._id ? b.content : `${b.content?.slice(0, 200)}${b.content?.length > 200 ? '...' : ''}`}
              </p>

              {b.content?.length > 200 && (
                <button className="blog-read-more" onClick={() => setExpanded(expanded === b._id ? null : b._id)}>
                  {expanded === b._id ? 'Show less ↑' : 'Read more →'}
                </button>
              )}

              {b.tags?.length > 0 && (
                <div className="tags" style={{margin:'12px 0 0'}}>
                  {b.tags.map((t, i) => <span key={i} className="tag" style={{fontSize:'0.72rem'}}>#{t}</span>)}
                </div>
              )}

              <div className="blog-pro-footer">
                <div className="cp-posted-by">
                  <div className="cp-avatar">{b.postedBy?.name?.charAt(0).toUpperCase()}</div>
                  <div>
                    <strong>{b.postedBy?.name}</strong>
                    <span>{b.postedBy?.role}</span>
                  </div>
                </div>
                <div style={{display:'flex', gap:'8px', alignItems:'center'}}>
                  <button
                    className={`blog-like-pro-btn ${isLiked(b) ? 'liked' : ''}`}
                    onClick={() => handleLike(b._id)}
                  >
                    {isLiked(b) ? '❤️' : '🤍'} {b.likes?.length || 0}
                  </button>
                  {user?.isAdmin && (
                    <button className="cp-delete-btn" onClick={() => handleDelete(b._id)}>🗑️</button>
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

export default Blog;
