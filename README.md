# SynthLab | P38 Synthetic Dataset Generation Platform

[Open the private deployment](https://synthlab-p38.singingsquirrel256.chatgpt.site) while signed in as its owner.
For an independent examiner visit, arrange access first. Local edits affect only your local copy.

## Start on Windows
1. Extract the whole ZIP. Install Node.js 22 or 24 if needed.
2. Open the P38 folder in VS Code. Open Terminal and run `node --watch local.js`.
3. Open http://localhost:3000 and leave the terminal open. Save edits, then refresh the page.
4. Press Ctrl+C to stop. Alternatively double-click start_windows.bat and restart it manually after edits.
5. Run `node test.js` for the automated checks. No npm install or API key is required.

Read VIVA.txt for the demo, file walkthrough, maths and independent practice.
Start with model.js, server.js and page.js. sample.json contains a nine-row example.

## GitHub before the viva
Sign into GitHub and create an empty repository named P38-SynthLab.
Use Add file → Upload files and drag in the extracted source files, including package.json.
Commit the files and verify model.js opens as readable source. Give your teammate and examiner appropriate access.
Keep your repository URL and your separate deployed app URL ready. The GitHub repository is independent of this deployment.
For another Node host, use the repository root, Node 22 and the start command node local.js.
The server reads PORT. GitHub Pages alone cannot run the server.

## Scope and results
The task is generating fictional labelled training examples for sentiment classification.
This version replaces the Python/Gemini project with plain JavaScript and a small single-layer word selector.
It supports four preset topics, mixed or one sentiment, search, minimum length and filtered exports.
The model is trained on three hand-labelled word vectors. Sentence patterns limit diversity.
There is no external model, personal data collection, database or claim of general language understanding.
Tests check the score direction, 100 distinct sentences in each of 16 topic/mode combinations,
three invalid counts and a valid nine-row API request. The browser demo verified class balance,
error handling, filtering and both download actions. These checks measure software behaviour only.
