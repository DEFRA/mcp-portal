import { getCurrentUser } from '../../services/auth.js'

const authPlugin = {
  plugin: {
    name: 'portalAuth',
    async register (server) {
      server.ext('onPreHandler', (request, h) => {
        const { path } = request

        // API routes, static assets, and browser meta files are always public
        if (path.startsWith('/registry/') || path.startsWith('/public/') || path === '/health' || path === '/favicon.ico') {
          return h.continue
        }

        // Sign-in/out and session-clear routes are always public
        if (path.startsWith('/sign-in') || path.startsWith('/sign-out') || path === '/clear-session-data') {
          return h.continue
        }

        // Browsing and content pages are public
        if (path === '/' || path === '/servers' || path.startsWith('/guidance') || path.startsWith('/api-reference') || path === '/getting-started') {
          return h.continue
        }

        // Server detail pages are public (read-only)
        if (path.match(/^\/servers\/[^/]+$/)) {
          return h.continue
        }

        const user = getCurrentUser(request)

        // All other routes require a signed-in user
        if (!user) {
          return h.redirect('/sign-in').takeover()
        }

        // Admin routes additionally require the admin role
        if (path.startsWith('/admin') && user.role !== 'admin') {
          return h.redirect('/sign-in').takeover()
        }

        return h.continue
      })
    }
  }
}

export { authPlugin }
