import { statusCodes } from '../../../constants/status-codes.js'
import { getClients, getClient, registerClient } from '../../../services/clients.js'
import { getServers } from '../../../api/registry/service.js'
import { getCurrentUser } from '../../../services/auth.js'

async function getClientList (request, h) {
  const clients = await getClients()

  return h.view('admin/clients/page.njk', {
    clients,
    page: 'admin',
    breadcrumbs: [{ text: 'Home', href: '/' }, { text: 'Admin' }, { text: 'Apps' }]
  }).code(statusCodes.HTTP_STATUS_OK)
}

async function getClientDetail (request, h) {
  const [client, servers] = await Promise.all([
    getClient(request.params.id),
    getServers()
  ])

  if (!client) {
    return h.response({ message: 'Client not found' }).code(statusCodes.HTTP_STATUS_NOT_FOUND)
  }

  const serverMap = Object.fromEntries(servers.map((s) => [s.id, s]))

  return h.view('admin/clients/detail.njk', {
    client,
    serverMap,
    page: 'admin',
    breadcrumbs: [
      { text: 'Home', href: '/' },
      { text: 'Admin' },
      { text: 'Apps', href: '/admin/clients' },
      { text: client.name }
    ]
  }).code(statusCodes.HTTP_STATUS_OK)
}

async function getRegisterClient (request, h) {
  return h.view('admin/clients/new.njk', {
    page: 'admin',
    breadcrumbs: [
      { text: 'Home', href: '/' },
      { text: 'Admin' },
      { text: 'Apps', href: '/admin/clients' },
      { text: 'Register new app' }
    ]
  }).code(statusCodes.HTTP_STATUS_OK)
}

async function postRegisterClient (request, h) {
  const user = getCurrentUser(request)
  const { name, description } = request.payload

  if (!name || !name.trim()) {
    return h.view('admin/clients/new.njk', {
      page: 'admin',
      errors: [{ text: 'Enter a name for the app' }],
      values: request.payload
    }).code(statusCodes.HTTP_STATUS_BAD_REQUEST)
  }

  await registerClient({ name, description, registeredBy: user.email })
  return h.redirect('/admin/clients')
}

export { getClientList, getClientDetail, getRegisterClient, postRegisterClient }
