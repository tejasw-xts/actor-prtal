import { useEffect, useState, useCallback, lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import API from '../utils/api';
import toast from 'react-hot-toast';
import { ExploreSkeleton } from '../components/common/Skeleton';
import { placeholderImage, toBackendUrl } from '../utils/config';

const MapView = lazy(() => import('../components/common/MapView'));

const ROLES = ['all', 'actor', 'actress', 'model', 'writer', 'director'];
const LIMIT = 12;

const ProfileCard = ({ p }) => (
  <Link to={`/profile/${p._id}`} key={p._id} className="profile-card">
    <div style={{ position: 'relative' }}>
      <img
        src={p.profileImage ? toBackendUrl(p.profileImage) : placeholderImage('No Photo', 200, 200)}
        alt={p.user?.name}
      />
      {p.isVerified && (
        <span style={{ position: 'absolute', top: '8px', right: '8px', background: '#4a90e2', color: '#fff', borderRadius: '50%', width: '22px', height: '22px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem', fontWeight: 700 }}>✔</span>
      )}
    </div>
    <div className="profile-card-info">
      <h4>{p.user?.name}</h4>
      <span className="role-badge">{p.user?.role}</span>
      {p.nationality && <p>{p.nationality}</p>}
      {p.skills?.length > 0 && <p className="skills-preview">{p.skills.slice(0, 3).join(' · ')}</p>}
    </div>
  </Link>
);

const Explore = () => {
  const [profiles, setProfiles]         = useState([]);
  const [total, setTotal]               = useState(0);
  const [pages, setPages]               = useState(1);
  const [loading, setLoading]           = useState(true);
  const [loadingMore, setLoadingMore]   = useState(false);
  const [featured, setFeatured]         = useState([]);
  const [mapProfiles, setMapProfiles]   = useState([]);
  const [viewMode, setViewMode]         = useState('grid'); // 'grid' | 'map'

  // filters
  const [role, setRole]                 = useState('all');
  const [search, setSearch]             = useState('');
  const [nationality, setNationality]   = useState('');
  const [language, setLanguage]         = useState('');
  const [skill, setSkill]               = useState('');
  const [sort, setSort]                 = useState('newest');
  const [page, setPage]                 = useState(1);
  const [showFilters, setShowFilters]   = useState(false);

  // fetch featured once
  useEffect(() => {
    API.get('/profiles/featured').then(res => setFeatured(res.data)).catch(() => {});
  }, []);

  // fetch map profiles when map tab opened
  useEffect(() => {
    if (viewMode === 'map' && !mapProfiles.length) {
      API.get('/profiles/map').then(res => setMapProfiles(res.data)).catch(() => {});
    }
  }, [viewMode, mapProfiles.length]);

  const buildQuery = useCallback((pg = 1) => {
    const params = new URLSearchParams();
    if (role !== 'all') params.set('role', role);
    if (search)         params.set('search', search);
    if (nationality)    params.set('nationality', nationality);
    if (language)       params.set('language', language);
    if (skill)          params.set('skill', skill);
    params.set('sort', sort);
    params.set('page', pg);
    params.set('limit', LIMIT);
    return params.toString();
  }, [role, search, nationality, language, skill, sort]);

  useEffect(() => {
    setPage(1);
    setLoading(true);
    API.get(`/profiles?${buildQuery(1)}`)
      .then(res => {
        setProfiles(res.data.profiles);
        setTotal(res.data.total);
        setPages(res.data.pages);
      })
      .catch(() => toast.error('Failed to load profiles'))
      .finally(() => setLoading(false));
  }, [buildQuery]);

  const handleLoadMore = () => {
    const next = page + 1;
    setLoadingMore(true);
    API.get(`/profiles?${buildQuery(next)}`)
      .then(res => {
        setProfiles(prev => [...prev, ...res.data.profiles]);
        setPage(next);
      })
      .catch(() => toast.error('Failed to load more'))
      .finally(() => setLoadingMore(false));
  };

  const handleReset = () => {
    setSearch(''); setNationality(''); setLanguage(''); setSkill('');
    setSort('newest'); setRole('all');
  };

  const hasActiveFilters = search || nationality || language || skill || sort !== 'newest' || role !== 'all';

  return (
    <div className="explore">

      {/* ── FEATURED SECTION ── */}
      {featured.length > 0 && (
        <div className="featured-section">
          <div className="featured-header">
            <span className="featured-label">⭐ Featured Professionals</span>
          </div>
          <div className="featured-grid">
            {featured.map(p => (
              <Link to={`/profile/${p._id}`} key={p._id} className="featured-card">
                <img
                  src={p.profileImage ? toBackendUrl(p.profileImage) : placeholderImage('?', 80, 80)}
                  alt={p.user?.name}
                />
                <div className="featured-card-info">
                  <strong>{p.user?.name}</strong>
                  <span className="role-badge" style={{ fontSize: '0.7rem', padding: '2px 8px' }}>{p.user?.role}</span>
                  {p.isVerified && <span className="verified-badge" style={{ fontSize: '0.68rem', padding: '2px 8px' }}>✔ Verified</span>}
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* ── HEADER ── */}
      <div className="explore-header">
        <div>
          <h2>Explore Professionals</h2>
          <p className="explore-count">{total} profile{total !== 1 ? 's' : ''} found</p>
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          {/* View mode toggle */}
          <div className="view-toggle">
            <button className={`view-btn ${viewMode === 'grid' ? 'active' : ''}`} onClick={() => setViewMode('grid')}>⊞ Grid</button>
            <button className={`view-btn ${viewMode === 'map'  ? 'active' : ''}`} onClick={() => setViewMode('map')}>🗺️ Map</button>
          </div>
          <button className={`btn-filter-toggle ${showFilters ? 'active' : ''}`} onClick={() => setShowFilters(!showFilters)}>
            🔧 Filters {hasActiveFilters && <span className="filter-dot" />}
          </button>
        </div>
      </div>

      {/* ── MAP VIEW ── */}
      {viewMode === 'map' && (
        <Suspense fallback={<div className="map-loading">Loading map...</div>}>
          <MapView profiles={mapProfiles} />
        </Suspense>
      )}

      {/* ── GRID VIEW ── */}
      {viewMode === 'grid' && (
        <>
          {/* SEARCH BAR */}
          <div className="explore-search-wrap">
            <input
              className="explore-search"
              type="text"
              placeholder="🔍  Search by name..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            {search && <button className="search-clear" onClick={() => setSearch('')}>✕</button>}
          </div>

          {/* ROLE FILTER */}
          <div className="role-filter">
            {ROLES.map(r => (
              <button key={r} className={`filter-btn ${role === r ? 'active' : ''}`} onClick={() => setRole(r)}>
                {r.charAt(0).toUpperCase() + r.slice(1)}
              </button>
            ))}
          </div>

          {/* ADVANCED FILTERS */}
          {showFilters && (
            <div className="adv-filters">
              <div className="adv-filters-grid">
                <div className="adv-filter-group">
                  <label>Nationality</label>
                  <input placeholder="e.g. Indian" value={nationality} onChange={e => setNationality(e.target.value)} />
                </div>
                <div className="adv-filter-group">
                  <label>Language</label>
                  <input placeholder="e.g. Hindi" value={language} onChange={e => setLanguage(e.target.value)} />
                </div>
                <div className="adv-filter-group">
                  <label>Skill</label>
                  <input placeholder="e.g. Dancing" value={skill} onChange={e => setSkill(e.target.value)} />
                </div>
                <div className="adv-filter-group">
                  <label>Sort By</label>
                  <select value={sort} onChange={e => setSort(e.target.value)}>
                    <option value="newest">Newest First</option>
                    <option value="oldest">Oldest First</option>
                    <option value="complete">Most Complete</option>
                  </select>
                </div>
              </div>
              {hasActiveFilters && (
                <button className="btn-reset" onClick={handleReset}>✕ Reset All Filters</button>
              )}
            </div>
          )}

          {/* RESULTS */}
          {loading ? (
            <ExploreSkeleton />
          ) : profiles.length === 0 ? (
            <div className="empty">
              <p>No profiles found.</p>
              {hasActiveFilters && <button className="btn-reset" onClick={handleReset} style={{ marginTop: '12px' }}>Clear Filters</button>}
            </div>
          ) : (
            <>
              <div className="profiles-grid">
                {profiles.map(p => <ProfileCard key={p._id} p={p} />)}
              </div>
              {page < pages && (
                <div className="load-more-wrap">
                  <button className="btn-load-more" onClick={handleLoadMore} disabled={loadingMore}>
                    {loadingMore ? 'Loading...' : `Load More (${total - profiles.length} remaining)`}
                  </button>
                </div>
              )}
              <p className="explore-showing">Showing {profiles.length} of {total} profiles</p>
            </>
          )}
        </>
      )}
    </div>
  );
};

export default Explore;
