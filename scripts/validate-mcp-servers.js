#!/usr/bin/env node

/**
 * Validates src/data/mcp-servers.json against the registry Joi schema.
 * Exits with a non-zero code if validation fails.
 */

import { getServers } from '../src/api/registry/service.js'

try {
  const servers = await getServers()
  console.log(`✓ mcp-servers.json is valid (${servers.length} server${servers.length === 1 ? '' : 's'})`)
} catch (err) {
  console.error(`✗ mcp-servers.json validation failed:\n  ${err.message}`)
  process.exit(1)
}
