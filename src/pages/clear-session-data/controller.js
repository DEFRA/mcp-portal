function getClearSessionData (request, h) {
  request.yar.reset()
  return h.redirect('/')
}

export { getClearSessionData }
