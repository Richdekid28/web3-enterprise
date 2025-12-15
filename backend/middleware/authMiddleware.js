const jwt = require('jsonwebtoken');

function requireAuth(req, res, next) {
    const auth = req.headers.authorization;
    if (!auth) return res.status(401).json({ ok: false, error: 'missing authorization' });
    const parts = auth.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') return res.status(401).json({ ok: false });
    const token = parts[1];
    try {
        const payload = jwt.verify(token, process.env.JWT_SECRET || 'dev-secret');
        req.user = payload;
        next();
    } catch (err) {
        return res.status(401).json({ ok: false, error: 'invalid token' });
    }
}

module.exports = { requireAuth };
