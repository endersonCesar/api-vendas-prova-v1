
const { Pool, types } = require('pg');
const dotenv = require('dotenv');
const e = require('express');

dotenv.config();
types.setTypeParser(1114, (str) => str);
const pool = new Pool({
	max: 100,
	host: process.env.DB_HOST,
	user: process.env.DB_USER,
	connectionTimeoutMillis: 1000 * 60 * 60,
	database: process.env.DB_NAME,
	password: process.env.DB_PASSWORD,
	port: process.env.DB_PORT,
});

pool.on('connect', (client) => {
	client.on('error', (error) => {
		console.log('[FERIADOS] Ocorreu um erro no client da pool', error);
		client.release(true);
	});
});

pool.on('remove', () => {
	//console.log('Client desconectado da pool!', contadoor);
});

exports.database = {
	query: async (text, params) => await pool.query(text, params),
	connect: async () => await pool.connect(),
};
