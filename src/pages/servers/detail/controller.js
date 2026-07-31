import { statusCodes } from '../../../constants/status-codes.js'
import { resolveServerContext } from '../helpers.js'

function buildSteps (server, user, checks, urlId) {
  const isThirdParty = server.portal?.authType === 'third-party'

  const accessStatus = checks?.accessCheck.status ?? 'not-checked'
  const accessStatusText = checks?.accessCheck.statusText ?? 'Not checked'
  const linkStatus = checks?.linkCheck.status ?? 'not-checked'
  const linkStatusText = checks?.linkCheck.statusText ?? 'Not checked'
  const connectivityStatus = checks?.connectivityCheck.status ?? 'not-checked'
  const connectivityStatusText = checks?.connectivityCheck.statusText ?? 'Not checked'

  const accessPassed = accessStatus === 'confirmed' || accessStatus === 'not-required'
  const linkPassed = linkStatus === 'confirmed' || linkStatus === 'not-required'

  return [
    {
      number: 1,
      title: 'Sign in to the portal',
      href: user ? null : '/sign-in',
      status: user ? 'confirmed' : 'not-checked',
      statusText: user ? 'Signed in' : 'Not signed in'
    },
    {
      number: 2,
      title: 'Check access entitlement',
      href: user ? `/servers/${urlId}/verify` : null,
      status: accessStatus,
      statusText: accessStatusText
    },
    {
      number: 3,
      title: isThirdParty ? `Link your ${server.portal.upstreamService} account` : 'Link service account',
      href: isThirdParty && accessPassed ? `/servers/${urlId}/connect` : null,
      status: linkStatus,
      statusText: linkStatusText
    },
    {
      number: 4,
      title: 'Check MCP connection',
      href: accessPassed && linkPassed ? `/servers/${urlId}/check-mcp` : null,
      status: connectivityStatus,
      statusText: connectivityStatusText
    }
  ]
}

async function getServerDetail (request, h) {
  const { server, user, state, userStatus, checks, serverId } = await resolveServerContext(request)

  if (!server) {
    return h.response({ message: `Server '${serverId}' not found` }).code(statusCodes.HTTP_STATUS_NOT_FOUND)
  }

  const urlId = server.id.replace(/\//g, '~')
  const selfService = server.portal?.authType === 'self-service'
  const steps = selfService ? null : buildSteps(server, user, checks, urlId)
  const allPassed = steps && steps.every((s) => s.status === 'confirmed' || s.status === 'working' || s.status === 'not-required')
  const tierNames = server.portal?.tiers?.map((t) => t.name).join(', ') ?? '—'

  return h.view('servers/detail/page.njk', {
    server,
    user,
    state,
    userStatus,
    urlId,
    steps,
    allPassed,
    selfService,
    tierNames,
    breadcrumbs: [{ text: 'Home', href: '/' }, { text: server.title }]
  }).code(statusCodes.HTTP_STATUS_OK)
}

export { getServerDetail }
