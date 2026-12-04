const dns = require('dns');
dns.setDefaultResultOrder('ipv4first');

const config = require('./src/config/env');
const app = require('./src/app');

app.listen(config.port, () => {
    console.log(`Server running on port ${config.port}`);
});
