import assert from "node:assert/strict"
import {generate, train} from "./model.js"
import app from "./server.js"
assert(train("Positive")[0] > 0.8)
assert(train("Negative")[0] < 0.2)
for (const topic of ["Restaurant","Hotel","App","Shopping"]) {
  for (const label of ["Mixed","Positive","Negative","Neutral"]) {
    const {rows} = generate(topic, 100, label)
    assert.equal(new Set(rows.map(row => row.text)).size, 100)
    if (label !== "Mixed") assert(rows.every(row => row.label === label))
  }
}
for (const count of [0,1.5,101,9]) {
  const body = JSON.stringify({topic:"Hotel",count,sentiment:"Mixed"})
  const reply = await app.fetch(new Request("http://localhost/api/generate",{method:"POST",body}))
  assert.equal(reply.status, count === 9 ? 200 : 400)
  if (count === 9) assert.equal((await reply.json()).rows.filter(r => r.label === "Negative").length,3)
}
console.log("Model, unique rows and API checks passed.")
