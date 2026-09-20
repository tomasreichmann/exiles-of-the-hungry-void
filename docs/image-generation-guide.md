# Exiles of the Hungry Void — Image Rendering Guide

The visual target is **cinematic painterly realism with clearly visible digital brushwork**. Images should feel like production concept art painted by hand, not photographs, 3D renders, or ultra-detailed AI illustrations.

The world is dark, industrial, old, and functional. Shapes and lighting establish the scene before surface detail does. Technology is heavy, repaired, and believable; nothing should look pristine or ornamental without a narrative reason.

## Core Rendering Style

Use these principles for both characters and environments:

- **Clearly painted**, with visible medium-sized brush strokes and simplified transitions.
- **Broad value shapes first**, surface detail second.
- Realistic proportions and materials, but **restrained realism** rather than photorealism.
- Matte or softly reflective surfaces; avoid glossy CGI materials.
- Dark, desaturated base palette:
  - charcoal
  - dirty steel
  - brown-gray
  - deep blue-black
  - muted brass

- Preserve each character's specified skin tone under the lighting; pale skin is not the default. The limited palette applies to scenery, clothing, and equipment, not to narrowing the cast's complexion range.

- Controlled accent lighting:
  - **warm amber / orange practical light**
  - **cold cyan / blue secondary light**

- Deep shadows should occupy substantial parts of the composition.
- Atmospheric haze is subtle and directional rather than fog filling the whole image.
- Wear is communicated through **large readable marks, patches and discoloration**, not thousands of tiny scratches.
- Avoid excessive HDR, glowing outlines, lens effects, sharp photographic textures, and hyper-detailed surfaces.
- Avoid the wavy/grungy canvas texture sometimes added to painterly AI images.
- No text, logos, watermarks, or meaningless pseudo-writing unless explicitly required.

---

# Character Rendering

## Composition

Characters use a **2:3 vertical format**.

The figure should normally be:

- full-body;
- centered or slightly offset;
- readable at thumbnail size;
- clearly separated from the background;
- standing naturally rather than posing like promotional superhero artwork.

Keep enough negative space around limbs, weapons, tools, robes, or augmentations that the silhouette remains useful for character cards and paper miniatures.

### Character detail hierarchy

**Highest detail**

1. face and expression;
2. hands and important equipment;
3. profession-defining clothing or augmentation.

**Medium detail**

4. clothing construction;
5. major patches, seams, armor plates and wear.

**Lowest detail**

6. minor accessories;
7. background architecture;
8. incidental machinery.

Faces should have believable age, fatigue and imperfections without pores, individual beard hairs, or photographic skin texture.

Clothing should communicate occupation through **large shapes** rather than dozens of accessories.

## Character Identity Guardrails

Before drafting a prompt, compare the character with the portraits and descriptions of the surrounding cast, especially characters appearing in the same encounter. Preserve established identity and recurring visual anchors unless a redesign is requested.

- **Make ethnic diversity explicit.** For new human designs, specify a considered ethnic or regional visual influence alongside concrete skin tone, hair texture, and individual facial features. Examples of art direction include West African, South Asian, East Asian, Mediterranean, or mixed-heritage influences; choose more specific references when useful. These are visual references, not new Earth-nationality lore. Do not infer ancestry from a name or treat an ethnicity as a single face.
- **Distribute variety across the cast.** Vary complexion, facial structure, hair texture and styling, age, height, and build. Avoid repeatedly generating the same young, slim, pale face with a different outfit. Keep cultural influences independent of profession, faction, morality, and competence.
- **Use cultural accents deliberately.** A textile edging, hair arrangement, jewelry shape, or fastening can add a personal influence when adapted to practical far-future materials. Choose one coherent accent when it helps; avoid generic exotic decoration, costume collages, or shorthand caricatures. Do not add a new named culture or faction merely to explain an accessory.
- **Choose two or three memorable anchors.** Include at least one face or hair feature and one feature readable in the full-body silhouette: a broad silver crop, a long narrow face with a broken nose, an asymmetric work apron, a distinctive prosthetic hand, or a particular way of carrying a tool. Select a few strong features rather than piling on scars, tattoos, ornaments, and equipment.
- **Separate nearby characters on at least three visible axes.** Use face/hair, age/build, clothing silhouette, posture, and restrained accent color. A different handheld prop alone is insufficient. Describe the desired appearance positively; add short exclusions only for specific recurring mistakes, such as duplicating another character's hair bun or flight jacket.
- **Let behavior distinguish the portrait.** Give the hands a purposeful task and the body a characteristic posture tied to the character's work or temperament. Keep the face readable and preserve the full silhouette and both feet.

## Quiet Character Backgrounds

