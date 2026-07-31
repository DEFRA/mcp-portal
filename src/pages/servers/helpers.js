import { getServer } from '../../api/registry/service.js'
import { getUserServerState, _deriveUserStatus, _deriveChecks } from '../../services/portal.js'
import { getCurrentUser } from '../../services/auth.js'

/**
 * Decode a URL server ID (replaces ~ with /) and load server + user state.
 * Returns null for server if not found.
 *
 * @param {import('@hapi/hapi').Request} request
 * @returns {Promise<{serverId: string, server: object|null, user: object, state: object, userStatus: string, checks: object}>}
 */
async function resolveServerContext (request) {
  const user = getCurrentUser(request)
  const serverId = request.params.serverId.replace(/~/g, '/')
  const server = await getServer(serverId)

  if (!server) {
    return { serverId, server: null, user, state: null, userStatus: null, checks: null }
  }

  if (!user) {
    return { serverId, server, user: null, state: null, userStatus: null, checks: null }
  }

  const state = await getUserServerState(user.id, serverId)
  const userStatus = _deriveUserStatus(state, server)
  const checks = _deriveChecks(state, server)

  return { serverId, server, user, state, userStatus, checks }
}

/**
 * Build breadcrumb items for a server sub-page.
 *
 * @param {object} server
 * @param {string} [currentPage]
 * @returns {Array<{text: string, href?: string}>}
 */
function serverBreadcrumbs (server, currentPage) {
  const crumbs = [
    { text: 'Home', href: '/' },
    { text: server.title, href: `/servers/${server.id.replace(/\//g, '~')}` }
  ]
  if (currentPage) {
    crumbs.push({ text: currentPage })
  }
  return crumbs
}

export { resolveServerContext, serverBreadcrumbs }
