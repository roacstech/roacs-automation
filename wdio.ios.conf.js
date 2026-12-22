require('dotenv').config();
const { getIosCapabilities } = require('./config/ios.capabilities');
const { createWdioConfig } = require('./config/wdio.base.conf');

exports.config = createWdioConfig({
    capabilities: getIosCapabilities(),
});
