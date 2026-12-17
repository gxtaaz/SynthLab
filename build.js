// Combine the three modules into one Worker for hosting.
import {readFileSync, writeFileSync, mkdirSync} from "node:fs"
let code = ""
for (const name of ["model.js","page.js","server.js"]) {
  code += readFileSync(name,"utf8").replace(/^import .*$/gm,"").replace(/export (function|const) /g,"$1 ") + "\n"
}
mkdirSync("dist/server",{recursive:true})
writeFileSync("dist/server/index.js",code)
