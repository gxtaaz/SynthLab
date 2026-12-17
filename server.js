import {generate} from "./model.js"
import {page} from "./page.js"

export default {
  async fetch(request) {
    const path = new URL(request.url).pathname
    if (path === "/") return new Response(page, {headers: {"Content-Type": "text/html; charset=utf-8"}})
    if (path !== "/api/generate") return new Response("Page missing", {status: 404})
    if (request.method !== "POST") return new Response("Use POST", {status: 405})
    try {
      const input = await request.json()
      const result = generate(input.topic, input.count, input.sentiment)
      return Response.json(result)
    } catch (error) {
      return Response.json({error: error.message}, {status: 400})
    }
  }
}
