const { TxQueue } = require('../backend/core/txQueue');

test('TxQueue enqueues and calls sendTransaction', async () => {
	const sent = [];
	const web3 = {
		eth: {
			getGasPrice: async () => '1000000000',
			sendTransaction: async (opts) => { sent.push(opts); }
		},
		utils: { toWei: (v, u) => v }
	};
	const q = new TxQueue();
	await q.enqueue(web3, { from: 'A', to: 'B', value: '1', gas: 21000 });
	// wait briefly for async processing
	await new Promise(r => setTimeout(r, 50));
	expect(sent.length).toBeGreaterThanOrEqual(1);
	expect(sent[0].from).toBe('A');
});
