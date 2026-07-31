import { statusCodes } from '../../constants/status-codes.js'

function getGettingStarted (request, h) {
  return h.view('getting-started/page.njk')
    .code(statusCodes.HTTP_STATUS_OK)
}

export {
  getGettingStarted
}
