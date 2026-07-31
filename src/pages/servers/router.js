import { getServerDetail } from './detail/controller.js'
import { postAutoCheck } from './auto-check/controller.js'
import { postSimulateFailure } from './simulate-failure/controller.js'
import { getRequestAccess } from './request/controller.js'
import { getVerifyAccess, postVerifyAccess } from './verify/controller.js'
import { getConsent, getConnect, getConnectCallback } from './connect/controller.js'
import { getDisconnect, postDisconnect } from './disconnect/controller.js'
import { getCheckMcp, postCheckMcp } from './check-mcp/controller.js'
import { getClientSetup } from './client-setup/controller.js'

const serversRouter = {
  plugin: {
    name: 'serversRouter',
    register (server) {
      server.route([
        { method: 'GET', path: '/servers/{serverId}', handler: getServerDetail },
        { method: 'POST', path: '/servers/{serverId}/auto-check', handler: postAutoCheck },
        { method: 'POST', path: '/servers/{serverId}/simulate-failure', handler: postSimulateFailure },
        { method: 'GET', path: '/servers/{serverId}/request', handler: getRequestAccess },
        { method: 'GET', path: '/servers/{serverId}/verify', handler: getVerifyAccess },
        { method: 'POST', path: '/servers/{serverId}/verify', handler: postVerifyAccess },
        { method: 'GET', path: '/servers/{serverId}/connect', handler: getConnect },
        { method: 'GET', path: '/servers/{serverId}/connect/consent', handler: getConsent },
        { method: 'GET', path: '/servers/{serverId}/connect/callback', handler: getConnectCallback },
        { method: 'GET', path: '/servers/{serverId}/disconnect', handler: getDisconnect },
        { method: 'POST', path: '/servers/{serverId}/disconnect', handler: postDisconnect },
        { method: 'GET', path: '/servers/{serverId}/check-mcp', handler: getCheckMcp },
        { method: 'POST', path: '/servers/{serverId}/check-mcp', handler: postCheckMcp },
        { method: 'GET', path: '/servers/{serverId}/client-setup', handler: getClientSetup }
      ])
    }
  }
}

export { serversRouter }
