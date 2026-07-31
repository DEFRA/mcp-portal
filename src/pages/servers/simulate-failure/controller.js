import { statusCodes } from '../../../constants/status-codes.js'
import { resolveServerContext } from '../helpers.js'
import { simulateMcpCheckFailure } from '../../../services/portal.js'

async function postSimulateFailure (request, h) {
  const { server, user, serverId } = await resolveServerContext(request)

  if (!server) {
    return h.response({ message: `Server '${serverId}' not found` }).code(statusCodes.HTTP_STATUS_NOT_FOUND)
  }

  await simulateMcpCheckFailure(user.id, server.id)

  return h.redirect(`/servers/${server.id.replace(/\//g, '~')}`)
}

export { postSimulateFailure }
