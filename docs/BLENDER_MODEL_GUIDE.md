# Blender → Portfolio: putting your own 3D character on the site

> **Note:** sections 6 and 8 describe the earlier setup, where each pose was a separate file swapped with a burst. The site now uses one rigged model (`public/models/gojo-rig.glb`) built by `scripts/build-rig.mjs`; see the README. Sections 1–5 still apply to preparing a new character.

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

## 6. Plug it into the site (pose models)

The site uses **static pose models**, one `.glb` per pose, like the Gojo poses in `design-ref/`. It swaps between them with a burst of energy whenever the scroll reaches a section that asks for a different pose. No rig or animation clips are needed: export each pose as its own file (pose the character, apply the armature modifier or export with the pose applied).

1. Export each pose with the **origin at the feet**, facing −Y in Blender (towards you in Front view), about 1.9 units tall.
2. Compress each one (step 5) and put it in `public/models/`.
3. Register it in `POSES` in `src/config.js`:

```js
export const POSES = {
  wave:    { url: '/models/gojo-wave.glb',    hand: [-0.23, 1.56, 0.37] },
  point:   { url: '/models/gojo-point.glb',   hand: [0.87, 1.44, 0.05] },
  present: { url: '/models/gojo-present.glb', hand: [-0.64, 1.2, 0.2] },
  // kick: { url: '/models/gojo-kick.glb', hand: [x, y, z] },
}
```

`hand` is where energy effects attach: the gesture hand or fingertip in Blender coordinates, converted to glTF (x stays x, Blender Z becomes y, Blender −Y becomes z). In Blender, select a vertex on the hand and read its position in the N panel, or ask Claude to compute it from the file.

4. Use the pose in a scroll stop in `STOPS` (next section). `MODEL_TOON = true` switches the models to flat cel-shading.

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

## 8. Choreography: pose, place and technique per section

Every element in the page with `data-stop="<id>"` is a stop in `STOPS` (`src/config.js`):

```js
{ id: 'about', pose: 'point', mirror: false, x: -2.9, y: -1.45, rotY: 0.35, scale: 1.45, action: 'red', hue: 0.98 },
```

| Field | What it does |
|---|---|
| `pose` | Which model from `POSES` to show. A change plays the burst transition. |
| `mirror` | Flips the pose left↔right, so one Point model can point either way. |
| `x`, `y`, `scale`, `rotY` | Where Gojo flies while that stop scrolls in (x is scaled to the screen width; y is where his feet go). |
| `action` | The energy effect: `aura`, `red`, `blue`, `infinity`, `lightning`, `purple`, `domain`, `sparks`. They live in `src/three/Effects.jsx`. |
| `hue` | Accent colour of the burst, rim light and galaxy (0–1). |

To add a stop, add an element with `data-stop="my-id"` and an entry with the same `id` in `STOPS`, in page order.
