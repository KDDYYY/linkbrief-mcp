// A proxy on 127.0.0.1 that the headless browser sends all its traffic through, so its connections get the same
// check as linkbrief's own requests: each host name is resolved here, every address it resolves to is checked
// (lookup is page.mjs's guardedLookup), and the connection goes to the address that was checked. A name that
// resolves to a public address when the page's request is checked and to a private one when Chrome connects
// (DNS rebinding) is refused. HTTPS goes through CONNECT and stays end-to-end encrypted; this proxy sees only
// the host name and port.
import http from "node:http";
import net from "node:net";

const resolve = (lookup, host) => new Promise((ok, fail) => lookup(host, { family: 0 }, (err, address) => (err ? fail(err) : ok(address))));
const hostPort = (s, fallback) => {
  const m = /^\[([^\]]+)\](?::(\d+))?$/.exec(s) || /^([^:]+)(?::(\d+))?$/.exec(s);
  return m ? { host: m[1], port: Number(m[2]) || fallback } : null;
};

// allowHost(host): whether this host may be reached at all (browser.mjs: only hosts a page request was approved for).
export function startGuardProxy(lookup, allowHost = () => true) {
  const server = http.createServer(async (req, res) => {
    // Plain http:// requests come with the full URL.
    let u;
    try { u = new URL(req.url); } catch { return res.writeHead(400).end(); }
    try {
      const host = u.hostname.replace(/^\[|\]$/g, "");
      if (!allowHost(host)) throw new Error("not requested by a page");
      const address = await resolve(lookup, host);
      const headers = Object.fromEntries(Object.entries(req.headers).filter(([k]) => !/^proxy-/i.test(k)));
      const up = http.request({ host: address, port: Number(u.port) || 80, path: u.pathname + u.search, method: req.method, headers }, (r) => {
        res.writeHead(r.statusCode, r.headers);
        r.pipe(res);
      });
      up.on("error", () => { if (!res.headersSent) res.writeHead(502); res.end(); });
      req.pipe(up);
    } catch {
      res.writeHead(403, { "content-type": "text/plain" }).end("Refused by linkbrief: private address, or not requested by the page");
    }
  });
  server.on("connect", async (req, client, head) => {
    client.on("error", () => {});
    const target = hostPort(req.url, 443);
    try {
      if (!target || !allowHost(target.host)) throw new Error("bad or unrequested target");
      const address = await resolve(lookup, target.host);
      const up = net.connect(target.port, address, () => {
        client.write("HTTP/1.1 200 Connection Established\r\n\r\n");
        if (head.length) up.write(head);
        up.pipe(client);
        client.pipe(up);
      });
      up.on("error", () => client.destroy());
      client.on("close", () => up.destroy());
    } catch {
      client.end("HTTP/1.1 403 Forbidden\r\n\r\n");
    }
  });
  server.unref(); // never what keeps the process running
  return new Promise((ok) => server.listen(0, "127.0.0.1", () => ok({ port: server.address().port, close: () => server.close() })));
}
