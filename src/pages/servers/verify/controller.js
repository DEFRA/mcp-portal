import { statusCodes } from '../../../constants/status-codes.js'
import { resolveServerContext, serverBreadcrumbs } from '../helpers.js'
import { simulateVerifySuccess } from '../../../services/portal.js'

async function getVerifyAccess (request, h) {
  const { server, state, serverId } = await resolveServerContext(request)

  if (!server) {
    return h.response({ message: `Server '${serverId}' not found` }).code(statusCodes.HTTP_STATUS_NOT_FOUND)
  }

  const urlId = server.id.replace(/\//g, '~')

  return h.view('servers/verify/page.njk', {
    server,
    state,
    urlId,
    result: request.query.result ?? null,
    breadcrumbs: serverBreadcrumbs(server, 'Check your access')
  }).code(statusCodes.HTTP_STATUS_OK)
}

async function postVerifyAccess (request, h) {
  const { server, user, state, serverId } = await resolveServerContext(request)

  if (!server) {
    return h.response({ message: `Server '${serverId}' not found` }).code(statusCodes.HTTP_STATUS_NOT_FOUND)
  }

  const urlId = server.id.replace(/\//g, '~')

  if (state.entitled) {
    return h.redirect(`/servers/${urlId}/verify?result=already`)
  }

  // Prototype: simulate the check — always grants entitlement on click
  await simulateVerifySuccess(user.id, server.id)
  return h.redirect(`/servers/${urlId}/verify?result=success`)
  // In a real implementation: call Entra / Graph API to check group membership.
  // If not entitled yet, redirect without a result param (shows the "check again" prompt).
}

export { getVerifyAccess, postVerifyAccess }
