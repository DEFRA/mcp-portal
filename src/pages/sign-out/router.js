import { getSignOut } from './controller.js'

const signOutRouter = {
  plugin: {
    name: 'signOutRouter',
    register (server) {
      server.route([
        {
          method: 'GET',
          path: '/sign-out',
          handler: getSignOut
        }
      ])
    }
  }
}

export { signOutRouter }
