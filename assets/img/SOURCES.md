# Image sources

These are illustrations of families. None of them are photos of real customers or real people.
They must not be presented as testimonials.

## Family photo grid (homepage, "Made for every generation") and the "Stories in their own voices" card

| Files (assets/img) | Source | Notes |
|---|---|---|
| family-mother-son-*.webp | StrongKin app asset `assets/brand/scenes/onboarding-welcome-1.jpg` (the app's Welcome screen) | Colour-graded slightly warmer. |
| family-abuela-granddaughter-*.webp | AI-generated, 2026-12-09, Grok Bot image generation (GenerateImage), reference: app Welcome photo 3 | Prompt below (1) |
| family-grandmother-grandchildren-*.webp | AI-generated, 2026-12-09, same tool, reference: app `couch-trio-laugh.png` | Prompt (2) |
| family-grandfather-granddaughter-*.webp | AI-generated, 2026-12-09, same tool, reference: app Welcome photo 2 | Prompt (3). Warmed and darkened to match the app's lamp-lit grade (see Processing). No longer shown on the site (replaced in the grid by the teen version); file kept. |
| family-grandfather-grandson-*.webp | AI-generated, 2026-12-09, same tool. A first version had a phone with stray buttons; this is the regenerated edit | Prompts (4) then (4b). Lightly graded. No longer shown on the site (replaced in the grid by the teen version); file kept. |
| family-parents-toddler-*.webp | AI-generated, 2026-12-09, same tool, reference: app Welcome photo 5 | Prompt (5) |
| family-siblings-family-story-*.webp | AI-generated, 2026-12-09, same tool, reference: the abuela, white-grandfather and mixed-family grid photos | Prompts (6) then (6b) and (6c). The first version read like a couple; regenerated so the two read clearly as siblings, with an old framed photo of their parents and two children on the coffee table. Lightly brightened and a light vignette |
| family-aunt-grown-nephew-*.webp | AI-generated, 2026-12-09, same tool, reference: the mother-and-son and Black-grandmother grid photos. A first version showed the nephew as a teenager; this is an edit that makes him clearly an adult in his late 20s | Prompts (7) then (7b). Slightly darkened and a light vignette to match the grid |
| family-grandfather-teen-granddaughter-*.webp | AI-generated, 2026-12-09, same tool, edit of the East Asian grandfather + little girl grid photo (`family-grandfather-granddaughter-*.webp`) | Prompt (8). Lightly brightened and a light vignette |
| family-grandfather-teen-grandson-*.webp | AI-generated, 2026-12-09, same tool, edit of the white grandfather + little boy grid photo (`family-grandfather-grandson-*.webp`) | Prompt (9). Light vignette only |

Each image is exported at 600x800 and 300x400 (WebP, quality 78, 3:4), the displayed size at 2x and 1x.

### Prompts (all aspect 3:4; every prompt ended "No text, no logos.")
1. Photo matching the reference style (warm natural window light, cream knit sweaters, cozy home, photoreal, soft golden tones): a Hispanic grandmother with silver-streaked dark hair and her granddaughter about 6, sitting close on a sofa, sharing one smartphone and both smiling as they listen to a voice message together. Intimate medium shot, shallow depth of field.
2. Same style line: an elderly Black grandmother with short gray natural hair and reading glasses on a chain, hugging two grandchildren (a boy about 9 and a girl about 5) on a sofa as they all smile listening to a voice message on a smartphone.
3. Same style line: an East Asian grandfather with gray hair and his granddaughter about 6 with a bob haircut, both smiling and listening together to a voice message on a smartphone at a wooden kitchen table with two mugs of tea.
4. Same style line: a Caucasian white grandfather in his late 60s with light skin, thinning gray hair and a short white beard, with blue eyes, sitting with his white grandson about 7 with sandy light-brown hair, both smiling warmly and listening to a voice message on a smartphone held between them, on a cream sofa near a window.
4b. Edit of 4: keep the same people, sofa, framing and light, but show the phone with its screen turned toward them so the camera sees only the plain smooth dark back with a single small camera module, no buttons, icons or text; warm golden lamp-lit evening mood, slightly darker and warmer.
5. Same style line: a mixed-race family of three, a Black father and a Hispanic mother laughing with their toddler daughter between them, all three looking at a smartphone together and smiling, sitting on a cream sofa.
6. Same style line (references: abuela, white-grandfather and mixed-family grid photos): two adult siblings in their late 30s, a South Asian brother and sister, sitting close together on a cream sofa, both bursting into genuine laughter, listening to an old recorded family story from their late grandmother playing on a smartphone held between them; phone back toward the camera, plain dark back, one small camera module.
6b. Regeneration, same style: a South Asian brother and sister, both in their late 30s, sitting on a cream sofa with a clear gap between them, turned toward each other, laughing hard in a playful, teasing way; the sister gives her brother's shoulder a playful nudge; the brother laughs and covers his eyes with one hand in mock embarrassment; he holds a smartphone upright, back toward the camera; on the coffee table in the foreground, an old printed photo in a wooden frame. Playful sibling energy, no romantic closeness.
6c. Edit of 6b: change only the picture inside the wooden frame to an old, faded sepia family photo from the 1980s of their parents (father with a mustache, mother in a sari) with two small children in front.
7. Same style line (references: mother-and-son and Black-grandmother grid photos): a Southeast Asian (Filipino) aunt in her early 50s on a cream sofa beside her grown nephew, a young Filipino man; the nephew holds a smartphone between them with its back toward the camera; she has an arm around his shoulders; both smile warmly.
7b. Edit of 7: keep the aunt, sofa, room, light and phone, but make the nephew clearly a grown man in his late 20s (defined jawline, light stubble, adult build).

8. Edit of 3: keep the same East Asian grandfather, kitchen table, two mugs of tea, background, framing and warm light, but replace the little girl with his teenage granddaughter, clearly about 15-16 (taller, long straight black hair, teenage face); both smiling warmly while listening to a voice message on a smartphone lying on the table, phone back toward the camera.
9. Edit of 4b: keep the same white grandfather, cream sofa, lamp-lit evening mood and framing, but replace the little boy with his teenage grandson, clearly about 15-16 (taller, lanky, sandy light-brown hair, teenage face, no beard); both laughing together at a smartphone held between them, phone back toward the camera.
### Processing
Colour grade (Python/Pillow, no new dependency in the site): exposure and warmth adjusted so average brightness sits near the app's Welcome photos (about 100-110 of 255) with a soft edge vignette. Applied to the Asian and white grandfather photos most; the others got only a light vignette (and the existing mother-and-son photo a slight warm shift).
