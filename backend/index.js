const express = require('express');
const bodyParser = require('body-parser');
const send = require('./api/send');
const auth = require('./api/auth');
const airdrop = require('./api/airdrop');
const escrow = require('./api/escrow');

const app = express();
app.use(bodyParser.json());

// Public API endpoints
app.post('/api/send', send);
app.post('/api/auth/verify', auth.verify);
app.post('/api/airdrop', airdrop.airdrop);

// Root / health
app.get('/', (req, res) => {
	res.send('Web3 Enterprise API is running 🚀');
});

// Escrow management (prototype in-memory implementation)
app.post('/api/escrow/create', escrow.create);
app.post('/api/escrow/release', escrow.release);
app.get('/api/escrow/:id', escrow.status);

const PORT = process.env.PORT || 3000

app.listen(PORT, () => {
	console.log(`✅ API listening on port ${PORT}`)
})
