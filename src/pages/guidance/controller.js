import { statusCodes } from '../../constants/status-codes.js'

function getGuidance (request, h) {
  return h.view('guidance/page.njk', { page: 'guidance' })
    .code(statusCodes.HTTP_STATUS_OK)
}

function getHowItWorks (request, h) {
  return h.view('guidance/how-it-works.njk', {
    page: 'guidance',
    breadcrumbs: [
      { text: 'Servers', href: '/' },
      { text: 'Guidance', href: '/guidance' },
      { text: 'How the portal works' }
    ]
  }).code(statusCodes.HTTP_STATUS_OK)
}

function getAssessment (request, h) {
  return h.view('guidance/assessment.njk', {
    page: 'guidance',
    breadcrumbs: [
      { text: 'Servers', href: '/' },
      { text: 'Guidance', href: '/guidance' },
      { text: 'Assessment criteria' }
    ]
  }).code(statusCodes.HTTP_STATUS_OK)
}

function getBuildingServers (request, h) {
  return h.view('guidance/building-servers.njk', {
    page: 'guidance',
    breadcrumbs: [
      { text: 'Servers', href: '/' },
      { text: 'Guidance', href: '/guidance' },
      { text: 'Building an MCP server' }
    ]
  }).code(statusCodes.HTTP_STATUS_OK)
}

export {
  getGuidance,
  getHowItWorks,
  getAssessment,
  getBuildingServers
}
