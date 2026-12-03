const { resolveTenantPoolByDomain } = require('../config/tenantManager');

async function requireTenant(req, res, next) {
  if (!req.user || !req.user.domainId) {
    return res.status(403).json({ success: false, message: 'No organization context' });
  }

  const tenantPool = await resolveTenantPoolByDomain(req.user.domainId);
  if (!tenantPool) {
    return res.status(403).json({ success: false, message: 'Organization not found or inactive' });
  }

  req.db = tenantPool;
  next();
}

module.exports = { requireTenant };
