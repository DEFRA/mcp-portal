import { statusCodes } from '../../constants/status-codes.js'

function getApiReference (request, h) {
  return h.view('api-reference/page.njk', { page: 'api-reference' })
    .code(statusCodes.HTTP_STATUS_OK)
}

export {
  getApiReference
}
