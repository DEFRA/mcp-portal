import { getSignIn, postSignIn } from './controller.js'

const signInRouter = {
  plugin: {
    name: 'signInRouter',
    register (server) {
      server.route([
        {
          method: 'GET',
          path: '/sign-in',
          handler: getSignIn
        },
        {
          method: 'POST',
          path: '/sign-in',
          handler: postSignIn
        }
      ])
    }
  }
}

export { signInRouter }
