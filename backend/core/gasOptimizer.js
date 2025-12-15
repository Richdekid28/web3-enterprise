const Web3 = require('web3');

async function optimalGas(web3) {
	// `web3.eth.getGasPrice()` typically returns a string (wei). Convert safely.
	const price = await web3.eth.getGasPrice();
	const priceNum = Number(price);
	if (Number.isNaN(priceNum)) {
		// Fallback: return a sensible default (20 gwei)
		return 20 * 1e9;
	}
	// Add a small buffer for miners (10%) and return rounded integer wei value
	return Math.floor(priceNum * 1.1);
}

module.exports = { optimalGas };
