const { optimalGas } = require('./gasOptimizer');

class TxQueue {
	constructor() {
		this.queue = [];
		this.processing = false;
	}

	async enqueue(web3, txData) {
		this.queue.push({ web3, txData });
		if (!this.processing) await this._process();
	}

	async _process() {
		this.processing = true;
		while (this.queue.length) {
			const { web3, txData } = this.queue.shift();
			try {
				const gasPrice = await optimalGas(web3);
				const gasLimit = txData.gas || 21000;
				const sendOpts = Object.assign({}, txData, { gasPrice, gas: gasLimit });
				if (web3 && web3.eth && typeof web3.eth.sendTransaction === 'function') {
					await web3.eth.sendTransaction(sendOpts);
				} else {
					// In environments without a provider, just log the intent
					console.log('TX queued (no provider) =>', sendOpts);
				}
			} catch (err) {
				console.error('tx processing error', err);
			}
		}
		this.processing = false;
	}
}

module.exports = { TxQueue };
