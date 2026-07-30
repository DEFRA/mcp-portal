import * as fs from 'node:fs/promises'
import * as url from 'node:url'
import path from 'node:path'

const __dirname = path.dirname(url.fileURLToPath(import.meta.url))

let store = null

async function _load () {
  if (store !== null) {
    return store
  }
  const dataPath = path.join(__dirname, '../data/mock-clients.json')
  const raw = await fs.readFile(dataPath, 'utf8')
  store = JSON.parse(raw)
  return store
}

async function getClients () {
  return _load()
}

async function getClient (id) {
  const clients = await _load()
  return clients.find((c) => c.id === id) ?? null
}

async function registerClient (client) {
  const clients = await _load()
  clients.push({
    id: `client-${client.name.toLowerCase().replace(/\s+/g, '-')}`,
    name: client.name,
    description: client.description,
    trustedServers: [],
    registeredAt: new Date().toISOString(),
    registeredBy: client.registeredBy
  })
}

export { getClients, getClient, registerClient }
