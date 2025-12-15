// Very small in-memory store for prototyping.
// Replace with persistent DB (Postgres, Mongo, etc.) in production.
const escrows = new Map();
let escrowCounter = 1;

function createEscrow(record) {
	const id = String(escrowCounter++);
	const rec = Object.assign({ id, createdAt: Date.now() }, record);
	escrows.set(id, rec);
	return id;
}

function getEscrow(id) {
	return escrows.get(String(id)) || null;
}

function updateEscrow(id, patch) {
	const cur = getEscrow(id);
	if (!cur) return null;
	const merged = Object.assign({}, cur, patch);
	escrows.set(String(id), merged);
	return merged;
}

module.exports = { createEscrow, getEscrow, updateEscrow };
