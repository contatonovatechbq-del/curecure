const wrap = require('../adapter.js');
exports.handler = wrap(require('../pix.js'));
