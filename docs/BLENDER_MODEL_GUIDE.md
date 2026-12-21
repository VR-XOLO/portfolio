# Blender → Portfolio: putting your own 3D character on the site

This guide takes you from "I have no model" to "my character moves through the portfolio as I scroll".
The site already does everything after the export: you only need a `.glb` file and two lines in `src/config.js`.

```
Get / make a character  →  Clean it up in Blender  →  Rig + animate  →  Export .glb  →  Compress  →  config.js
```

---

## 1. Get a character

Pick **one** route:

| Route | Best for | Cost | Notes |
|---|---|---|---|
| **VRoid Studio** | Anime-style characters quickly | Free | Slider-based anime character maker: hair, eyes, outfit. You own what you make. Export as **VRM**. |
| **Model it yourself in Blender** | Unique, low-poly / voxel style | Free | Most work, most original. Good if you like the blocky look of the built-in hero. |
| **Quaternius / Poly Pizza** | Ready-made stylised characters | Free (CC0) | Many come rigged and animated already. No attribution needed. |
| **Sketchfab** | Large choice | Free / paid | Check every model's licence. CC-BY means you must credit the author on the site. |

> **About anime characters such as Gojo:** characters from existing anime are copyrighted. Fan-made models are usually not licensed for a public portfolio, and using one could get the site taken down. A good alternative is to make your **own** character in VRoid with a similar vibe (white spiky hair, blindfold or visor, dark high-collar outfit) so the design is yours.

### Route A: VRoid Studio → Blender (recommended for anime)

1. Install **VRoid Studio** (free, from vroid.com) and design your character.
2. In VRoid: **Export → Export as VRM**. Set the polygon limit to about **30–40k** and the texture atlas to **2048**.
3. In Blender, install the **VRM Add-on for Blender** (Edit → Preferences → Get Extensions, search "VRM").
4. **File → Import → VRM** and choose your file. You get the mesh, textures and a full humanoid rig.

### Route B: Model it yourself (low-poly anime)

Tips for the look that suits this site:
- Build from cubes and use **Mirror** (X axis) so you only model one half.
- Aim for **under 20k triangles**. Check with Overlays → Statistics.
- Use a few flat colours, or one small texture (512–1024 px). The site's toon shading does the rest.
- Make the hair from separate spiky cones or cubes, like the built-in hero's hair tufts.

---

## 2. Clean up the model in Blender

Do these in order. Skipping them causes the usual "invisible / giant / sideways model" problems.

1. **Scale**: make the character about **3.5 m tall**, the same size as the built-in voxel hero. Check in the N panel → Item → Dimensions.
2. **Facing**: in Front view (Numpad 1) the character must look **at you**, which means facing −Y. The exporter turns this into the right direction for the web.
3. **Origin at the feet**: put the 3D cursor at the feet, then Object → Set Origin → Origin to 3D Cursor. The site re-centres the model anyway, but a clean origin helps.
4. **Apply transforms**: select everything → `Ctrl + A` → **All Transforms**. Do this **before** rigging. On an already-rigged model, apply only Scale, and only if the scale isn't 1.
5. **Materials**: keep to **Principled BSDF** with an Image Texture in Base Color. Custom node setups (procedural noise, toon shader nodes) **do not export**. Bake them to a texture first.
6. **Name things**: give the armature and actions clear names (`Idle`, `Wave`, `Float`). You'll type these names in `config.js`.

---

## 3. Rig and animate

### Option 1: Mixamo (fastest, free with an Adobe account)

1. In Blender, export the **un-rigged** mesh as **FBX** (File → Export → FBX, Selected Objects).
2. Upload it to **mixamo.com** and place the chin/wrist/elbow/knee/groin markers. Mixamo builds the rig automatically.
3. Pick animations. Good ones for a portfolio are **Floating**, **Idle**, **Waving** and **Fist Pump**.
   Download each as **FBX, With Skin, 30 fps**.
4. In Blender, import each FBX. Then for each one:
   - Open the **Action Editor** (Dope Sheet → Action Editor), rename the action (for example `Idle`) and click **Push Down**. This turns it into an NLA strip so it gets exported.
5. Keep **one** armature and mesh, and delete the duplicate meshes that came with the extra FBX imports. The actions stay available in the file.

> A VRoid / VRM model already has a rig. You can animate it in Blender directly, or retarget Mixamo animations onto it with an add-on such as Rokoko Retargeting (free).

### Option 2: Animate by hand

A 2–3 second loop is enough. Use a gentle float up and down, slow arm sway and a head tilt.
Keyframe at frame 1, copy that key to the last frame so the loop is seamless, then rename the action and **Push Down**.

---

## 4. Export as `.glb`

**File → Export → glTF 2.0 (.glb/.gltf)**, then use these settings:

