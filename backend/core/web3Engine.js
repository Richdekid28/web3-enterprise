const Web3 = require('web3');
const chains = require('../chains');

function engine(chain) {
	const rpc = chains[chain] || chains.ethereum;
	return new Web3(rpc);
}

module.exports = { engine };
