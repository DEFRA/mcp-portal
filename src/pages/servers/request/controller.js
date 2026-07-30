import { statusCodes } from '../../../constants/status-codes.js'
import { resolveServerContext, serverBreadcrumbs } from '../helpers.js'

async function getRequestAccess (request, h) {
  const { server, state, serverId, user } = await resolveServerContext(request)

  if (!server) {
    return h.response({ message: `Server '${serverId}' not found` }).code(statusCodes.HTTP_STATUS_NOT_FOUND)
  }

  const urlId = server.id.replace(/\//g, '~')
  const tier = server.portal?.tiers?.[0]

  const subject = encodeURIComponent(
    `MCP server access request — ${server.title}${tier ? ` — ${tier.name}` : ''}`
  )
  const body = encodeURIComponent(
    `Hi,\n\nI'd like to request access to the ${server.title} MCP server.\n\nServer: ${server.title} (${server.id})\nAccess level: ${tier?.name ?? 'Standard'}\nMy email: ${user.email}\nJustification: [Please add a brief reason for needing access]\n\nThis request was generated from the MCP Portal.\nThank you.`
  )
  const mailtoUrl = `mailto:${server.portal?.accessMailbox ?? 'aice@defra.gov.uk'}?subject=${subject}&body=${body}`

  return h.view('servers/request/page.njk', {
    server,
    state,
    urlId,
    tier,
    mailtoUrl,
    breadcrumbs: serverBreadcrumbs(server, 'Request access')
  }).code(statusCodes.HTTP_STATUS_OK)
}

export { getRequestAccess }
