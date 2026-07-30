import { getCurrentUser } from '../../services/auth.js'

const authPlugin = {
  plugin: {
    name: 'portalAuth',
    async register (server) {
      server.ext('onPreHandler', (request, h) => {
        const { path } = request

        // API routes and static assets are always public
        if (path.startsWith('/registry/') || path.startsWith('/public/') || path === '/health') {
          return h.continue
        }

        const user = getCurrentUser(request)

        // Admin routes require admin role
        if (path.startsWith('/admin')) {
          if (!user || user.role !== 'admin') {
            return h.redirect('/sign-in').takeover()
          }
          return h.continue
        }

        // Portal routes require any signed-in user
        if (path.startsWith('/servers/')) {
          if (!user) {
            return h.redirect('/sign-in').takeover()
          }
          return h.continue
        }

        return h.continue
      })
    }
  }
}

export { authPlugin }
