const { optimalGas } = require('../backend/core/gasOptimizer');

test('optimalGas returns number when web3 returns numeric string', async () => {
	const web3 = { eth: { getGasPrice: async () => '20000000000' } };
	const g = await optimalGas(web3);
	expect(typeof g).toBe('number');
	expect(g).toBe(Math.floor(20000000000 * 1.1));
});

test('optimalGas falls back when getGasPrice returns non number', async () => {
	const web3 = { eth: { getGasPrice: async () => 'not-a-number' } };
	const g = await optimalGas(web3);
	expect(g).toBe(20 * 1e9);
});