Character backgrounds are painted suggestions of place, not location illustrations. Apply these limits to every character prompt, including prompts using the quick style suffix:

- Reduce the setting to **two or three broad, low-contrast masses** and a simple ground shadow. Use at most one indistinct environmental cue, such as a bulkhead opening or workbench shape.
- Paint backgrounds with **wide, visibly simplified brush strokes**, soft or lost edges, and almost no internal detail. Avoid individually rendered pipes, cables, stacked crates, wall panels, grilles, floor debris, or repeated lamps. Blurring a detailed room is not a substitute for simplifying it.
- Limit the background to **two closely related neutral hues**. Across clothing and equipment, use **two neutral color families and one muted accent**, allowing natural skin and hair colors. Keep any warm/cool lighting variation subtle and within that restrained scheme.
- Put the strongest contrast and most defined edges on the face, hands, and identity anchors. Keep the background darker or lighter as needed to separate the silhouette, without bright scenery, competing highlights, or a glowing outline.

Before accepting a prompt, check that the character is distinguishable at thumbnail size, the ethnic influence is expressed through an individual design, and the background cannot compete with the figure.

---

## Character Template

Replace the bracketed sections. Apply the identity and background guardrails above; describe two or three identity anchors explicitly.

> **Cinematic painterly character portrait, 2:3 vertical — [CHARACTER], an [AGE / SPECIES / ROLE], with [ETHNIC OR REGIONAL VISUAL INFLUENCE, INDIVIDUAL FACIAL FEATURES, SKIN TONE AND HAIR TEXTURE / STYLE], and [HEIGHT / BUILD]. Shown full-body and centered, both feet visible with generous space around a clear readable silhouette. [PRACTICAL CLOTHING AND EQUIPMENT, WITH ONE COHERENT CULTURAL ACCENT IF APPROPRIATE]. Emphasize [TWO OR THREE DISTINCTIVE FACE / HAIR / SILHOUETTE ANCHORS]. [PURPOSEFUL HAND ACTION, POSTURE AND EXPRESSION]. The character should read clearly as [PROFESSION / NARRATIVE IMPRESSION], with [IMPORTANT DESIGN RESTRICTIONS]. Clearly hand-painted digital illustration with broad visible brush strokes, matte surfaces, simplified material transitions, and restrained detail. Limit clothing and equipment to [TWO NEUTRAL COLOR FAMILIES] and muted [ONE ACCENT COLOR], preserving the specified natural skin and hair colors under [RESTRAINED LIGHTING]. Suggest [SIMPLE ENVIRONMENT] through only two or three low-contrast masses, at most one indistinct environmental cue, and a simple ground shadow. Paint the background in two closely related neutral hues with wide brush strokes, soft or lost edges, and almost no internal detail. Reserve the strongest contrast and most defined edges for the face, hands, and identity anchors. Grounded worn far-future technology, practical materials, and a few large signs of age, damage, and repair. No photorealism, glossy CGI, microdetail, excessive sharpness, canvas-grunge texture, detailed background machinery, clutter, competing background highlights, text, or logos.**

### Example — Bren

> **Cinematic painterly character portrait, 2:3 vertical — Bren, an adult human ship engineer recovering from a leg injury, shown full-body and centered with a clear silhouette. He wears patched engineering coveralls, worn work boots, and a modest thigh support wrap, holding a small hand tool and showing a tired, faintly wry expression; he should read as a capable civilian crewmate, with no military insignia or exile branding. Render as a clearly hand-painted digital illustration with visible brush strokes, broad value shapes, matte surfaces, and restrained detail rather than photorealism. Emphasize his thigh support wrap, guarded stance, and wry expression. Limit clothing and equipment to charcoal and gray steel with muted amber as the single accent, preserving his natural pale skin under restrained warm side light. Suggest the ship interior through two broad charcoal-gray masses and one indistinct doorway, painted in two related neutral hues with wide brush strokes and soft edges. Add only a simple ground shadow; omit pipes, crates, panels, and floor debris. Keep the strongest contrast on his face and hands. No glossy 3D look, no microdetail, no colorful busy background, no text, and no logos.**

---

# Location Rendering

Locations use a **3:2 landscape format** by default.

The supplied references establish a useful environmental language: large industrial rooms dominated by one strong functional idea—weapon racks, command station, sensor room—rather than visually dense collections of props.

A location should be understandable immediately from its silhouette and major machinery.

## Composition

Favor:

- centered or strongly structured compositions;
- one dominant architectural feature;
- large repeating industrial forms;
- foreground or side framing;
- deep shadow around the image perimeter;
- a brighter functional area near the visual focus.

