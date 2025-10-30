const app = require('./app.js');


const port = 3033;

process.env.TZ = 'America/Campo_Grande';
process.env.ORA_SDTZ = 'UTC';

app.listen(port, () => console.log('Aplicacao rodando na porta:', port));
