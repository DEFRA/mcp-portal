import { getClearSessionData } from './controller.js'

const clearSessionDataRouter = {
  plugin: {
    name: 'clearSessionDataRouter',
    register (server) {
      server.route([
        {
          method: 'GET',
          path: '/clear-session-data',
          handler: getClearSessionData
        }
      ])
    }
  }
}

export { clearSessionDataRouter }
