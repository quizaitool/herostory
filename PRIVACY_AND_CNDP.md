# HeroStory — Privacy Policy Draft & Moroccan Law 09-08 (CNDP) Checklist

> This document is an operational draft and checklist, not legal advice. Have a Moroccan legal advisor review before public launch.

## 1. Key Privacy Principles (FR / AR / EN Summary)
- **Parent/Guardian only:** Only a parent or legal guardian may upload a child's photo and submit a book request.
- **Purpose:** The photo is used solely to generate one cartoon character sheet for the personalized book.
- **No storage, no logging, no AI training:** HeroStory does **not** store or log the uploaded photo. It is sent ephemerally over HTTPS to Google's **paid-tier** Gemini API (which does not use API inputs/outputs to train models).
- **Cartoon only & child safety:** Prompts use fixed server-side outfit and scene lists only; parent free text never reaches the image model. Safety filters remain enabled.
- **Data stored:** Only order/request metadata (parent name, Moroccan phone, city/address for printed orders, child first name/age/gender/language, theme, status, and cost totals) is stored in Cloudflare D1.
- **Right to delete:** Parents can request deletion of their order and data at any time via WhatsApp (`+212 6 44 87 93 02`) or via `DELETE /api/orders/:ref` with their order reference and matching phone number.

## 2. Moroccan Law 09-08 (CNDP) Launch Checklist
Before launching publicly in Morocco, verify the following with the **CNDP** (Commission Nationale de contrôle de la protection des Données à caractère Personnel):

- [ ] **Prior declaration / authorization (Déclaration préalable):** File the processing declaration with CNDP for personal data collection (parents' contact details, delivery addresses, and minor-related customization data).
- [ ] **Cross-border data transfer authorization (Transfert à l'étranger):** Because requests pass through **Cloudflare** (edge network / D1) and **Google Gemini API** (image/story processing outside Morocco), verify the required CNDP transfer form/authorization.
- [ ] **Data controller identity:** Publish your legal name/entity, address, and contact email/WhatsApp in the Privacy Policy.
- [ ] **Informed parental consent:** Keep the mandatory unchecked consent checkbox specifying processor (Google Gemini paid tier), non-retention by HeroStory, and no AI training.
- [ ] **Retention schedule:** Define and enforce how long order metadata (e.g., 12 months for accounting/delivery) and generated assets (R2 expiry lifecycle rule) are kept.
- [ ] **Data subject rights:** Provide working access, rectification, and deletion flows (Law 09-08, Articles 7–9).
- [ ] **Security measures:** Confirm Cloudflare Access protects `/#admin` and `/api/admin/*`, HTTPS only, secrets stored via `wrangler secret put`, and paid-tier Gemini key enabled.
- [ ] **No marketing without consent:** Do not send promotional WhatsApp/SMS messages unless the parent separately opts in.
