const { engine } = require('../core/web3Engine');
const { TxQueue } = require('../core/txQueue');

const txQueue = new TxQueue();

async function airdrop(req, res) {
	try {
		const { chain = 'ethereum', from, recipients, amount } = req.body || {};
		if (!from || !Array.isArray(recipients) || recipients.length === 0 || !amount) {
			return res.status(400).json({ ok: false, error: 'missing params' });
		}
		const web3 = engine(chain);
		for (const to of recipients) {
			const tx = {
				from,
				to,
				value: web3.utils.toWei(String(amount), 'ether')
			};
			// enqueue individual transfers; `TxQueue` will handle gas price
			await txQueue.enqueue(web3, tx);
		}
		res.json({ ok: true, enqueued: recipients.length });
	} catch (err) {
		console.error('airdrop error', err);
		res.status(500).json({ ok: false, error: String(err) });
	}
}

module.exports = { airdrop };
