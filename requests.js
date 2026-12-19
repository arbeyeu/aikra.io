import { database, listRequests } from './db.js';
const db = database(process.env.AIKRA_DB);
try {
  if (process.argv[2] === 'delete' && process.argv[3]) {
    console.log(db.prepare('DELETE FROM requests WHERE id=?').run(process.argv[3]).changes, 'removed');
  } else {
    console.table(listRequests(db, process.env.AIKRA_DATA_KEY, -1));
  }
} finally { db.close(); }
