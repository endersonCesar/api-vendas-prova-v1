const config = {
    host: process.env.REDIS_HOST || 'localhost',
    port: 6379,
    connectTimeout: 10000,
    db: process.env.REDIS_DB || 1,
};

export default config;