Symmetry can be used frequently because it makes ships and stations feel deliberately engineered, imposing and ritualistic. Break symmetry only where damage, repair, or narrative history calls for it.

Avoid filling every wall with detail.

A large dark wall with three heavy mechanisms is preferable to fifty tiny panels.

---

## Environmental Detail Hierarchy

### Primary — scene identity

One dominant element defines the room:

- reactor;
- navigation console;
- torpedo loading system;
- surgical apparatus;
- airlock;
- engine;
- shrine;
- sensor array.

This gets the strongest silhouette and lighting.

### Secondary — functional context

Use a handful of elements such as:

- consoles;
- articulated machinery;
- heavy pipes;
- server cabinets;
- gantries;
- cables;
- storage racks.

### Tertiary — wear and history

Use sparingly:

- scratched paint;
- repaired panels;
- loose cables;
- condensation;
- soot;
- patched flooring;
- small warning lights.

These should **support**, not dominate, the scene.

---

# Lighting for Locations

The dominant environment should usually remain near-black or deep blue-gray.

Use light selectively.

**Cold light**

- cyan utility lamps;
- blue monitor illumination;
- distant starlight;
- cold maintenance lighting.

**Warm light**

- amber machinery;
- orange status lamps;
- reactor glow;
- emergency illumination.

Usually one color dominates and the other acts as an accent.

Do not spread cyan and orange uniformly across the entire room. Keep most surfaces neutral and dark so each light source feels meaningful.

Screens may glow, but should not turn the room into neon cyberpunk.

---

# Location Template

> **Cinematic painterly environment, 3:2 landscape — [LOCATION AND PRIMARY FUNCTION], built around [DOMINANT ARCHITECTURAL OR MECHANICAL FEATURE]. [2–4 LARGE SECONDARY ELEMENTS THAT EXPLAIN HOW THE SPACE WORKS]. The space should feel [MOOD / HISTORY / CURRENT CONDITION], with heavy utilitarian far-future construction, worn steel, repaired machinery and physically believable industrial geometry. Compose the scene using large readable shapes, strong architectural framing and a clear visual focal point; keep peripheral areas in deep shadow and avoid unnecessary clutter. Render as a clearly hand-painted digital illustration with visible brush strokes, broad value masses, matte materials and restrained surface detail rather than photorealism. Use a dark desaturated palette of near-black steel, charcoal and deep blue-gray, illuminated primarily by [DOMINANT LIGHT COLOR / SOURCE] with restrained [SECONDARY LIGHT COLOR] accents. Screens and indicators provide small controlled pools of light rather than bright neon illumination. Add subtle atmospheric haze, sparse reflections and a few large signs of wear or repair. No glossy CGI look, no photographic microtexture, no excessive greebling, no dense clutter, no oversaturated colors, no dramatic lens effects, no readable text, no logos.**

---

## Example — Weapons Bay

> **Cinematic painterly environment, 3:2 landscape — a heavy starship torpedo bay built around three recessed launch tubes and a central loading cradle. Large cylindrical torpedoes rest in reinforced racks while two articulated loading arms hang above them; heavy pipes and cables disappear into the surrounding bulkheads. The chamber feels old, functional and slightly neglected, constructed from thick worn steel and repaired industrial machinery. Compose the scene around the three large circular launch openings with strong near-symmetry and deep shadow around the perimeter. Render as a clearly hand-painted digital illustration with visible brush strokes, broad value masses, matte materials and restrained detail rather than photorealism. Use near-black steel and deep blue-gray with dim amber machinery light, sparse cyan utility lamps and subtle atmospheric haze. No glossy CGI look, microdetail, excessive greebling, colorful clutter, text or logos.**

## Example — Command Station

> **Cinematic painterly environment, 3:2 landscape — a compact starship tactical command room built around one large recessed plotting display and a solitary command chair. Heavy angular consoles wrap around the chair, with only a few physical controls, worn switches and secondary displays. The room feels oppressive, old and purpose-built rather than futuristic and sleek. Strong centered composition, large dark shapes and deep peripheral shadow. Hand-painted digital illustration with visible brush strokes, matte worn steel and restrained detail. Near-black and charcoal palette dominated by muted orange tactical illumination with a small amount of cold cyan overhead light. No neon cyberpunk aesthetic, glossy CGI surfaces, microdetail, clutter, readable text or logos.**

## Example — Sensor Chamber

