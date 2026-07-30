import { statusCodes } from '../../constants/status-codes.js'
import { getServers } from '../../api/registry/service.js'
import { getUserServers } from '../../services/portal.js'
import { getCurrentUser } from '../../services/auth.js'

/**
 * @param {import('@hapi/hapi').Request} request
 * @param {import('@hapi/hapi').ResponseToolkit} h
 */
async function getRegistry (request, h) {
  const { channel = 'all' } = request.query
  const user = getCurrentUser(request)

  let servers
  if (user) {
    const userServers = await getUserServers(user.id)
    const filtered = channel === 'all'
      ? userServers
      : userServers.filter((s) => s.server.channel === channel)
    servers = filtered.map((s) => ({ ...s.server, userStatus: s.userStatus, state: s.state }))
  } else {
    const allServers = await getServers()
    const visible = allServers.filter((s) => !s.hidden)
    servers = channel === 'all'
      ? visible
      : visible.filter((s) => s.channel === channel)
  }

  return h.view('registry/page.njk', { servers, activeChannel: channel })
    .code(statusCodes.HTTP_STATUS_OK)
}

export {
  getRegistry
}
