const trimTrailingSlash = (value = '') => value.replace(/\/+$/, '');

const isDevServer = () => {
  if (typeof window === 'undefined') return process.env.NODE_ENV === 'development';
  return process.env.NODE_ENV === 'development' || window.location.port === '3000';
};

const getRuntimeHostname = () => {
  if (typeof window === 'undefined') return 'localhost';
  return window.location.hostname || 'localhost';
};

const getRuntimeProtocol = () => {
  if (typeof window === 'undefined') return 'http:';
  return window.location.protocol || 'http:';
};

const buildBackendOrigin = () => {
  const configuredOrigin = trimTrailingSlash(process.env.REACT_APP_BACKEND_ORIGIN || '');
  if (configuredOrigin) return configuredOrigin;

  // When the React dev server is serving the app, use its proxy so
  // devices on the same network only need access to port 3000.
  if (isDevServer()) return '';

  const protocol = process.env.REACT_APP_BACKEND_PROTOCOL || getRuntimeProtocol().replace(':', '');
  const host = process.env.REACT_APP_BACKEND_HOST || getRuntimeHostname();
  const port = process.env.REACT_APP_BACKEND_PORT || '5001';

  return `${protocol}://${host}${port ? `:${port}` : ''}`;
};

export const BACKEND_ORIGIN = buildBackendOrigin();
export const API_BASE_URL = BACKEND_ORIGIN ? `${BACKEND_ORIGIN}/api` : '/api';

export const toBackendUrl = (path = '') => {
  if (!path) return BACKEND_ORIGIN;
  if (/^https?:\/\//i.test(path)) return path;
  return `${BACKEND_ORIGIN}${path.startsWith('/') ? path : `/${path}`}`;
};

export const placeholderImage = (label = 'No Photo', width = 200, height = 200) => {
  const safeLabel = String(label).replace(/[<>&"]/g, '');
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
      <rect width="100%" height="100%" fill="#e5e7eb" />
      <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle"
        fill="#6b7280" font-family="Arial, sans-serif" font-size="${Math.max(12, Math.floor(width / 9))}">
        ${safeLabel}
      </text>
    </svg>
  `;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
};
