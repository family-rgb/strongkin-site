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

### Realism pass (2026-12-09)
Adrian asked to keep every photo the same but make it look more natural and less AI. Each of the seven AI-generated grid photos in use (siblings, abuela + granddaughter, grandmother + two grandchildren, grandfather + teen granddaughter, aunt + grown nephew, grandfather + teen grandson, parents + toddler) was re-edited with GenerateImage in edit mode, using the current grid photo as the reference. The edit prompt asked for a candid phone-camera look: natural skin texture, less golden glow and warm haze, more neutral everyday indoor lighting with natural shadows, slight sensor grain, real fabric texture and less glossy hair, while keeping the same people, expressions, clothing, poses, setting and framing. Each result was checked side by side against the original, including zoomed crops of hands and phones; none changed the people or the pose. A gentle finishing pass (Python/Pillow) was then applied to those seven: the warm orange cast was reduced by about 25%, saturation was lowered slightly, light monochrome grain was added, and the two brightest edits (grandfather + teen grandson, grandmother + two grandchildren) were brought back down to about 107-108 average brightness so the grid stays even. The mother-and-son photo (app Welcome asset, not AI) was left unchanged. File names, sizes (300x400 and 600x800 WebP, quality 78, 3:4) and alt text are unchanged.

### Clothing pass (2026-12-09)
Adrian approved varying the clothing so the families no longer all wear cream sweaters, while keeping everything else the same. Each of the seven AI-generated grid photos in use was re-edited with GenerateImage in edit mode, using the current (realism-pass) grid photo as the reference, with a prompt to change only the clothing. New clothing:
- Siblings: brother in a blue denim button-up shirt, sister in a burgundy knit sweater.
- Abuela + granddaughter: abuela in a forest-green knit cardigan, granddaughter in a mustard-yellow knit sweater.
- Grandmother + two grandchildren: grandmother in a navy knit cardigan, boy in a red-and-navy plaid flannel shirt, girl in a coral-orange knit sweater.
- Grandfather + teen granddaughter: grandfather in an olive-green button-up shirt, teen in a dusty-pink long-sleeve top.
- Aunt + grown nephew: aunt in a rust-orange knit cardigan, nephew in a charcoal-gray crewneck.
- Grandfather + teen grandson: grandfather in a blue-and-white plaid flannel shirt, teen in a navy hoodie.
- Parents + toddler: father in a dark slate-blue crewneck, mother in a sage-green knit sweater, toddler in a sunny-yellow top.

No logos or text. Each result was compared side by side with the previous version, including zoomed crops of faces, hands, phones and the framed photo. The edits came out slightly darker because of the darker clothing, so each was brightened with a gamma curve (Python/Pillow) to its previous average brightness, keeping the realism-pass light and grain. Pillows, blankets and rooms were not changed. The mother-and-son photo (app Welcome asset, not AI) was left unchanged. File names, sizes (300x400 and 600x800 WebP, quality 78, 3:4) and alt text are unchanged.

## Hero kids pose change and app preview refresh (2026-12-09)

Adrian pointed out that the two main kids were holding the phone to their ear, like a phone call. In StrongKin you play a voice message and look at the screen. The new images keep the same two kids and the same room and style, and change only the pose. The old files stay in `assets/img` (nothing was deleted) but the page no longer uses them. They are listed in the "Replaced and unused" row below.

