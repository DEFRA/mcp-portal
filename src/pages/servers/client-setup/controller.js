import { statusCodes } from '../../../constants/status-codes.js'
import { resolveServerContext, serverBreadcrumbs } from '../helpers.js'

async function getClientSetup (request, h) {
  const { server, state, userStatus, serverId } = await resolveServerContext(request)

  if (!server) {
    return h.response({ message: `Server '${serverId}' not found` }).code(statusCodes.HTTP_STATUS_NOT_FOUND)
  }

  const urlId = server.id.replace(/\//g, '~')
  const httpTransport = server.transports.find((t) => t.type === 'streamable-http' || t.type === 'sse')
  const stdioTransport = server.transports.find((t) => t.type === 'stdio')

  const claudeCodeConfig = httpTransport
    ? JSON.stringify({
      mcpServers: {
        [server.title.toLowerCase().replace(/\s+/g, '-')]: {
          type: 'http',
          url: httpTransport.url
        }
      }
    }, null, 2)
    : null

  return h.view('servers/client-setup/page.njk', {
    server,
    state,
    userStatus,
    urlId,
    httpTransport,
    stdioTransport,
    claudeCodeConfig,
    breadcrumbs: serverBreadcrumbs(server, 'Client setup')
  }).code(statusCodes.HTTP_STATUS_OK)
}

export { getClientSetup }
