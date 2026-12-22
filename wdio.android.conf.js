require('dotenv').config();
const { getAndroidCapabilities } = require('./config/android.capabilities');
const { createWdioConfig } = require('./config/wdio.base.conf');

exports.config = createWdioConfig({
    capabilities: getAndroidCapabilities(),
});
