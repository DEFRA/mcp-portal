import * as apiReferenceController from './controller.js'

const routes = [
  {
    method: 'GET',
    path: '/api-reference',
    handler: apiReferenceController.getApiReference
  }
]

const apiReferenceRouter = {
  plugin: {
    name: 'apiReferenceRouter',
    register (server) {
      server.route(routes)
    }
  }
}

export {
  apiReferenceRouter
}