| File (assets/img) | Used for | Source |
|---|---|---|
| welcome-hero-v2.webp (801x1201) | Hero photo (the boy) | GenerateImage edit of the old `welcome-hero.webp` (which is the app's Welcome hero). The edit prompt: same boy, face, hair, sweater, sofa, lamp-lit room and framing; eyes open, big natural grin, looking down at a phone held out in front of his chest with both hands, phone back toward the camera (plain dark, one camera module, no text). A first version looked shocked rather than happy and was redone. A second pass re-framed him toward the right so the app mockup in the hero no longer covers his phone. |
| listening-v2.webp (700x1050) and maya-home-v2.webp (550x824) | Maya: the "What is StrongKin" photo, and the Maya photo inside every app preview (Home screen, chips, inbox rows, birthday card) | GenerateImage edit of the old `listening.webp`. Same girl, curly hair, sweater, sofa, lamp. She now holds the phone low in front of her with both hands and smiles down at the screen. One generated image, exported at the two sizes. |
| og.jpg (1200x630, same file name, same URL on every page) | Social share card | New. The old file had a half-black right side and showed the boy with the phone at his ear. Now a dark brand panel (app icon, "StrongKin", "A little closer, every day.", "Voices and stories your family can keep.") beside a crop of the new boy photo. |
| fam-tile-stories-v2.webp (370x370) | Family tab preview, Stories tile | Crop of the app's weekly-moment cover `wfm-story.png` (a grandfather telling a story to his family). Copied from the app repo's assets, not generated. |
| fam-tile-albums-v2.webp (370x370) | Family tab preview, Albums tile | Crop of the app's `story-symbols/family-photo-album.png` (a leather photo album with prints). Copied from the app repo's assets, not generated. |
| wfm-proud.webp (900x600) | Family tab preview, this week's moment photo | The app's weekly-moment cover for "Proud of someone", `wfm-proud.png`, resized. Not generated. |
| Replaced and unused | | welcome-hero.webp, listening.webp, maya-home.webp, fam-tile-stories.webp, fam-tile-albums.webp, wfm-dinner2.webp (also wfm-dinner.webp, which was already unused). |

Processing for the three new kid photos and the social card: slight reduction of the orange cast (about 12%), a touch less saturation, light grain, and brightness matched to the old images. They stay deliberately low-key and lamp-lit so they match the app's dark Home screen. Hands and phones were checked zoomed in. Export: WebP quality 78 at the old file sizes; og.jpg is JPEG quality 84.

## Maya portrait for the app previews (2026-12-09)

Adrian pointed out that the Home screen in the app shows the photo the parent set for the person, like a profile picture. So the app previews on the site should show a portrait of Maya, not the scene of her looking at her phone.

| File (assets/img) | Used for | Source |
|---|---|---|
| maya-portrait.webp (550x824) | All 9 Maya spots inside the app previews: the Home screen photo (hero's small phone and the showcase Home phone), the "Maya • 9" chips (Home and Messages), the 3 Messages inbox rows, and the Family tab birthday card | GenerateImage edit of `maya-home-v2.webp`. Same girl, face, age, curly hair, dark sweater, earrings and lamp-lit living room. The phone and hands are removed, and she looks toward the camera with a warm smile, like a favorite family photo. |
| No longer used in the page, kept in the repo | | maya-home-v2.webp (the Maya-looking-at-her-phone scene). `listening-v2.webp` (the "What is StrongKin" photo, not inside a phone mockup) and `welcome-hero-v2.webp` (hero) are unchanged. |

Processing: same realism treatment as the kid photos above (orange cast reduced to match `maya-home-v2.webp`, light grain). Then the picture was moved up by 50 source pixels (the top 50 px were cropped and 50 px of the dark sweater were extended at the bottom) so her chin sits above "Good evening, Adrian" in the Home phone. Export: WebP quality 78, method 6.

## Voice sample card (homepage, only when the voice sample is switched on)

| File | Source | Notes |
|---|---|---|
| vs-envelope-thumb.webp (200x200) | Square crop of the existing `doorway-open-when.webp` (the sealed envelope in the drawer) | Resized with Pillow, WebP quality 84. No new artwork. |

## Kid View preview in "Inside the app" (homepage)

| File (assets/img) | Used for | Source |
|---|---|---|
| kid-view-dad-hero.webp (550x887) | Background photo of the Kid View Home phone (Maya's view, focused on her dad "Adrian") | GenerateImage (Dec 15, 2026) of a fictional sample dad in a warm lamp-lit living room, styled to match maya-portrait.webp. Not a real person. Resized and cropped, WebP quality 78. Approved by Adrian Dec 15, 2026. |
| kid-view-dad-avatar.webp (150x100) | The "Adrian" chip photo on the Kid View phone | Face crop of the same generated sample dad, WebP quality 80. |

Note: this is a gray studio portrait and looks cooler than the warm, lamp-lit Maya photos. The site has no warm, lamp-lit photo of a dad on his own, so it may be replaced later. Export: hero resized to 550 px wide (same as maya-portrait.webp), WebP quality 78, method 6; chip WebP quality 86.

## Mom-and-baby voice sample (homepage, Dec 15, 2026)

| File | Source | Notes |
|---|---|---|
| vs-baby-portrait.webp (480x600) | Adrian's own baby photo, supplied by Adrian (a phone photo of the printed photo on an engagement-party card) | Perspective-corrected and cropped to the photo inside its white border; the card text and the video overlay in the phone photo are excluded. Light cleanup only: mild noise reduction, slight white-balance correction that keeps the warm vintage tone, small exposure lift, slight sharpening. No face changes. Cropped from the bottom to 4:5 and resized with Pillow, WebP quality 82, method 6. Shared with permission. |

No longer used in the page, kept in the repo: `vs-envelope-thumb.webp` (the earlier "Open when you're having a hard day" thumbnail).

## Features grid photo-top cards (homepage, Dec 17, 2026)

The compact 6-card Features grid shows a 16:9 photo at the top of each card. All six are crops of existing StrongKin app artwork; nothing new was generated. Each is cropped to 16:9 and resized to 720x405 (WebP, quality 84, method 6). Like the other family images, the people shown are illustrations, not real customers.

| File (assets/img/features) | Card | Source (app repo) |
|---|---|---|
| feat-voice.webp | Voice messages & replies | `assets/brand/scenes/onboarding-listening-boy.png` (a boy smiling at his phone) |
| feat-future.webp | Future messages | `assets/images/family-moment/occasions/dear-future-you.png` (a sealed envelope and a clock) |
| feat-open-when.webp | Open When | `assets/images/open-when/open-when-miss.png` (envelopes by a rainy window) |
| feat-stories.webp | Family Stories | `assets/images/weekly-family-moment/wfm-39-family-recipe.png` (a grandmother sharing a handwritten family recipe with her grandchildren) |
| feat-albums.webp | Photo albums with voices | `assets/images/story-symbols/family-photo-album.png` (a leather photo album with prints) |
| feat-private.webp | Private & kid-safe | `assets/images/weekly-family-moment/wfm-warm-evening.png` (a mother and father on a porch with their two children at golden hour). Darkened slightly (a mild contrast curve, then about 15% darker) to match the light level of the other cards |

## Journal phone preview — Memory books (2026-12-17)

Both books use the app's own hardcover art, so they match the Journal tab in the app.

| File (assets/img) | Source | Notes |
|---|---|---|
| journal-book-family.webp (440x643) | Cover photo: site family-grandmother-grandchildren-600.webp (AI-generated family illustration, see above). Hardcover: StrongKin app assets/journal/journal-front-frame-parchment.png + assets/journal/journal-front-cover-mask.png | Photo fitted into the app's front-cover window, clipped by the app mask, app frame laid on top. Title and count are live HTML text. |
| journal-book-scene.webp (440x643) | Cover photo: StrongKin app assets/family-photo-albums/summer-cover.png (beach scene, no people). Hardcover: same app frame and mask | Same process. |

## Hero photo refresh (homepage, Dec 18, 2026)

Adrian picked a new hero photo and a warmer photo for the small Home phone in the hero. Both are new files, so caches pick them up automatically. The old files stay in `assets/img` (nothing was deleted) but the page no longer uses them for these two spots.

| File (assets/img) | Used for | Source |
|---|---|---|
| welcome-hero-v3.webp (853x1280) | Hero photo, replaces welcome-hero-v2.webp | GenerateImage (Dec 18, 2026): a fictional multigenerational family (grandmother, mother, father, young child) gathered on a sunlit living room couch, laughing together while listening to a voice message on the phone the grandmother holds, with the back of the phone toward the camera. Not real people. To keep every face clear of the overlapping phone mockup on mobile and desktop, matching curtain and bookshelf background was extended above and to the left of the generated image. WebP quality 88, method 6. Approved by Adrian Dec 18, 2026. |
| hero-phone-family.webp (550x1050) | Background photo of the hero's small Home phone only, replaces maya-portrait.webp there. The "Maya • 9" chip and all other maya-portrait.webp spots are unchanged. | GenerateImage (Dec 18, 2026): a fictional grandmother and granddaughter laughing together, warm golden light, cropped and resized to the .h-photo ratio. Not real people. WebP. Approved by Adrian Dec 18, 2026. |

No longer used in the page for the hero: welcome-hero-v2.webp (kept in the repo).

## Family Stories phone preview (Inside the app, local mockup 2026-12-18)

| Files (assets/img) | Source | Notes |
|---|---|---|
| fs-hero-grandma.webp (786x523) | StrongKin app asset `assets/images/story-symbols/grandma-knitting-teacup.png` | Header art of the About Grandma chapter (`storyCategoryBannerSymbol('grandma-story')`). Resized, WebP quality 80. |
| fs-about-know.webp, fs-about-before.webp, fs-about-growing.webp, fs-about-mistake.webp, fs-about-grew.webp, fs-about-scared.webp, fs-about-friend.webp, fs-about-choice.webp, fs-about-strength.webp, fs-about-young.webp, fs-about-met.webp, fs-about-raising.webp (200x200 each) | StrongKin app assets `assets/question-covers/q-<same id>.jpg` | Per-prompt covers from `lib/storyPromptSymbolOverrides.ts` for the About chapter questions. Resized to 200x200, WebP quality 78. |

## Inside the app — shared album photo phone (local mockup, Dec 18, 2026)

| Files (assets/img) | Source | Notes |
|---|---|---|
| album-sunday-dinner.webp (864x1152) | AI-generated, 2026-12-18, Grok Bot image generation (GenerateImage), style reference: `family-grandmother-grandchildren-600.webp` | Multi-generational African American family laughing around a Sunday dinner table in golden evening light; upper-center left open (lamp and wall) so the speaker portrait on the album photo page does not cover a face. Converted to WebP quality 80. Illustration, not a real family. |
| fs-hero-family.webp (786x523) | StrongKin app asset `assets/images/story-symbols/family-tree-heirloom.png` | Family chapter hero banner (`storyChapterBanner('family')`). Center-cropped to 786x523, WebP quality 82. |
| fs-family-roots.webp, fs-family-sacrificed.webp, fs-family-believes.webp, fs-family-built.webp, fs-family-nevermet.webp (200x200 each) | StrongKin app assets `assets/images/story-symbols/family-tree-heirloom.png`, `family-quilt-chair.png`, `story-family-believes.png`, `family-front-door.png`, `family-photo-album.png` | Per-prompt covers from `lib/storyPromptSymbolOverrides.ts` for family-1 to family-5. Center square crop, WebP quality 78. |
