import { statusCodes } from '../../constants/status-codes.js'
import { getPersonas, getPersona, signIn } from '../../services/auth.js'

async function getSignIn (request, h) {
  const personas = await getPersonas()
  return h.view('sign-in/page.njk', { personas })
    .code(statusCodes.HTTP_STATUS_OK)
}

async function postSignIn (request, h) {
  const { personaId } = request.payload
  const persona = await getPersona(personaId)

  if (!persona) {
    const personas = await getPersonas()
    return h.view('sign-in/page.njk', {
      personas,
      error: 'Please select an account to sign in with.'
    }).code(statusCodes.HTTP_STATUS_BAD_REQUEST)
  }

  signIn(request, persona)
  return h.redirect('/')
}

export { getSignIn, postSignIn }
