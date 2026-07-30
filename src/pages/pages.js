import { gettingStartedRouter } from './getting-started/router.js'
import { registryRouter } from './registry/router.js'
import { signInRouter } from './sign-in/router.js'
import { signOutRouter } from './sign-out/router.js'
import { serversRouter } from './servers/router.js'
import { adminRouter } from './admin/router.js'

const pageRouter = {
  plugin: {
    name: 'pageRouter',
    async register (server) {
      await server.register([
        registryRouter,
        gettingStartedRouter,
        signInRouter,
        signOutRouter,
        serversRouter,
        adminRouter
      ])
    }
  }
}

export {
  pageRouter
}
