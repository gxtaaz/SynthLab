export const page = `<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>SynthLab · Review generator</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#f5f7fb;color:#172340;font:16px/1.45 system-ui}
main,header{max-width:1120px;margin:auto;padding:22px 4%}
header{display:flex;align-items:center;gap:10px;font-size:21px;font-weight:750}
header span{background:#4338ca;color:white;padding:3px 10px;border-radius:10px}
header small{margin-left:auto;font-size:14px;color:#53617b;font-weight:500}
h1{font-size:clamp(28px,4vw,38px);letter-spacing:-1.5px;margin:0}p{margin:6px 0 22px;color:#52607b}
form,section,details{padding:22px;background:white;border:1px solid #dae1ee;border-radius:16px;margin-bottom:18px}
form,.tools{display:flex;gap:14px;align-items:end;flex-wrap:wrap}
label{flex:1;min-width:130px;font-size:14px;font-weight:600}
select,input,button{display:block;width:100%;padding:11px;border:1px solid #cad3e2;background:white;color:inherit;border-radius:8px;font:16px system-ui;margin-top:6px}
button,summary{cursor:pointer;font-weight:600}button{width:auto;padding-inline:17px}
form button{background:#4338ca;color:white;border-color:#4338ca}
button:hover{filter:brightness(.94)}button:disabled{opacity:.55}
h2{font-size:21px;margin:0}.stats{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:16px}
.stats h2{margin-right:auto}b{display:inline-block;font-size:14px;font-weight:600;padding:4px 10px;border-radius:8px}
.Positive{background:#dcf6ed;color:#076951}.Negative{background:#ffe6e7;color:#a32541}.Neutral{background:#edf0f7;color:#4b5873}
table{border-collapse:collapse;width:100%;text-align:left}td,th{padding:13px;border-bottom:1px solid #e4e8f0}
th{background:#f4f6fb;color:#495875;font-size:14px;position:sticky;top:0}
.scroll{overflow:auto;max-height:460px;margin-top:16px}#error{color:#a32541}#error:empty{display:none}
@media(max-width:600px){form,section,details{padding:14px}td,th{padding:9px}form button{width:100%}header small{display:none}main{padding-top:5px}}
</style>
<header><span>≋</span>SynthLab<small>P38 · Neural Networks &amp; Deep Learning</small></header>
<main><h1>Review dataset generator</h1>
<p>Create synthetic reviews for sentiment classification. Each batch uses a small neural model and sentence patterns.</p>
<form id="settings" novalidate>
<label>Topic<select id="topic"><option>Restaurant</option><option>Hotel</option><option>Shopping</option><option>App</option></select></label>
<label>Sentiment<select id="sentiment"><option>Mixed</option><option>Positive</option><option>Negative</option><option>Neutral</option></select></label>
<label>Reviews (1–100)<input id="count" type="number" value="30"></label>
<button id="submit">Generate reviews</button></form>
<p id="error" role="alert"></p>
<section><div class="stats"><h2 id="total" aria-live="polite">Dataset</h2>
<b class="Positive" id="Positive"></b><b class="Negative" id="Negative"></b><b class="Neutral" id="Neutral"></b></div>
<div class="tools">
<label>Search reviews<input type="search" id="search" placeholder="Try service"></label>
<label>Show sentiment<select id="filter"><option>All</option><option>Positive</option><option>Negative</option><option>Neutral</option></select></label>
<label>Minimum words<input id="minimum" type="number" min="0" value="0"></label>
<button id="csv">Save CSV</button><button id="json">Save JSON</button></div>
<div class="scroll"><table><thead><tr><th>Review</th><th>Sentiment</th><th>Words</th></tr></thead><tbody id="list"></tbody></table></div></section>
<details><summary>How the model selects words</summary>
<p>Training starts at 0.5 for every word. After <span id="rounds"></span> rounds we keep scores of 0.8 or higher. Each score measures a word’s fit to its training label. It does not measure accuracy on real reviews.</p>
<div class="scroll"><table><thead><tr><th>Word</th><th>Positive</th><th>Negative</th><th>Neutral</th></tr></thead><tbody id="matrix"></tbody></table></div></details>
</main>
<script>
function get(id) {
  return document.getElementById(id)
}
let rows = []
let visible = []

// Send the three form values to the server.
async function run(event) {
  event.preventDefault()
  get("submit").disabled = true
  get("error").textContent = ""
  const input = {topic:get("topic").value, count:Number(get("count").value), sentiment:get("sentiment").value}
  try {
    const response = await fetch("/api/generate", {method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify(input)})
    const data = await response.json()
    if (!response.ok) throw Error(data.error)
    rows = data.rows
    get("rounds").textContent = data.epochs
    get("search").value = ""
    get("filter").value = "All"
    get("minimum").value = 0
    show()
    get("matrix").innerHTML = ""
    for (let i = 0; i < data.words.length; i++) {
      const line = get("matrix").insertRow()
      line.insertCell().textContent = data.words[i]
      for (const label of ["Positive","Negative","Neutral"]) {
        line.insertCell().textContent = data.scores[label][i].toFixed(3)
      }
    }
  } catch (error) {
    get("error").textContent = error.message + " Previous results are unchanged."
  }
  get("submit").disabled = false
}

// Only filter what we already have. No second model call is needed.
function show() {
  if (rows.length === 0) return
  const label = get("filter").value
  const query = get("search").value.toLowerCase().trim()
  visible = []
  const totals = {Positive:0, Negative:0, Neutral:0}
  get("list").innerHTML = ""
  for (const row of rows) {
    if (label !== "All" && row.label !== label) continue
    if (!row.text.toLowerCase().includes(query)) continue
    if (row.words < Number(get("minimum").value)) continue
    visible.push(row)
    totals[row.label]++
    const line = get("list").insertRow()
    line.insertCell().textContent = row.text
    const badge = document.createElement("b")
    badge.className = row.label
    badge.textContent = row.label
    line.insertCell().append(badge)
    line.insertCell().textContent = row.words
  }
  for (const name of Object.keys(totals)) get(name).textContent = name + " " + totals[name]
  get("total").textContent = rows[0].topic + " · " + visible.length + " of " + rows.length
  get("csv").disabled = get("json").disabled = visible.length === 0
}

function save(format) {
  let content = JSON.stringify(visible, null, 2)
  if (format === "csv") {
    content = "topic,text,label,words\\n"
    for (const row of visible) {
      content += [row.topic, '"' + row.text.replaceAll('"','""') + '"', row.label, row.words].join(",") + "\\n"
    }
  }
  const link = document.createElement("a")
  link.href = URL.createObjectURL(new Blob([content], {type:"text/plain;charset=utf-8"}))
  link.download = "synthetic_reviews." + format
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}

get("settings").onsubmit = run
get("search").oninput = show
get("filter").onchange = show
get("minimum").oninput = show
get("csv").onclick = () => save("csv")
get("json").onclick = () => save("json")
get("settings").requestSubmit()
</script></html>`
