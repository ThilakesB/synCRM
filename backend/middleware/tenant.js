// Single shared database — this middleware does NOT swap connection
// pools. It only pulls organizationId out of the VERIFIED JWT (never
// from body/params/query) and puts it on req, so every controller
// after this has one trusted source to scope its queries with.
//
// Run this after verifyToken on every protected route. Then, in every
// controller query, add "AND organization_id = ?" using req.organizationId.
function requireTenant(req, res, next) {
  if (!req.user || !req.user.organizationId) {
    return res.status(403).json({ success: false, message: 'No organization context' });
  }
  req.organizationId = req.user.organizationId;
  next();
}

module.exports = { requireTenant };
