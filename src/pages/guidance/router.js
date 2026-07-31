import * as guidanceController from './controller.js'

const routes = [
  {
    method: 'GET',
    path: '/guidance',
    handler: guidanceController.getGuidance
  },
  {
    method: 'GET',
    path: '/guidance/how-it-works',
    handler: guidanceController.getHowItWorks
  },
  {
    method: 'GET',
    path: '/guidance/assessment',
    handler: guidanceController.getAssessment
  },
  {
    method: 'GET',
    path: '/guidance/building-servers',
    handler: guidanceController.getBuildingServers
  }
]

const guidanceRouter = {
  plugin: {
    name: 'guidanceRouter',
    register (server) {
      server.route(routes)
    }
  }
}

export {
  guidanceRouter
}
