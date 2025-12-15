
const { engine } = require('../core/web3Engine');
const models = require('../db/models');
const { deployEscrow, releaseEscrow } = require('../core/escrowService');
const path = require('path');

// This endpoint optionally deploys an on-chain escrow contract if
// DEPLOY_ESCROW=true and the necessary RPC & PRIVATE_KEY env vars are set.
async function create(req, res) {
	try {
		const { chain = 'ethereum', seller, buyer, amount } = req.body || {};
		if (!seller || !buyer || !amount) return res.status(400).json({ ok: false, error: 'missing params' });

		const record = { chain, seller, buyer, amount, status: 'funded' };

		if (process.env.DEPLOY_ESCROW === 'true') {
			const rpcVar = (chain === 'bsc') ? process.env.BSC_RPC : process.env.ETH_RPC || process.env.RPC_URL;
			const key = process.env.DEPLOYER_KEY;
			if (!rpcVar || !key) return res.status(500).json({ ok: false, error: 'deployment not configured' });

			const contractPath = path.resolve(__dirname, '..', '..', 'contracts', 'Escrow.sol');
			// value passed as wei
			const valueWei = BigInt(Number(amount) * 1e18).toString();
			const addr = await deployEscrow({ rpcUrl: rpcVar, privateKey: key, seller, valueWei, contractFilePath: contractPath });
			record.contractAddress = addr;
		}

		const id = models.createEscrow(record);
		res.json({ ok: true, id, contractAddress: record.contractAddress || null });
	} catch (err) {
		console.error('escrow.create error', err);
		res.status(500).json({ ok: false, error: String(err) });
	}
}

async function release(req, res) {
	try {
		const { id, caller } = req.body || {};
		if (!id || !caller) return res.status(400).json({ ok: false, error: 'missing params' });
		const rec = models.getEscrow(id);
		if (!rec) return res.status(404).json({ ok: false, error: 'not found' });
		if (rec.buyer.toLowerCase() !== caller.toLowerCase()) return res.status(403).json({ ok: false, error: 'only buyer can release' });

		// If we have an on-chain contract address, call the contract release
		if (rec.contractAddress) {
			const rpcVar = (rec.chain === 'bsc') ? process.env.BSC_RPC : process.env.ETH_RPC || process.env.RPC_URL;
			const key = process.env.DEPLOYER_KEY; // signer who deployed / controls buyer
			if (!rpcVar || !key) return res.status(500).json({ ok: false, error: 'on-chain release not configured' });
			const txHash = await releaseEscrow({ rpcUrl: rpcVar, privateKey: key, contractAddress: rec.contractAddress });
			models.updateEscrow(id, { status: 'released', releasedAt: Date.now(), txHash });
			return res.json({ ok: true, txHash });
		}

		models.updateEscrow(id, { status: 'released', releasedAt: Date.now() });
		res.json({ ok: true });
	} catch (err) {
		console.error('escrow.release error', err);
		res.status(500).json({ ok: false, error: String(err) });
	}
}

function status(req, res) {
	try {
		const id = req.params.id;
		const rec = models.getEscrow(id);
		if (!rec) return res.status(404).json({ ok: false, error: 'not found' });
		res.json({ ok: true, escrow: rec });
	} catch (err) {
		console.error('escrow.status error', err);
		res.status(500).json({ ok: false, error: String(err) });
	}
}

module.exports = { create, release, status };
