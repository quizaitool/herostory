# HeroStory

npm install && npm run dev

Mocks live in src/services.ts. Base price (PRICE in src/storySchema.ts) is a placeholder.

## Images
Terminal 1: GEMINI_API_KEY=... node server/image.mjs (paid tier)
Terminal 2: npm run dev
Before launch: add login, rate limits and server-side payment checks.

## Cloudflare (orders, admin, images)
1. Fill src/config.ts (WhatsApp, bank, holder, RIB).
2. npx wrangler d1 create herostory, then put the id in wrangler.jsonc.
3. npx wrangler d1 execute herostory --local --file=schema.sql (use --remote for production)
4. .dev.vars: GEMINI_API_KEY=... and ADMIN_TOKEN=a-long-random-password
5. Local: npm run build && npx wrangler dev, then npm run dev. Admin: /#admin
6. Production: npx wrangler secret put GEMINI_API_KEY (and ADMIN_TOKEN), npm run build && npx wrangler deploy
server/image.mjs is replaced by worker/index.mjs.
