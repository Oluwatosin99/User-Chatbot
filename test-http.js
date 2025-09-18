const dns = require('dns');

return new Promise((resolve, reject) => {
  dns.lookup('google.com', { all: true }, (err, addresses) => {
    if (err) {
      return reject(err);
    }
    resolve([{ json: { addresses } }]);
  });
});
