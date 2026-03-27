// Skeleton pulse block
const Sk = ({ w = '100%', h = '16px', r = '6px', style = {} }) => (
  <div className="sk-block" style={{ width: w, height: h, borderRadius: r, ...style }} />
);

// Dashboard skeleton
export const DashboardSkeleton = () => (
  <div className="sk-wrap">
    <div className="sk-dashboard-header">
      <Sk w="100px" h="100px" r="50%" />
      <div style={{ flex: 1 }}>
        <Sk w="200px" h="24px" style={{ marginBottom: '10px' }} />
        <Sk w="100px" h="18px" style={{ marginBottom: '8px' }} />
        <Sk w="160px" h="14px" />
      </div>
    </div>
    <div className="sk-grid-4">
      {[...Array(4)].map((_, i) => (
        <div key={i} className="sk-card"><Sk h="14px" style={{ marginBottom: '10px' }} /><Sk h="20px" /></div>
      ))}
    </div>
    <div style={{ display: 'flex', gap: '12px', marginBottom: '24px' }}>
      <Sk w="140px" h="44px" r="8px" /><Sk w="140px" h="44px" r="8px" />
    </div>
  </div>
);

// Explore skeleton
export const ExploreSkeleton = () => (
  <div className="sk-wrap">
    <Sk w="240px" h="28px" style={{ marginBottom: '8px' }} />
    <Sk w="120px" h="14px" style={{ marginBottom: '20px' }} />
    <Sk h="46px" r="10px" style={{ marginBottom: '16px' }} />
    <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
      {[...Array(6)].map((_, i) => <Sk key={i} w="80px" h="36px" r="20px" />)}
    </div>
    <div className="sk-profiles-grid">
      {[...Array(8)].map((_, i) => (
        <div key={i} className="sk-profile-card">
          <Sk h="200px" r="0" />
          <div style={{ padding: '14px' }}>
            <Sk h="16px" style={{ marginBottom: '8px' }} />
            <Sk w="70px" h="20px" r="20px" style={{ marginBottom: '6px' }} />
            <Sk w="90px" h="12px" />
          </div>
        </div>
      ))}
    </div>
  </div>
);

// Profile view skeleton
export const ProfileSkeleton = () => (
  <div className="sk-wrap">
    <div className="sk-profile-hero">
      <Sk w="160px" h="160px" r="50%" style={{ flexShrink: 0 }} />
      <div style={{ flex: 1 }}>
        <Sk w="220px" h="28px" style={{ marginBottom: '10px' }} />
        <Sk w="80px"  h="22px" r="20px" style={{ marginBottom: '12px' }} />
        <Sk w="140px" h="14px" style={{ marginBottom: '8px' }} />
        <Sk w="120px" h="14px" style={{ marginBottom: '8px' }} />
        <Sk w="100px" h="14px" style={{ marginBottom: '16px' }} />
        <div style={{ display: 'flex', gap: '10px' }}>
          <Sk w="100px" h="38px" r="8px" />
          <Sk w="80px"  h="38px" r="8px" />
          <Sk w="80px"  h="38px" r="8px" />
        </div>
      </div>
    </div>
    {[...Array(3)].map((_, i) => (
      <div key={i} className="sk-card" style={{ marginBottom: '16px' }}>
        <Sk w="100px" h="12px" style={{ marginBottom: '12px' }} />
        <Sk h="14px" style={{ marginBottom: '8px' }} />
        <Sk w="80%" h="14px" />
      </div>
    ))}
  </div>
);

// Edit profile skeleton
export const EditProfileSkeleton = () => (
  <div className="sk-wrap">
    <Sk w="200px" h="28px" style={{ marginBottom: '24px' }} />
    <Sk h="70px" r="12px" style={{ marginBottom: '20px' }} />
    {[...Array(4)].map((_, i) => (
      <div key={i} className="sk-card" style={{ marginBottom: '20px' }}>
        <Sk w="120px" h="12px" style={{ marginBottom: '18px' }} />
        <div className="sk-grid-2">
          <Sk h="42px" r="8px" /><Sk h="42px" r="8px" />
          <Sk h="42px" r="8px" /><Sk h="42px" r="8px" />
        </div>
      </div>
    ))}
  </div>
);

export default Sk;
