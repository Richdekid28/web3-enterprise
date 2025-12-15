const Web3 = require('web3');
const web3 = new Web3();
const jwt = require('jsonwebtoken');

function verifySignature(address, message, signature) {
	const signer = web3.eth.accounts.recover(message, signature);
	return signer.toLowerCase() === address.toLowerCase();
}

async function verify(req, res) {
	try {
		const { address, message, signature } = req.body || {};
		if (!address || !message || !signature) {
			return res.status(400).json({ ok: false, error: 'missing params' });
		}
		const ok = verifySignature(address, message, signature);
		if (!ok) return res.status(401).json({ ok: false });
		// Issue a short-lived JWT for session management
		const token = jwt.sign({ address }, process.env.JWT_SECRET || 'dev-secret', { expiresIn: '1h' });
		res.json({ ok: true, address, token });
	} catch (err) {
		console.error('auth.verify error', err);
		res.status(500).json({ ok: false, error: String(err) });
	}
}

module.exports = { verifySignature, verify };
