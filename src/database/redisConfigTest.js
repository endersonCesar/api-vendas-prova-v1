const Redis = require('ioredis');
const Queue = require('bull');
exports.redisConfig = () => {
	const client = new Redis({
		host: process.env.REDIS_HOST || 'localhost',
		port: 6379,
		connectTimeout: 10000,
		db: process.env.REDIS_DB || 1,
	});
	client.on('ready', () => {
		console.log('redis status ready', {
			host: process.env.REDIS_HOST || 'localhost',
			port: 6379,
			connectTimeout: 10000,
			db: process.env.REDIS_DB || 1,
		});
	});

	client.on('connect', () => {
		console.log('redis status connect', {
			host: process.env.REDIS_HOST || 'localhost',
			port: 6379,
			connectTimeout: 10000,
			db: process.env.REDIS_DB || 1,
		});
	});

	client.on('close', () => {
		console.log('redis status close', {
			host: process.env.REDIS_HOST || 'localhost',
			port: 6379,
			connectTimeout: 10000,
			db: process.env.REDIS_DB || 1,
		});
	});

	client.on('end', (error) => {
		console.log('redis status end', error, {
			host: process.env.REDIS_HOST || 'localhost',
			port: 6379,
			connectTimeout: 10000,
			db: process.env.REDIS_DB || 1,
		});
	});

	client.on('reconnecting', (error) => {
		console.log('redis status reconnecting', error, {
			host: process.env.REDIS_HOST || 'localhost',
			port: 6379,
			connectTimeout: 10000,
			db: process.env.REDIS_DB || 1,
		});
	});

	client.on('error', (error) => {
		console.log('redis status error', error.message, {
			host: process.env.REDIS_HOST || 'localhost',
			port: 6379,
			connectTimeout: 10000,
			db: process.env.REDIS_DB || 1,
		});
	});
	return client;
};
