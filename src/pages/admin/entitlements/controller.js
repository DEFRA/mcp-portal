import { statusCodes } from '../../../constants/status-codes.js'
import { getServers } from '../../../api/registry/service.js'
import * as fs from 'node:fs/promises'
import * as url from 'node:url'
import path from 'node:path'

const __dirname = path.dirname(url.fileURLToPath(import.meta.url))

async function getEntitlements (request, h) {
  const servers = await getServers()
  const visible = servers.filter((s) => !s.hidden)

  const statesPath = path.join(__dirname, '../../../data/mock-user-states.json')
  const statesRaw = await fs.readFile(statesPath, 'utf8')
  const allStates = JSON.parse(statesRaw)

  const personasPath = path.join(__dirname, '../../../data/mock-personas.json')
  const personasRaw = await fs.readFile(personasPath, 'utf8')
  const personas = JSON.parse(personasRaw)

  // Build entitlement rows: persona × server where entitled = true
  const rows = []
  for (const persona of personas) {
    const states = allStates[persona.id] ?? []
    for (const state of states) {
      if (state.entitled) {
        const server = visible.find((s) => s.id === state.serverId)
        if (server) {
          rows.push({
            persona,
            server,
            tier: state.entitledTier,
            urlId: server.id.replace(/\//g, '~')
          })
        }
      }
    }
  }

  return h.view('admin/entitlements/page.njk', {
    rows,
    page: 'admin',
    breadcrumbs: [{ text: 'Home', href: '/' }, { text: 'Admin' }, { text: 'Entitlements' }]
  }).code(statusCodes.HTTP_STATUS_OK)
}

export { getEntitlements }
