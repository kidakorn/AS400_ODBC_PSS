import { getConnection } from './db';

async function main() {
  console.log('Connecting to AS/400...');
  const conn = await getConnection();
  console.log('Connected!');

  const result = await conn.query('SELECT * FROM QIWS.QCUSTCDT');
  console.log('Result:', result);

  await conn.close();
  console.log('Connection closed.');
}

main().catch(console.error);