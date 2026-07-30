import { getAuditSearch, getAuditDetail } from './audit/controller.js'
import { getClassificationQueue, getClassificationByServer, postClassify } from './classification/controller.js'
import { getClientList, getClientDetail, getRegisterClient, postRegisterClient } from './clients/controller.js'
import { getEntitlements } from './entitlements/controller.js'
import { getCredentials } from './credentials/controller.js'

const adminRouter = {
  plugin: {
    name: 'adminRouter',
    register (server) {
      server.route([
        { method: 'GET', path: '/admin', handler: (req, h) => h.redirect('/admin/audit') },
        { method: 'GET', path: '/admin/audit', handler: getAuditSearch },
        { method: 'GET', path: '/admin/audit/{id}', handler: getAuditDetail },
        { method: 'GET', path: '/admin/classification', handler: getClassificationQueue },
        { method: 'GET', path: '/admin/classification/{serverId}', handler: getClassificationByServer },
        { method: 'POST', path: '/admin/classification/{serverId}/{id}', handler: postClassify },
        { method: 'GET', path: '/admin/clients', handler: getClientList },
        { method: 'GET', path: '/admin/clients/new', handler: getRegisterClient },
        { method: 'POST', path: '/admin/clients/new', handler: postRegisterClient },
        { method: 'GET', path: '/admin/clients/{id}', handler: getClientDetail },
        { method: 'GET', path: '/admin/entitlements', handler: getEntitlements },
        { method: 'GET', path: '/admin/credentials', handler: getCredentials }
      ])
    }
  }
}

export { adminRouter }
