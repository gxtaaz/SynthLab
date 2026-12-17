// Local adapter for Node 20+. The hosted Worker already provides this HTTP layer.
import {createServer} from "node:http"
import app from "./server.js"
const port = Number(process.env.PORT || (process.argv.includes("--port") ? process.argv[process.argv.indexOf("--port")+1] : 3000)) || 3000
createServer(async (req, res) => {
  let body = ""
  for await (const chunk of req) body += chunk
  const request = new Request("http://localhost" + req.url, {method:req.method, body:body || undefined})
  const reply = await app.fetch(request)
  res.writeHead(reply.status, Object.fromEntries(reply.headers))
  res.end(await reply.text())
}).listen(port, "0.0.0.0", () => console.log("Open http://localhost:" + port))
