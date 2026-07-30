import { statusCodes } from '../../../constants/status-codes.js'
import { resolveServerContext, serverBreadcrumbs } from '../helpers.js'
import { disconnect } from '../../../services/portal.js'

async function getDisconnect (request, h) {
  const { server, state, serverId } = await resolveServerContext(request)

  if (!server) {
    return h.response({ message: `Server '${serverId}' not found` }).code(statusCodes.HTTP_STATUS_NOT_FOUND)
  }

  const urlId = server.id.replace(/\//g, '~')

  return h.view('servers/disconnect/page.njk', {
    server,
    state,
    urlId,
    breadcrumbs: serverBreadcrumbs(server, 'Disconnect')
  }).code(statusCodes.HTTP_STATUS_OK)
}

async function postDisconnect (request, h) {
  const { server, user, serverId } = await resolveServerContext(request)

  if (!server) {
    return h.response({ message: `Server '${serverId}' not found` }).code(statusCodes.HTTP_STATUS_NOT_FOUND)
  }

  await disconnect(user.id, server.id)

  return h.redirect(`/servers/${server.id.replace(/\//g, '~')}`)
}

export { getDisconnect, postDisconnect }
