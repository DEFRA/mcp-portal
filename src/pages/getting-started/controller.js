function getGettingStarted (request, h) {
  return h.redirect('/guidance').permanent()
}

export {
  getGettingStarted
}
