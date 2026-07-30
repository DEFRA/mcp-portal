import { statusCodes } from '../../../constants/status-codes.js'
import { resolveServerContext, serverBreadcrumbs } from '../helpers.js'
import { simulateMcpCheckSuccess, simulateMcpCheckFailure } from '../../../services/portal.js'

async function getCheckMcp (request, h) {
  const { server, state, serverId } = await resolveServerContext(request)

  if (!server) {
    return h.response({ message: `Server '${serverId}' not found` }).code(statusCodes.HTTP_STATUS_NOT_FOUND)
  }

  const urlId = server.id.replace(/\//g, '~')
  const result = request.query.result ?? null

  return h.view('servers/check-mcp/page.njk', {
    server,
    state,
    urlId,
    result,
    breadcrumbs: serverBreadcrumbs(server, 'Check MCP connection')
  }).code(statusCodes.HTTP_STATUS_OK)
}

async function postCheckMcp (request, h) {
  const { server, user, state, serverId } = await resolveServerContext(request)

  if (!server) {
    return h.response({ message: `Server '${serverId}' not found` }).code(statusCodes.HTTP_STATUS_NOT_FOUND)
  }

  const urlId = server.id.replace(/\//g, '~')
  const authType = server.portal?.authType

  // Prototype simulation: pass if all prior checks are satisfied
  const success = _simulateMcpCheck(server, state, authType)

  if (success) {
    await simulateMcpCheckSuccess(user.id, server.id)
    return h.redirect(`/servers/${urlId}/check-mcp?result=success`)
  } else {
    await simulateMcpCheckFailure(user.id, server.id)
    return h.redirect(`/servers/${urlId}/check-mcp?result=failed`)
  }
}

function _simulateMcpCheck (server, state, authType) {
  if (authType === 'self-service') return true
  if (!state.entitled) return false
  if (authType === 'third-party' && !state.connected) return false
  return true
}

export { getCheckMcp, postCheckMcp }
