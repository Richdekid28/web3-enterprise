const fs = require('fs');
const path = require('path');
const solc = require('solc');
const { ethers } = require('ethers');

function compileContract(contractPath) {
	const source = fs.readFileSync(contractPath, 'utf8');
	const input = {
		language: 'Solidity',
		sources: {
			'Escrow.sol': { content: source }
		},
		settings: { outputSelection: { '*': { '*': ['abi', 'evm.bytecode.object'] } } }
	};
	const output = JSON.parse(solc.compile(JSON.stringify(input)));
	if (output.errors) {
		const errs = output.errors.filter(e => e.severity === 'error');
		if (errs.length) throw new Error(errs.map(e => e.formattedMessage).join('\n'));
	}
	const contract = output.contracts['Escrow.sol']['Escrow'];
	return { abi: contract.abi, bytecode: contract.evm.bytecode.object };
}

async function deployEscrow({ rpcUrl, privateKey, seller, valueWei, contractFilePath }) {
	if (!rpcUrl || !privateKey) throw new Error('missing rpcUrl or privateKey');
	const { abi, bytecode } = compileContract(contractFilePath);
	const provider = new ethers.JsonRpcProvider(rpcUrl);
	const wallet = new ethers.Wallet(privateKey, provider);
	const factory = new ethers.ContractFactory(abi, bytecode, wallet);
	const tx = await factory.deploy(seller, { value: BigInt(valueWei) });
	await tx.wait();
	return tx.target; // contract address (ethers v6 uses .target)
}

async function releaseEscrow({ rpcUrl, privateKey, contractAddress }) {
	if (!rpcUrl || !privateKey || !contractAddress) throw new Error('missing params');
	// compile to get ABI
	const contractPath = path.resolve(__dirname, '..', '..', 'contracts', 'Escrow.sol');
	const { abi } = compileContract(contractPath);
	const provider = new ethers.JsonRpcProvider(rpcUrl);
	const wallet = new ethers.Wallet(privateKey, provider);
	const contract = new ethers.Contract(contractAddress, abi, wallet);
	const tx = await contract.release();
	await tx.wait();
	return tx.hash;
}

module.exports = { deployEscrow, releaseEscrow };
