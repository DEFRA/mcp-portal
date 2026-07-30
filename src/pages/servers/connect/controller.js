import { statusCodes } from '../../../constants/status-codes.js'
import { resolveServerContext, serverBreadcrumbs } from '../helpers.js'
import { simulateConnectSuccess } from '../../../services/portal.js'

async function getConnect (request, h) {
  const { server, state, serverId } = await resolveServerContext(request)

  if (!server) {
    return h.response({ message: `Server '${serverId}' not found` }).code(statusCodes.HTTP_STATUS_NOT_FOUND)
  }

  if (server.portal?.authType !== 'third-party') {
    return h.redirect(`/servers/${server.id.replace(/\//g, '~')}/setup`)
  }

  if (!state.entitled) {
    return h.redirect(`/servers/${server.id.replace(/\//g, '~')}/setup`)
  }

  const urlId = server.id.replace(/\//g, '~')

  return h.view('servers/connect/page.njk', {
    server,
    state,
    urlId,
    breadcrumbs: serverBreadcrumbs(server, 'Link your account')
  }).code(statusCodes.HTTP_STATUS_OK)
}

async function getConnectCallback (request, h) {
  const { server, user, serverId } = await resolveServerContext(request)

  if (!server) {
    return h.response({ message: `Server '${serverId}' not found` }).code(statusCodes.HTTP_STATUS_NOT_FOUND)
  }

  const urlId = server.id.replace(/\//g, '~')
  const { simulated, error } = request.query

  if (error) {
    return h.view('servers/connect/callback.njk', {
      server,
      urlId,
      success: false,
      breadcrumbs: serverBreadcrumbs(server, 'Link your account')
    }).code(statusCodes.HTTP_STATUS_OK)
  }

  if (simulated) {
    await simulateConnectSuccess(user.id, server.id)
  }

  return h.view('servers/connect/callback.njk', {
    server,
    urlId,
    success: true,
    breadcrumbs: serverBreadcrumbs(server, 'Link your account')
  }).code(statusCodes.HTTP_STATUS_OK)
}

export { getConnect, getConnectCallback }
