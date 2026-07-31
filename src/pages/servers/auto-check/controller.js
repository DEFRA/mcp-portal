import { statusCodes } from '../../../constants/status-codes.js'
import { resolveServerContext } from '../helpers.js'
import { simulateVerifySuccess, simulateConnectSuccess, simulateMcpCheckSuccess } from '../../../services/portal.js'

async function postAutoCheck (request, h) {
  const { server, user, state, serverId } = await resolveServerContext(request)

  if (!server) {
    return h.response({ message: `Server '${serverId}' not found` }).code(statusCodes.HTTP_STATUS_NOT_FOUND)
  }

  const urlId = server.id.replace(/\//g, '~')
  const authType = server.portal?.authType

  if (!state.entitled) {
    await simulateVerifySuccess(user.id, server.id)
  }

  if (authType === 'third-party' && !state.connected) {
    await simulateConnectSuccess(user.id, server.id)
  }

  await simulateMcpCheckSuccess(user.id, server.id)

  return h.redirect(`/servers/${urlId}`)
}

export { postAutoCheck }
