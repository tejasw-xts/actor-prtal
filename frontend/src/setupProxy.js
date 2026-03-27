const { createProxyMiddleware } = require('http-proxy-middleware');

const backendTarget = `http://localhost:${process.env.REACT_APP_BACKEND_PORT || '5001'}`;

module.exports = function setupProxy(app) {
  app.use(
    ['/api', '/uploads', '/socket.io'],
    createProxyMiddleware({
      target: backendTarget,
      changeOrigin: true,
      ws: true,
      logLevel: 'silent'
    })
  );
};
