import { statusCodes } from '../../constants/status-codes.js'

function getHome (request, h) {
  return h.view('home/page.njk', { page: 'home' })
    .code(statusCodes.HTTP_STATUS_OK)
}

export {
  getHome
}
