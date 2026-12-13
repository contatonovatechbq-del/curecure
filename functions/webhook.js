const wrap = require('../adapter.js');
exports.handler = wrap(require('../webhook.js'));
