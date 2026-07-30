import { statusCodes } from '../../../constants/status-codes.js'
import { resolveServerContext } from '../helpers.js'

async function getServerDetail (request, h) {
  const { server, state, userStatus, serverId } = await resolveServerContext(request)

  if (!server) {
    return h.response({ message: `Server '${serverId}' not found` }).code(statusCodes.HTTP_STATUS_NOT_FOUND)
  }

  const urlId = server.id.replace(/\//g, '~')
  const tierNames = server.portal?.tiers?.map((t) => t.name).join(', ') ?? '—'

  return h.view('servers/detail/page.njk', {
    server,
    state,
    userStatus,
    urlId,
    tierNames,
    breadcrumbs: [{ text: 'Home', href: '/' }, { text: server.title }]
  }).code(statusCodes.HTTP_STATUS_OK)
}

export { getServerDetail }
