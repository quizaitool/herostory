# HeroStory: prompt for Antigravity

You are working on HeroStory, an AI personalized illustrated children's book app where the child is the hero. Market: Morocco, prices in DH, mobile-first.

## Starting point
The React + TypeScript + Tailwind (Vite) code in this folder. Never built or tested.
- Exists: 4-step wizard, mock story and payment, Node image server (server/image.mjs, Gemini), reader with preview gate and print, dedication, text editing, name fix, browser voice, cover sharing, small sample, WhatsApp support button (number empty).
- Missing: real LLM, Cloudflare, login, real payment, printed orders, stored audio, admin.
Read everything first, give me a plan and wait for approval.

## Core
- Languages: French (default or auto-detected), Arabic (RTL), English. Correct gender grammar.
- Child: first name, age 2-12, gender (boy, girl, other), book language. All required.
- Photo: 3-card guide (front portrait yes, side profile no, group photo no), "recent, well lit, no filters or sunglasses", upload, preview, replace, remove.
- Mandatory consent stating who processes the photo, how long it is kept, and no AI training.
- Themes grid: animals, professions, superheroes, princesses, sports with Moroccan street football, cartoons, dinosaurs, space, bedtime. Custom theme +50 DH with text field.
- Role: astronaut, doctor, police officer, firefighter, pilot, vet, chef, farmer, other.
- Optional value: sharing, politeness, confidence, bravery, reading, brushing teeth, less screen time, sleeping on time, vegetables, custom.
- Notes: optional, max 240 characters with counter.
- Live summary: photo, name, age, gender, language, theme, role, value, add-ons, price (149 DH placeholder).
- Block submission and highlight missing name, age, gender, photo, theme or consent.

## Story and illustrations
- Server-side LLM, 8 pages of JSON (title, language, character_bible, pages with page_number, text, scene_prompt, layout_hint), schema-validated, with retry.
- One cartoon character sheet from the photo (same face shape, eyes, hair, skin tone), reused on every page. Then discard the photo.
- Clothes and scenes follow theme and role. No text inside images.
- Regenerate a single page, with a limit per book. Progress, timeouts, refusals, retry.

## Reader and checkout
- Cover, page flip and swipe, correct RTL/LTR typography, print-ready PDF.
- Free preview: cover and 2 pages. Generate the rest only after payment.
- Online payment behind a service interface, confirmed by webhook. Ask me which provider.

## Extra features (after the core works, in this order)
1. WhatsApp support (ask me for the number) and parent-initiated cover sharing. No public links to child images.
2. Printed book with delivery: name, Moroccan phone, city, address, separate price (ask me), cash on delivery, optional deposit. I confirm by phone before printing. Statuses: new, confirmed, printed, shipped, delivered, cancelled.
3. Parents' dedication on the first page, max 200 characters.
4. Text editing before final export. Changing the name updates the whole book. Save edits.
5. Audio story in Arabic, French, English: compare TTS providers and costs, cache per book, regenerate on text change. Darija later, after I approve samples.
6. Home page sample book with a fictional illustrated character, never a real child.
7. Admin dashboard for me only (Cloudflare Access): orders, payments, image and audio cost per book. Never show uploaded photos.

## Child safety and privacy (never change)
- Only a parent or guardian uploads.
- Cartoon only, never photorealistic, always fully clothed.
- Outfits and scenes come from fixed server-side lists. No free text (custom theme, notes, dedication, edited text) reaches the image model.
- Moderate parent text. Keep safety filters on. Never log or store the photo.
- Parents can delete their book and data. Add a privacy policy and list what to check for Moroccan law 09-08 (CNDP).

## Hosting: Cloudflare Workers with static assets
- Cloudflare Vite plugin, SPA fallback, /api/* handled by the Worker. Port the Node server.
- Secrets with wrangler secret put and a gitignored .dev.vars.
- D1 for accounts and orders, private R2 with expiry for images and audio.
- Parent login and rate limiting.
- Check current Cloudflare and Gemini docs and terms first, including children's photos and region restrictions.

## Quality
Small components, strict TypeScript, large tap targets, high contrast, no horizontal overflow at 360px.
One task at a time, test in all 3 languages, report changes. Ask before deploying or spending money.

## Update
Done in code (untested): Cloudflare Worker in worker/index.mjs (replaces server/image.mjs), D1 orders, bank transfer + WhatsApp receipt, admin at /#admin. Remaining: card gateway (Payzone, CMI or YouCan Pay), server-side gating of paid pages, rate limits.
