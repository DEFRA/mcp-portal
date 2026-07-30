import { statusCodes } from '../../../constants/status-codes.js'
import { searchAuditEvents, getAuditEvent, getDistinctUsers, getDistinctClients } from '../../../services/audit.js'
import { getServers } from '../../../api/registry/service.js'

async function getAuditSearch (request, h) {
  const { userId, serverId, clientId, outcome, page } = request.query

  const [result, users, clients, servers] = await Promise.all([
    searchAuditEvents({ userId, serverId, clientId, outcome, page }),
    getDistinctUsers(),
    getDistinctClients(),
    getServers()
  ])

  return h.view('admin/audit/page.njk', {
    ...result,
    filters: { userId, serverId, clientId, outcome },
    users,
    clients,
    servers: servers.filter((s) => !s.hidden),
    page: 'admin',
    breadcrumbs: [{ text: 'Home', href: '/' }, { text: 'Admin' }, { text: 'Audit log' }]
  }).code(statusCodes.HTTP_STATUS_OK)
}

async function getAuditDetail (request, h) {
  const event = await getAuditEvent(request.params.id)

  if (!event) {
    return h.response({ message: 'Audit event not found' }).code(statusCodes.HTTP_STATUS_NOT_FOUND)
  }

  return h.view('admin/audit/detail.njk', {
    event,
    page: 'admin',
    breadcrumbs: [
      { text: 'Home', href: '/' },
      { text: 'Admin' },
      { text: 'Audit log', href: '/admin/audit' },
      { text: `Event ${event.id}` }
    ]
  }).code(statusCodes.HTTP_STATUS_OK)
}

export { getAuditSearch, getAuditDetail }
