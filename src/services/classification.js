import * as fs from 'node:fs/promises'
import * as url from 'node:url'
import path from 'node:path'

const __dirname = path.dirname(url.fileURLToPath(import.meta.url))

let store = null

async function _load () {
  if (store !== null) {
    return store
  }
  const dataPath = path.join(__dirname, '../data/mock-classifications.json')
  const raw = await fs.readFile(dataPath, 'utf8')
  store = JSON.parse(raw)
  return store
}

async function getUnclassified () {
  const all = await _load()
  return all.filter((r) => r.tier === null)
}

async function getByServer (serverId) {
  const all = await _load()
  return all.filter((r) => r.serverId === serverId)
}

async function classify (id, tier, classifiedBy) {
  const all = await _load()
  const resource = all.find((r) => r.id === id)
  if (resource) {
    resource.tier = tier
    resource.classifiedBy = classifiedBy
    resource.classifiedAt = new Date().toISOString()
  }
}

export { getUnclassified, getByServer, classify }