| Section | Setting | Value |
|---|---|---|
| Format | Format | **glTF Binary (.glb)** |
| Include | Limit to | ✅ Selected Objects (select the mesh **and** the armature) |
| Transform | +Y Up | ✅ |
| Data → Mesh | Apply Modifiers | ✅ |
| Data → Mesh | UVs, Normals | ✅ |
| Data → Material | Materials | Export |
| Data → Shape Keys | Shape Keys | ✅ if you have facial expressions |
| Data → Armature | Export Deformation Bones Only | ✅ (smaller file) |
| Animation | Mode | **NLA Tracks** (exports every pushed-down action as its own clip) |
| Animation | Always Sample Animations | ✅ |
| Compression | Draco | Leave off here and compress in step 5 instead |

Save it as **`public/models/hero.glb`** in this project.

**Check it before using it:** drag the file into **gltf-viewer.donmccurdy.com**. If it looks right and the animation list shows your clips, it will work on the site.

---

## 5. Compress it (important for load speed)

An unoptimised character with textures is often 10–40 MB. Compressing usually gets it to **1–3 MB**.

```powershell
npx @gltf-transform/cli optimize public/models/hero.glb public/models/hero.glb --compress draco --texture-compress webp
```

The site loads Draco-compressed files automatically. If you'd rather not load the Draco decoder from Google's CDN, use `--compress meshopt` instead, which is also supported.

Check the result:

```powershell
npx @gltf-transform/cli inspect public/models/hero.glb
```

Aim for **under 50k triangles** and **under 5 MB**.

---

## 6. Plug it into the site

Open `src/config.js`:

```js
export const MODEL_URL = '/models/hero.glb'
export const MODEL_SCALE = 1        // too big? try 0.5. too small? try 2
export const MODEL_Y_OFFSET = 0     // auto-centred; nudge up (+) or down (−)
export const MODEL_ANIMATION = 'Idle' // the action name you set in Blender
export const MODEL_TOON = true      // cel-shade the model (anime look); false = original materials
```

Then run `npm run dev` and refresh. What happens:
- The scroll movement, spin, scale, colour changes and mouse tracking from `KEYFRAMES` all apply to your model automatically.
- `MODEL_ANIMATION` picks the clip to loop. If the name doesn't exist, the site plays the first clip and logs the available names in the browser console (F12), so you can copy the right one.
- `MODEL_TOON` swaps the materials for toon materials that keep your colours and textures.

To change where the character goes in each section, edit `KEYFRAMES` in the same file.

---

## 7. Troubleshooting

| Problem | Fix |
|---|---|
| Model is invisible | Usually the scale. Try `MODEL_SCALE` 0.01 (exported in cm) or 100. Also check that you selected the mesh when exporting with "Selected Objects". |
| Model is black | The texture wasn't packed. In Blender use File → External Data → Pack Resources, then re-export. Or set `MODEL_TOON = false` to compare. |
| Model faces backwards or sideways | Rotate it in Blender to face −Y, `Ctrl + A` → Rotation, then re-export. |
| No animation plays | The action wasn't pushed down to the NLA, or the export mode wasn't "NLA Tracks". Check the clip list in gltf-viewer. |
| Animation plays but the mesh doesn't move | The armature wasn't included in the export. Select it together with the mesh. |
| Hair or clothes look see-through or flicker | In the Blender material settings set Blend Mode to **Alpha Clip** instead of Alpha Blend. |
| Page loads slowly | Run step 5 and lower the texture size to 1024. |
| Console shows `clip "Idle" not found` | Copy one of the names listed in that message into `MODEL_ANIMATION`. |

---

## 8. A different animation in each section

The site already switches animations as you scroll. Every section in `KEYFRAMES` (in `src/config.js`) has a `clip`:

```js
{ id: 'hero',     ..., clip: 'Idle' },
{ id: 'about',    ..., clip: 'Point' },
{ id: 'skills',   ..., clip: 'Cast' },
{ id: 'projects', ..., clip: 'Point' },
{ id: 'contact',  ..., clip: 'Wave' },
```

When the scroll reaches a new section, the model **cross-fades** (0.5 s, `CLIP_FADE` in `Scene.jsx`) into that section's clip.

To use it with your model:
1. In Blender, make one action per section-style move. Name each one exactly as written in `KEYFRAMES` (`Idle`, `Point`, `Cast`, `Wave`), or rename the `clip` values to match your actions, for example Mixamo's `Waving`.
2. **Push Down** every action to the NLA and export with Animation Mode **NLA Tracks**, as in step 4.
3. Scroll through the site. If a section asks for a clip your file doesn't have, it plays `MODEL_ANIMATION` (or the first clip) instead, and the console tells you once which clips exist.

Tips:
- **Loop every clip.** Make the first and last frames match, because the site loops them.
- Keep the character's **feet in the same place** in every clip. The site moves the character across the screen itself, so clips with root motion would make it drift.
- In dev mode the console logs `[model] clip → Wave` on each switch, so you can see exactly what's playing.

The built-in voxel hero uses the same names with hand-made poses (see `POSES` in `src/three/VoxelHero.jsx`), so the site looks the same before you have a model.
