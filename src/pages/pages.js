import { homeRouter } from './home/router.js'
import { gettingStartedRouter } from './getting-started/router.js'
import { guidanceRouter } from './guidance/router.js'
import { apiReferenceRouter } from './api-reference/router.js'
import { registryRouter } from './registry/router.js'
import { signInRouter } from './sign-in/router.js'
import { signOutRouter } from './sign-out/router.js'
import { clearSessionDataRouter } from './clear-session-data/router.js'
import { serversRouter } from './servers/router.js'
import { adminRouter } from './admin/router.js'

const pageRouter = {
  plugin: {
    name: 'pageRouter',
    async register (server) {
      await server.register([
        homeRouter,
        registryRouter,
        guidanceRouter,
        apiReferenceRouter,
        gettingStartedRouter,
        signInRouter,
        signOutRouter,
        clearSessionDataRouter,
        serversRouter,
        adminRouter
      ])
    }
  }
}

export {
  pageRouter
}
