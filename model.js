// Each row is a training example. A 1 means the adjective fits the label.
const words = ["great", "excellent", "impressive", "wonderful",
               "poor", "awful", "disappointing", "terrible",
               "average", "ordinary", "standard", "typical"]
const examples = {
  Positive: [1,1,1,1, 0,0,0,0, 0,0,0,0],
  Negative: [0,0,0,0, 1,1,1,1, 0,0,0,0],
  Neutral:  [0,0,0,0, 0,0,0,0, 1,1,1,1]
}
const topics = {
  Restaurant: ["food", "service", "menu", "atmosphere", "dessert", "coffee"],
  Hotel: ["room", "service", "breakfast", "location", "lobby", "bed"],
  Shopping: ["delivery", "packaging", "product", "price", "website", "support"],
  App: ["design", "layout", "speed", "interface", "help section", "search feature"]
}
const starts = ["Overall,", "In my opinion,", "From my experience,", "For me,", "This time,"]
const epochs = 40
const rate = 0.5

// One active input selects a row of weights. Each word has one output.
function sigmoid(x) {
  return 1 / (1 + Math.exp(-x))
}

export function train(label) {
  const target = examples[label]
  const weights = Array(words.length).fill(0)
  for (let round = 0; round < epochs; round++) {
    for (let i = 0; i < words.length; i++) {
      const prediction = sigmoid(weights[i])
      weights[i] += rate * (target[i] - prediction)
    }
  }
  return weights.map(sigmoid)
}

// Train once when this module loads.
const scores = {}
for (const label of Object.keys(examples)) {
  scores[label] = train(label)
}

export function generate(topic, count, sentiment) {
  const labels = Object.keys(examples)
  if (!Object.keys(topics).includes(topic)) throw Error("Choose a listed topic.")
  if (!Number.isInteger(count) || count < 1 || count > 100) throw Error("Enter a whole number from 1 to 100.")
  if (sentiment !== "Mixed" && !labels.includes(sentiment)) throw Error("Choose a listed sentiment.")

  // Build a pool for each class. Removing each chosen sentence prevents repeats.
  const pools = {}
  for (const label of labels) {
    pools[label] = []
    for (let i = 0; i < words.length; i++) {
      if (scores[label][i] < 0.8) continue
      for (const start of starts) {
        for (const aspect of topics[topic]) {
          pools[label].push(start + " the " + aspect + " was " + words[i] + ".")
        }
      }
    }
  }

  const rows = []
  for (let i = 0; i < count; i++) {
    let label = sentiment
    if (sentiment === "Mixed") label = labels[i % labels.length]
    const pool = pools[label]
    if (pool.length === 0) throw Error("Too few matches. Check the threshold or training rounds.")
    const index = Math.floor(Math.random() * pool.length)
    const text = pool.splice(index, 1)[0]
    rows.push({topic, text, label, words: text.split(" ").length})
  }
  return {rows, words, scores, epochs, rate}
}
