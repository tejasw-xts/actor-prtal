import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../utils/api';
import toast from 'react-hot-toast';
import { DashboardSkeleton } from '../components/common/Skeleton';
import { placeholderImage, toBackendUrl } from '../utils/config';

const calcCompletion = (p) => {
  if (!p) return 0;
  const checks = [
    !!p.profileImage, !!p.bio, !!p.age, !!p.gender, !!p.nationality,
    !!p.height, !!p.weight, p.skills?.length > 0, p.languages?.length > 0,
    !!p.experience, p.gallery?.length > 0, !!p.videoReel, !!p.resume,
    !!(p.socialLinks?.instagram || p.socialLinks?.twitter || p.socialLinks?.facebook || p.socialLinks?.imdb)
  ];
  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
};

const Dashboard = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/profiles/me')
      .then((res) => setProfile(res.data))
      .catch(() => toast.error('Failed to load profile'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <DashboardSkeleton />;

  const avatarSrc = profile?.profileImage
    ? toBackendUrl(profile.profileImage)
    : placeholderImage('No Photo', 120, 120);

  const completion = calcCompletion(profile);

  return (
    <div className="dashboard">

      {/* HEADER */}
      <div className="dashboard-header">
        <img src={avatarSrc} alt="avatar" className="dashboard-avatar" onError={(e) => { e.target.src = placeholderImage('No Photo', 120, 120); }} />
        <div>
          <h2>{user.name}</h2>
          <span className="role-badge">{user.role}</span>
          <p>{user.email}</p>
          <span className={`visibility-badge ${profile?.isPublic ? 'public' : 'private'}`} style={{ marginTop: '8px', display: 'inline-block' }}>
            {profile?.isPublic ? '🌐 Public' : '🔒 Private'}
          </span>
        </div>
      </div>

      {/* COMPLETION BAR */}
      <div className="completion-bar-wrap">
        <div className="completion-bar-header">
          <span>Profile Completion</span>
          <span className={`completion-pct ${completion === 100 ? 'complete' : ''}`}>{completion}%</span>
        </div>
        <div className="completion-bar-bg">
          <div
            className="completion-bar-fill"
            style={{ width: `${completion}%`, background: completion === 100 ? '#7ed321' : completion >= 60 ? '#f5a623' : '#e50914' }}
          />
        </div>
        {completion < 100 && <p className="completion-hint">Complete your profile to get more visibility ✨</p>}
      </div>

      {/* STATS */}
      <div className="dashboard-stats">
        <div className="stat-card">
          <h4>Bio</h4>
          <p>{profile?.bio || 'Not added yet'}</p>
        </div>
        <div className="stat-card">
          <h4>Skills</h4>
          <p>{profile?.skills?.join(', ') || 'Not added yet'}</p>
        </div>
        <div className="stat-card">
          <h4>Languages</h4>
          <p>{profile?.languages?.join(', ') || 'Not added yet'}</p>
        </div>
        <div className="stat-card">
          <h4>Gallery</h4>
          <p>{profile?.gallery?.length || 0} photos uploaded</p>
        </div>
        <div className="stat-card">
          <h4>Profile Views</h4>
          <p>{profile?.viewCount || 0} views</p>
        </div>
        <div className="stat-card">
          <h4>Video Reel</h4>
          <p>{profile?.videoReel ? '✅ Uploaded' : 'Not uploaded'}</p>
        </div>
        <div className="stat-card">
          <h4>Resume</h4>
          <p>{profile?.resume ? '✅ Uploaded' : 'Not uploaded'}</p>
        </div>
      </div>

      {/* ACTIONS */}
      <div className="dashboard-actions">
        <Link to="/profile/edit" className="btn-primary">✏️ Edit Profile</Link>
        <Link to={`/profile/${profile?._id}`} className="btn-secondary">👁️ Preview Profile</Link>
        <Link to="/explore" className="btn-secondary">🔍 Explore Profiles</Link>
      </div>

      {/* GALLERY */}
      {profile?.gallery?.length > 0 && (
        <div className="gallery-preview">
          <h3>My Gallery</h3>
          <div className="gallery-grid">
            {profile.gallery.map((img, i) => (
              <img key={i} src={toBackendUrl(img)} alt={`gallery-${i}`} />
            ))}
          </div>
        </div>
      )}

      {/* VIDEO */}
      {profile?.videoReel && (
        <div className="gallery-preview">
          <h3>My Showreel</h3>
          <video src={toBackendUrl(profile.videoReel)} controls className="video-preview" />
        </div>
      )}

    </div>
  );
};

export default Dashboard;
