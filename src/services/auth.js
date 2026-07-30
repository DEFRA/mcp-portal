import * as fs from 'node:fs/promises'
import * as url from 'node:url'
import path from 'node:path'

const __dirname = path.dirname(url.fileURLToPath(import.meta.url))

let cachedPersonas = null

async function _loadPersonas () {
  if (cachedPersonas !== null) {
    return cachedPersonas
  }
  const dataPath = path.join(__dirname, '../data/mock-personas.json')
  const raw = await fs.readFile(dataPath, 'utf8')
  cachedPersonas = JSON.parse(raw)
  return cachedPersonas
}

/**
 * @returns {Promise<import('./types.js').MockPersona[]>}
 */
async function getPersonas () {
  return _loadPersonas()
}

/**
 * @param {string} id
 * @returns {Promise<import('./types.js').MockPersona|undefined>}
 */
async function getPersona (id) {
  const personas = await _loadPersonas()
  return personas.find((p) => p.id === id)
}

/**
 * Get the signed-in user from a Hapi request.
 * Returns null if no session exists.
 *
 * @param {import('@hapi/hapi').Request} request
 * @returns {import('./types.js').MockPersona|null}
 */
function getCurrentUser (request) {
  return request.yar.get('user') ?? null
}

/**
 * Sign a persona in by storing them in the session.
 *
 * @param {import('@hapi/hapi').Request} request
 * @param {import('./types.js').MockPersona} persona
 */
function signIn (request, persona) {
  request.yar.set('user', persona)
}

/**
 * Sign the current user out.
 *
 * @param {import('@hapi/hapi').Request} request
 */
function signOut (request) {
  request.yar.clear('user')
}

export { getPersonas, getPersona, getCurrentUser, signIn, signOut }
