# HeroStory — TTS Provider & Cost Comparison (AR / FR / EN)

Average 8-page children's book length: **~1,200 characters (~200 words)** across cover + 8 pages.
*Darija narration is intentionally deferred until after you approve voice samples.*

| Provider | Arabic (MSA) Quality | French & English Quality | Est. Cost / 1M chars | Est. Cost / Book (1.2k chars) | Notes |
| --- | --- | --- | --- | --- | --- |
| **Browser `speechSynthesis`** (current) | Depends on device | Good | **\$0** | **\$0.000** | Zero cost, works offline on some phones; inconsistent voices across Android/iOS. |
| **Google Cloud TTS (Neural2 / WaveNet)** | Very good | Excellent | ~\$16 (Neural2) | **~\$0.019** | Easy GCP billing alongside Gemini; supports SSML pauses. |
| **Azure AI Speech (Neural)** | Excellent | Excellent | ~\$16 | **~\$0.019** | Strong MSA Arabic voices (`ar-MA` / `ar-SA` neural options). |
| **OpenAI TTS (`gpt-4o-mini-tts` / `tts-1`)** | Good | Very good | ~\$15 | **~\$0.018** | Warm storytelling cadence; single REST call. |
| **ElevenLabs (Multilingual v2)** | Excellent | Best storytelling | ~\$180–\$300+ (plan-dependent) | **~\$0.22–\$0.36** | Most expressive, ~10× more expensive than Cloud/Azure. |

## Recommendation
1. Start with **Browser `speechSynthesis`** (already live, \$0) for MVP preview.
2. When enabling stored audio, use **Azure AI Speech** or **Google Cloud TTS** (~\$0.02 per book), **cached in private Cloudflare R2** (with expiry lifecycle rule) and regenerated only when page text changes.
3. Track `audio_cost_cents` in D1 (column already added in `schema.sql`).
