import 'dotenv/config'

// Tests never touch the development database: they use a second one, named "<name>_test".
const url = new URL(process.env.DATABASE_URL || '')
if (!url.pathname.endsWith('_test')) url.pathname += '_test'
process.env.DATABASE_URL = url.toString()
