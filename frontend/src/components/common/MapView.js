import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { placeholderImage, toBackendUrl } from '../../utils/config';

// fix default marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl:       'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl:     'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// city → lat/lng cache using Nominatim
const geoCache = {};
const geocodeCity = async (city) => {
  if (geoCache[city]) return geoCache[city];
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(city)}&format=json&limit=1`,
      { headers: { 'Accept-Language': 'en' } }
    );
    const data = await res.json();
    if (data[0]) {
      const coords = { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) };
      geoCache[city] = coords;
      return coords;
    }
  } catch {}
  return null;
};

const ROLE_COLORS = {
  actor: '#e50914', actress: '#f5a623', model: '#7ed321',
  writer: '#4a90e2', director: '#9b59b6'
};

const createIcon = (role) => L.divIcon({
  className: '',
  html: `<div style="
    width:32px;height:32px;border-radius:50%;
    background:${ROLE_COLORS[role] || '#888'};
    border:3px solid #fff;
    box-shadow:0 2px 8px rgba(0,0,0,0.4);
    display:flex;align-items:center;justify-content:center;
    font-size:14px;color:#fff;font-weight:700;
  ">${(role || '?').charAt(0).toUpperCase()}</div>`,
  iconSize: [32, 32],
  iconAnchor: [16, 16],
  popupAnchor: [0, -18]
});

const MapView = ({ profiles }) => {
  const [markers, setMarkers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profiles?.length) { setLoading(false); return; }

    // group profiles by city to avoid duplicate geocoding
    const cityMap = {};
    profiles.forEach(p => {
      if (!p.city) return;
      if (!cityMap[p.city]) cityMap[p.city] = [];
      cityMap[p.city].push(p);
    });

    const cities = Object.keys(cityMap);
    Promise.all(
      cities.map(async city => {
        const coords = await geocodeCity(city);
        if (!coords) return null;
        return { city, coords, profiles: cityMap[city] };
      })
    ).then(results => {
      setMarkers(results.filter(Boolean));
      setLoading(false);
    });
  }, [profiles]);

  if (loading) return <div className="map-loading">📍 Loading map...</div>;
  if (!markers.length) return (
    <div className="map-empty">
      <p>No professionals with city info found.</p>
      <p className="hint">Add your city in Edit Profile to appear on the map.</p>
    </div>
  );

  return (
    <div className="map-wrap">
      <MapContainer center={[20.5937, 78.9629]} zoom={5} className="leaflet-map" scrollWheelZoom={false}>
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://openstreetmap.org">OpenStreetMap</a>'
        />
        {markers.map(({ city, coords, profiles: cityProfiles }) => (
          <Marker key={city} position={[coords.lat, coords.lng]} icon={createIcon(cityProfiles[0]?.user?.role)}>
            <Popup maxWidth={220}>
              <div className="map-popup">
                <strong className="map-popup-city">📍 {city}</strong>
                <p className="map-popup-count">{cityProfiles.length} professional{cityProfiles.length > 1 ? 's' : ''}</p>
                <div className="map-popup-list">
                  {cityProfiles.slice(0, 4).map(p => (
                    <a key={p._id} href={`/profile/${p._id}`} className="map-popup-item">
                      <img
                        src={p.profileImage ? toBackendUrl(p.profileImage) : placeholderImage('?', 32, 32)}
                        alt={p.user?.name}
                      />
                      <div>
                        <strong>{p.user?.name}</strong>
                        <span style={{ color: ROLE_COLORS[p.user?.role] || '#888' }}>{p.user?.role}</span>
                      </div>
                    </a>
                  ))}
                  {cityProfiles.length > 4 && <p className="map-popup-more">+{cityProfiles.length - 4} more</p>}
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
      <p className="map-hint">💡 Click a marker to see professionals in that city</p>
    </div>
  );
};

export default MapView;
