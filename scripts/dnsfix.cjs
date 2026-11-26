const dns = require('dns');
const orig = dns.lookup;
function patched(hostname, options, callback) {
  if (typeof options === 'function') { callback = options; options = {}; }
  if (typeof options === 'number') options = { family: options };
  options = options || {};
  orig.call(dns, hostname, options, (err, address, family) => {
    if (!err) return callback(err, address, family);
    if (err.code !== 'ENOTFOUND' && err.code !== 'EAI_AGAIN') return callback(err);
    dns.resolve4(hostname, (e2, addrs) => {
      if (e2 || !addrs || !addrs.length) return callback(err);
      if (options.all) return callback(null, addrs.map(a => ({ address: a, family: 4 })));
      callback(null, addrs[0], 4);
    });
  });
}
dns.lookup = patched;
try { dns.promises.lookup; } catch {}
