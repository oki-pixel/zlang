# Contributing to Zlang

Thanks for helping Zlang sound like real people! The easiest way to help is to add or fix slang.

## Slang entry format

Each language has its own file: `src/data/en.json`, `fr.json`, `zh.json`.

```json
{
  "id": "fr-061",
  "lang": "fr",
  "term": "en scred",
  "literal": "verlan of 'discret'",
  "meaning": "secretly, on the down-low",
  "register": "casual",
  "region": ["France"],
  "topic": ["emotions"],
  "difficulty": 3,
  "freshness": "evergreen",
  "spicy": false,
  "examples": [
    { "text": "Il est parti en scred.", "en": "He left on the down-low.", "zh": "他偷偷溜走了。" }
  ],
  "equivalents": { "en": ["on the down-low"], "zh": ["偷偷"] },
  "usageNote": "Optional tip shown on the card."
}
```

| Field | Rules |
| --- | --- |
| `id` | `<lang>-<number>`, unique |
| `pinyin` | Required for Chinese, with tone marks |
| `register` | `neutral`, `casual`, `very informal` or `vulgar` — powers the Cringe-o-meter |
| `topic` | One or more of: `greetings`, `emotions`, `food`, `dating`, `school-work`, `money`, `internet`, `going-out` |
| `difficulty` | 1 (everyone knows it) to 5 (niche) |
| `freshness` | `evergreen`, `trending` or `dated` |
| `spicy` | `true` for rude or sexual terms, hidden unless Spicy mode is on. **No slurs or hate speech, ever.** |
| `examples` | The example's `text` should contain the term itself so fill-in-the-blank works. Translate it into the other two languages. |
| `equivalents` | Closest slang in the other two languages |
| `needsReview` | Optional — set `true` if you're not sure and want a native speaker to check |

Run `npm run validate-data` before you commit.

## Code

- One exercise type = one component in `src/exercises/` that calls `onAnswer(correct)`.
- Never hard-code colours: use the CSS variables in `styles.css`.
- Keep every feature usable with keyboard only and with reduced motion.
