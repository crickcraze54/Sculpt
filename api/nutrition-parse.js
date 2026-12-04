/* Retired compatibility route. The legacy client now uses the authenticated
   /api/nutrition-ai endpoint; this path must never call a paid provider. */
module.exports = function(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  return res.status(410).json({ error: 'This parser has been retired. Reload SCULPT to use the current Food AI flow.' });
};
