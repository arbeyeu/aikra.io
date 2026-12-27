import { makeServer } from '../server.js';
import { config } from '../security.js';

// Keep review submissions separate from existing consultation records.
const server = makeServer(':memory:', config({}));
const port = Number(process.env.REVIEW_PORT || 4173);
server.listen(port, '127.0.0.1', () => {
  console.log('AIKRA local review at http://127.0.0.1:' + server.address().port);
  console.log('Requests exist in memory only and disappear on shutdown.');
});
