const { engine } = require('../core/web3Engine');
const { TxQueue } = require('../core/txQueue');

const txQueue = new TxQueue();

async function send(req, res) {
	try {
		const { chain = 'ethereum', from, to, value } = req.body || {};
		const web3 = engine(chain);
		const tx = {
			from,
			to,
			value: web3.utils ? web3.utils.toWei(String(value || '0'), 'ether') : String(value || '0')
		};
		await txQueue.enqueue(web3, tx);
		res.json({ ok: true });
	} catch (err) {
		console.error('send api error', err);
		res.status(500).json({ ok: false, error: String(err) });
	}
}

module.exports = send;