> **Cinematic painterly environment, 3:2 landscape — a dark shipboard sensor-analysis chamber built around a broad central instrument console, flanked by two heavy sensor pylons and tall recessed equipment cabinets. Sparse holographic diagrams hover close to the machinery rather than filling the room. Strong symmetrical industrial composition with a large quiet floor area and deep shadow around the walls. Clearly hand-painted digital illustration with visible brush strokes, broad value shapes, matte steel and restrained detail. Deep blue-black and charcoal palette dominated by cold cyan instrument light with very small muted amber status accents, subtle haze and sparse floor reflections. No bright cyberpunk neon, excessive holograms, glossy CGI, microdetail, clutter, text or logos.**

---

# Map Rendering

Tactical maps use **3:2 landscape, orthographic top-down cutaway** by default. Use the cinematic painterly materials and broad shapes above, but prioritize spatial readability: deep shadows and haze must never hide doors, routes, boundaries, or important fixtures. A flat side elevation can replace the top-down view when vertical relationships drive the encounter.

## Map Template

Based on the [Peregrine Service 4 deck-plan prompt](image-todos.md#peregrine_service_4_deckpng). Replace the bracketed sections using the encounter's established layout; omit optional features that do not exist. Specify the actual number of spaces rather than retaining the example's five-room layout. Keep this template synchronized with the [backlog copy](image-todos.md#map-template).

> **Cinematic painterly tactical [DECK PLAN / ENCOUNTER MAP], 3:2 landscape, orthographic top-down cutaway of [LOCATION / VESSEL, FUNCTION AND CONDITION], with [EXPLICIT SCREEN ORIENTATION, SUCH AS BOW LEFT AND STERN RIGHT]. [NUMBER] clearly separated readable spaces: [EACH SPACE, ITS SCREEN POSITION AND ITS MAIN GAMEPLAY FIXTURE]. Connect [EXACT MAIN ROUTE, NAMING EACH ROOM AND DOORWAY IN ORDER]. [OPTIONAL AIRLOCK / EXTERIOR ACCESS, ITS POSITION AND WHAT IT CONNECTS TO]. [OPTIONAL BYPASS: ENTRY, PATH, EXIT AND WHICH SPACE IT AVOIDS]. Show [PRESSURE DOORS / OTHER BOUNDARIES], clear walking routes, [REMOVABLE EQUIPMENT AND ITS REQUIRED CLEARANCE], and [RELEVANT HAZARDS, SEVERABLE CONNECTIONS OR EXTERIOR TETHER POINTS WITH EXACT POSITIONS]. Preserve these connections without adding rooms or shortcuts. Weathered charcoal steel, restrained [LIGHT COLOR AND SOURCE], broad visibly painted matte shapes, minimal clutter, clear wall boundaries and readable door gaps. Keep routes and important fixtures visible through the lighting. No perspective distortion, grid, people, text, labels, logos, glossy CGI or photographic microdetail; exact room connections and usable clearance are more important than decoration.**

## Map Readability Checks

- State screen positions as well as nautical directions where relevant; do not leave port/starboard orientation implicit.
- Trace each route against the encounter: main path, bypass entry and exit, airlocks, exterior access, and any severable connection. Walls must not imply extra doors or shortcuts.
- Check that removable equipment fits through every door and turn on its intended transfer route. Show exterior tether points and working clearance where play requires them.
- Distinguish pressure-safe interiors from vacuum and other hazards with clear boundaries. Keep doors, walking lanes, and major fixtures readable at normal viewing size.
- Depict the intended starting state without implying that players have already completed a solution. Include only discoveries appropriate for the map's audience.

---

# Quick Style Suffix

For prompts where the subject description is already complex, this shorter block can be appended instead:

> **Clearly hand-painted cinematic digital illustration, visible brush strokes and broad value shapes, restrained painterly realism, matte worn materials, simplified surface detail, dark desaturated charcoal and steel palette, controlled amber-versus-cyan lighting, deep shadows and subtle haze. Prioritize silhouette, composition and large forms over microdetail. No photorealism, glossy CGI, excessive greebling, HDR, canvas-grunge texture, colorful clutter, text or logos.**

For **characters**, additionally append:

> **Full-body 2:3 portrait, both feet visible, clear silhouette with two or three distinct identity anchors. Two neutral clothing/equipment color families and one muted accent; preserve natural skin and hair colors. Background limited to two or three low-contrast masses in two closely related neutral hues, wide brush strokes, soft or lost edges, at most one indistinct environmental cue, and a simple ground shadow. No detailed scenery or competing highlights. Strongest contrast and most defined edges on the face, hands, and identity anchors.**

For **locations**, append:

> **3:2 landscape, one dominant functional architectural feature, large readable industrial shapes, sparse supporting machinery and quiet peripheral areas.**

For **maps**, use the [Map Template](#map-template) with its explicit connections and readability rules. If using the quick suffix, replace its deep-shadow and haze direction with clear walls, door gaps, and unobscured routes.
