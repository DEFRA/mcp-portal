import { signOut } from '../../services/auth.js'

function getSignOut (request, h) {
  signOut(request)
  return h.redirect('/sign-in')
}

export { getSignOut }
