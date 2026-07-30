import { statusCodes } from '../../../constants/status-codes.js'
import { getUnclassified, getByServer, classify } from '../../../services/classification.js'
import { getServers } from '../../../api/registry/service.js'
import { getCurrentUser } from '../../../services/auth.js'

async function getClassificationQueue (request, h) {
  const [unclassified, servers] = await Promise.all([
    getUnclassified(),
    getServers()
  ])

  return h.view('admin/classification/page.njk', {
    unclassified,
    servers: servers.filter((s) => !s.hidden),
    page: 'admin',
    breadcrumbs: [{ text: 'Home', href: '/' }, { text: 'Admin' }, { text: 'Sensitivity levels' }]
  }).code(statusCodes.HTTP_STATUS_OK)
}

async function getClassificationByServer (request, h) {
  const resolvedId = request.params.serverId.replace(/~/g, '/')
  const servers = await getServers()
  const server = servers.find((s) => s.id === resolvedId)

  if (!server) {
    return h.response({ message: 'Server not found' }).code(statusCodes.HTTP_STATUS_NOT_FOUND)
  }

  const resources = await getByServer(resolvedId)

  return h.view('admin/classification/server.njk', {
    server,
    resources,
    urlId: server.id.replace(/\//g, '~'),
    page: 'admin',
    breadcrumbs: [
      { text: 'Home', href: '/' },
      { text: 'Admin' },
      { text: 'Sensitivity levels', href: '/admin/classification' },
      { text: server.title }
    ]
  }).code(statusCodes.HTTP_STATUS_OK)
}

async function postClassify (request, h) {
  const user = getCurrentUser(request)
  const { id } = request.params
  const { tier } = request.payload

  await classify(id, tier, user.email)

  return h.redirect(`/admin/classification/${request.params.serverId}`)
}

export { getClassificationQueue, getClassificationByServer, postClassify }
