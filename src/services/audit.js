import * as fs from 'node:fs/promises'
import * as url from 'node:url'
import path from 'node:path'

const __dirname = path.dirname(url.fileURLToPath(import.meta.url))

let cachedEvents = null

async function _loadEvents () {
  if (cachedEvents !== null) {
    return cachedEvents
  }
  const dataPath = path.join(__dirname, '../data/mock-audit.json')
  const raw = await fs.readFile(dataPath, 'utf8')
  cachedEvents = JSON.parse(raw)
  return cachedEvents
}

/**
 * @param {object} filters
 * @param {string} [filters.userId]
 * @param {string} [filters.serverId]
 * @param {string} [filters.clientId]
 * @param {string} [filters.outcome]
 * @param {number} [filters.page]
 * @param {number} [filters.perPage]
 * @returns {Promise<{events: object[], total: number, page: number, totalPages: number}>}
 */
async function searchAuditEvents (filters = {}) {
  const allEvents = await _loadEvents()
  const sorted = [...allEvents].sort((a, b) => b.timestamp.localeCompare(a.timestamp))

  let filtered = sorted
  if (filters.userId) {
    filtered = filtered.filter((e) => e.userId === filters.userId)
  }
  if (filters.serverId) {
    filtered = filtered.filter((e) => e.serverId === filters.serverId)
  }
  if (filters.clientId) {
    filtered = filtered.filter((e) => e.clientId === filters.clientId)
  }
  if (filters.outcome) {
    filtered = filtered.filter((e) => e.outcome === filters.outcome)
  }

  const page = Math.max(1, Number(filters.page) || 1)
  const perPage = Number(filters.perPage) || 20
  const total = filtered.length
  const totalPages = Math.max(1, Math.ceil(total / perPage))
  const start = (page - 1) * perPage
  const events = filtered.slice(start, start + perPage)

  return { events, total, page, totalPages }
}

async function getAuditEvent (id) {
  const events = await _loadEvents()
  return events.find((e) => e.id === id) ?? null
}

async function getDistinctUsers () {
  const events = await _loadEvents()
  const seen = new Map()
  for (const e of events) {
    if (!seen.has(e.userId)) {
      seen.set(e.userId, e.displayNameAtTime)
    }
  }
  return Array.from(seen.entries()).map(([id, name]) => ({ id, name }))
}

async function getDistinctClients () {
  const events = await _loadEvents()
  const seen = new Map()
  for (const e of events) {
    if (!seen.has(e.clientId)) {
      seen.set(e.clientId, e.clientName)
    }
  }
  return Array.from(seen.entries()).map(([id, name]) => ({ id, name }))
}

export { searchAuditEvents, getAuditEvent, getDistinctUsers, getDistinctClients }
