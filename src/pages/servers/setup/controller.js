import { statusCodes } from '../../../constants/status-codes.js'
import { resolveServerContext, serverBreadcrumbs } from '../helpers.js'

async function getServerSetup (request, h) {
  const { server, state, userStatus, checks, serverId } = await resolveServerContext(request)

  if (!server) {
    return h.response({ message: `Server '${serverId}' not found` }).code(statusCodes.HTTP_STATUS_NOT_FOUND)
  }

  const urlId = server.id.replace(/\//g, '~')
  const authType = server.portal?.authType

  if (authType === 'self-service') {
    return h.view('servers/setup/page.njk', {
      server,
      state,
      userStatus,
      urlId,
      steps: null,
      allPassed: false,
      selfService: true,
      breadcrumbs: serverBreadcrumbs(server, 'Set up')
    }).code(statusCodes.HTTP_STATUS_OK)
  }

  const isThirdParty = authType === 'third-party'
  const accessPassed = checks.accessCheck.status === 'confirmed' || checks.accessCheck.status === 'not-required'
  const linkPassed = checks.linkCheck.status === 'confirmed' || checks.linkCheck.status === 'not-required'

  const steps = [
    {
      number: 1,
      title: 'Check access entitlement',
      href: `/servers/${urlId}/verify`,
      status: checks.accessCheck.status,
      statusText: checks.accessCheck.statusText
    },
    {
      number: 2,
      title: isThirdParty ? `Link your ${server.portal.upstreamService} account` : 'Link service account',
      href: isThirdParty && accessPassed ? `/servers/${urlId}/connect` : null,
      status: checks.linkCheck.status,
      statusText: checks.linkCheck.statusText
    },
    {
      number: 3,
      title: 'Check MCP connection',
      href: accessPassed && linkPassed ? `/servers/${urlId}/check-mcp` : null,
      status: checks.connectivityCheck.status,
      statusText: checks.connectivityCheck.statusText
    }
  ]

  const allPassed = accessPassed && linkPassed && checks.connectivityCheck.status === 'working'

  return h.view('servers/setup/page.njk', {
    server,
    state,
    userStatus,
    urlId,
    steps,
    allPassed,
    selfService: false,
    breadcrumbs: serverBreadcrumbs(server, 'Access checks')
  }).code(statusCodes.HTTP_STATUS_OK)
}

export { getServerSetup }
