import * as fs from 'node:fs/promises'
import * as url from 'node:url'
import path from 'node:path'

import { getServers, getServer } from '../api/registry/service.js'

const __dirname = path.dirname(url.fileURLToPath(import.meta.url))

// In-memory state — keyed by personaId, then serverId.
// Initialised from mock-user-states.json, then mutated as the prototype runs.
let stateStore = null

async function _loadStateStore () {
  if (stateStore !== null) {
    return stateStore
  }
  const dataPath = path.join(__dirname, '../data/mock-user-states.json')
  const raw = await fs.readFile(dataPath, 'utf8')
  stateStore = JSON.parse(raw)
  return stateStore
}

/**
 * Get the per-server state for a given user.
 *
 * @param {string} personaId
 * @param {string} serverId
 * @returns {Promise<import('./types.js').UserServerState>}
 */
async function getUserServerState (personaId, serverId) {
  const store = await _loadStateStore()
  const states = store[personaId] ?? []
  const existing = states.find((s) => s.serverId === serverId)
  if (existing) {
    return existing
  }
  return {
    serverId,
    entitled: false,
    entitledTier: null,
    connected: false,
    connectedAt: null,
    requestSent: false,
    requestSentAt: null
  }
}

/**
 * Get all server states for a user, merged with full server records.
 *
 * @param {string} personaId
 * @returns {Promise<Array<{server: object, state: import('./types.js').UserServerState, userStatus: string}>>}
 */
async function getUserServers (personaId) {
  const servers = await getServers()
  const visible = servers.filter((s) => !s.hidden)

  return Promise.all(
    visible.map(async (server) => {
      const state = await getUserServerState(personaId, server.id)
      return {
        server,
        state,
        userStatus: _deriveUserStatus(state, server)
      }
    })
  )
}

/**
 * Compute per-check diagnostic results for a server+state combination.
 *
 * @param {import('./types.js').UserServerState} state
 * @param {object} server
 * @returns {{ accessCheck: object, linkCheck: object, connectivityCheck: object }}
 */
function _deriveChecks (state, server) {
  const authType = server.portal?.authType

  // Check 1: Access entitlement
  let accessCheck
  if (authType === 'self-service') {
    accessCheck = { status: 'not-required', statusText: 'Self-managed' }
  } else if (state.entitled) {
    accessCheck = { status: 'confirmed', statusText: 'Confirmed' }
  } else if (state.requestSent) {
    accessCheck = { status: 'not-checked', statusText: 'Pending' }
  } else {
    accessCheck = { status: 'not-checked', statusText: 'Not checked' }
  }

  // Check 2: Account linking (third-party only)
  let linkCheck
  if (authType !== 'third-party') {
    linkCheck = { status: 'not-required', statusText: 'Not required' }
  } else if (state.connected) {
    linkCheck = { status: 'confirmed', statusText: 'Linked' }
  } else if (state.entitled && !state.connected) {
    linkCheck = { status: 'issue', statusText: 'Not linked' }
  } else {
    linkCheck = { status: 'not-checked', statusText: 'Not checked' }
  }

  // Check 3: MCP connectivity
  let connectivityCheck
  if (state.mcpVerified) {
    connectivityCheck = { status: 'working', statusText: 'Working' }
  } else if (state.mcpCheckFailed) {
    connectivityCheck = { status: 'issue', statusText: 'Issue found' }
  } else {
    connectivityCheck = { status: 'not-checked', statusText: 'Not checked' }
  }

  return { accessCheck, linkCheck, connectivityCheck }
}

/**
 * Compute the user-facing status label for a server+state combination.
 * Delegates to _deriveChecks for consistency.
 *
 * @param {import('./types.js').UserServerState} state
 * @param {object} server
 * @returns {string}
 */
function _deriveUserStatus (state, server) {
  const authType = server.portal?.authType

  if (authType === 'self-service') {
    return 'self-service'
  }
  if (!state.entitled && state.connected) {
    return 'orphaned'
  }
  if (state.entitled && (authType !== 'third-party' || state.connected)) {
    return 'ready'
  }
  if (state.entitled && authType === 'third-party' && !state.connected) {
    return 'action-needed'
  }
  return 'not-set-up'
}

/**
 * Mark that a user has sent an access request for a server.
 *
 * @param {string} personaId
 * @param {string} serverId
 */
async function markRequestSent (personaId, serverId) {
  await _mutateState(personaId, serverId, (s) => {
    s.requestSent = true
    s.requestSentAt = new Date().toISOString()
  })
}

/**
 * Simulate a successful access verification (grants entitlement in mock).
 *
 * @param {string} personaId
 * @param {string} serverId
 */
async function simulateVerifySuccess (personaId, serverId) {
  const server = await getServer(serverId)
  const defaultTier = server?.portal?.tiers?.[0]?.id ?? 'standard'

  await _mutateState(personaId, serverId, (s) => {
    s.entitled = true
    s.entitledTier = defaultTier
  })
}

/**
 * Simulate completing OAuth — marks the upstream account as linked.
 *
 * @param {string} personaId
 * @param {string} serverId
 */
async function simulateConnectSuccess (personaId, serverId) {
  await _mutateState(personaId, serverId, (s) => {
    s.connected = true
    s.connectedAt = new Date().toISOString()
  })
}

/**
 * Disconnect (remove) a user's linked account for a server.
 *
 * @param {string} personaId
 * @param {string} serverId
 */
async function disconnect (personaId, serverId) {
  await _mutateState(personaId, serverId, (s) => {
    s.connected = false
    s.connectedAt = null
  })
}

/**
 * Simulate a successful MCP connectivity check.
 *
 * @param {string} personaId
 * @param {string} serverId
 */
async function simulateMcpCheckSuccess (personaId, serverId) {
  await _mutateState(personaId, serverId, (s) => {
    s.mcpVerified = true
    s.mcpCheckFailed = false
  })
}

/**
 * Simulate a failed MCP connectivity check.
 *
 * @param {string} personaId
 * @param {string} serverId
 */
async function simulateMcpCheckFailure (personaId, serverId) {
  await _mutateState(personaId, serverId, (s) => {
    s.mcpVerified = false
    s.mcpCheckFailed = true
  })
}

async function _mutateState (personaId, serverId, mutator) {
  const store = await _loadStateStore()
  if (!store[personaId]) {
    store[personaId] = []
  }
  let state = store[personaId].find((s) => s.serverId === serverId)
  if (!state) {
    state = {
      serverId,
      entitled: false,
      entitledTier: null,
      connected: false,
      connectedAt: null,
      requestSent: false,
      requestSentAt: null,
      mcpVerified: false,
      mcpCheckFailed: false
    }
    store[personaId].push(state)
  }
  mutator(state)
}

export {
  getUserServerState,
  getUserServers,
  markRequestSent,
  simulateVerifySuccess,
  simulateConnectSuccess,
  simulateMcpCheckSuccess,
  simulateMcpCheckFailure,
  disconnect,
  _deriveChecks,
  _deriveUserStatus
}
