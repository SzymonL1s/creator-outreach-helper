# Creator & Brand Outreach Helper

A small static demo built with **TensorPass AI Connect**. It is made for social media and creator managers.

You fill in a short brief: the brand, the product or campaign, the platform (Instagram, TikTok or LinkedIn), the tone, and optionally the audience, the output language and extra details. The page then writes a ready-made prompt for one of four tasks:

- **Post captions + hashtags**: 3 caption options, each with a hook, a call to action and platform-specific hashtag guidance.
- **Brand outreach / collab pitch**: a short collaboration pitch email from a creator to the brand, with placeholders instead of invented numbers.
- **Content calendar, one week**: 7 days of post ideas in a table.
- **Replies to comments & DMs**: on-brand replies for typical situations, including negative comments.

**Put in the AI chat** puts the prompt into the AI Connect chat's question box, and you press Send. **Copy prompt** copies it so you can paste it yourself. You can edit the prompt before using it.

## How it uses AI Connect

- One script tag loads the AI Connect Web Components from npm through jsDelivr, the same way as the repository's plain-HTML example:
  `<script src="https://cdn.jsdelivr.net/npm/@tensorpass/aiconnect-elements@0.1/dist/aiconnect-elements.js" defer></script>`
- The page uses `<aiconnect-chat variant="inline">` with a `system` instruction that makes the assistant act as a social media and creator partnerships manager, a custom `heading`, `intro`, `placeholder` and `suggestions`. The chat is styled with the `--aic-*` tokens.
- **No API key, no MCP server, no backend.** Answers come from the visitor's own AI account (ChatGPT, Claude, Gemini, OpenRouter and others) through the AI Wallet browser extension or the TensorPass app. Without the extension, the visitor can sign in to OpenRouter from the chat.
- AI Connect 0.1.24 has no public method to send or prefill a question from the page. "Put in the AI chat" therefore fills the chat's question box inside the element's open shadow root, the same way typing does, and never sends anything by itself. If that ever stops working, the button copies the prompt instead and tells you to paste it.

## Run it locally

No build step and no install are needed. Serve the folder with any static server, for example:

```bash
cd demo
python3 -m http.server 8123
```

Then open http://localhost:8123. To get answers, install [AI Wallet](https://tensorpass.app/wallet) and connect an AI account, or sign in to OpenRouter in the chat.

## Deploy on GitHub Pages

`index.html` is at the root of this folder, so GitHub Pages can serve it as is: push the folder to a repository and set Pages to deploy from the branch root.

## Files

| File | What it does |
| --- | --- |
| `index.html` | The page: brief form, presets, prompt box and the AI Connect chat |
| `styles.css` | Styles, mobile-friendly |
| `app.js` | Builds the prompts, handles presets, copy and filling the chat |
| `LICENSE` | MIT license |

## Author

Szymon Lis. This demo is not affiliated with TensorPass. AI Connect is by TensorPass and licensed under Apache-2.0.

## License

MIT. See [LICENSE](LICENSE).
