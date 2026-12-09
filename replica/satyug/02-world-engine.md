# Real-time 3D experience specification

The world is a shell around the task, not a video that is regenerated every frame.

## What renders every frame

A WebGL scene (Three.js) with a small set of authored Goa-coast meshes, a camera, and lighting. The scene is cached. Mode switches swap a preset: camera position, fog color, and which panels are open. That swap is the 100 ms interaction. It does not wait for an image model.

## What is generated later

Image and video jobs are rows in `generation_jobs`. They start as `queued`, become `ready` or `failed`, and the UI labels them "Generated". A generated villa concept is never the photo of a real property. Real photos, when a host uploads them in a later stage, are a different asset type and a different label.

## Scene states

| state | user sees | input |
| --- | --- | --- |
| loading assets | flat panels, intent bar usable | first visit |
| ready | scene and panels | assets cached |
| degraded | panels only, "3D off" | WebGL failure or reduced data |
| reduced motion | scene with a still camera | `prefers-reduced-motion` |

Skip 3D is the first focusable control after the intent bar. The canvas is `aria-hidden`. All actions live in HTML panels.

## Mr. Happy presence

A simple avatar or mark in the scene. The live shell draws that mark from the blue figure: sunglasses, open arms, and the shirt line "nothing is everything". Speaking maps to a talking state. Working maps to the task timeline, not to a fake progress spinner with no step behind it. Confirming maps to the row that was verified. There is no gesture that bypasses the approval sheet. Until MotionBricks is running, the figure stays on that drawn pose. The shell also draws a box from the figure's own rectangle and from the pointer, on a still camera. Those boxes are labeled shell. They are not a YOLO detection and they are not a CYVL survey.

Motion for that avatar comes from [MotionBricks](https://github.com/NVlabs/motionbricks) (NVIDIA, SIGGRAPH 2026). The runtime fills the motion between four recent poses and one to four target poses, about 0.6 to 1.9 seconds at 30 Hz, then chains the next clip from the last four poses it actually played. The world places the targets. The model does not read a text prompt or the scene mesh. Sitting, walking, and stepping up to a villa marker are Smart Primitives: target poses the app snaps together, not a library of 15,000 hand-authored clips. Those 15,000 animations, 5,000 states, and 12 nested levels are Daniel Holden's GDC 2018 description of the Assassin's Creed Origins graph. The MotionBricks paper cites that graph as the scale problem (Holden, 2018). Satyug does not ship those clips, those states, or that game's runtime. A public demo can show a game character and a MotionBricks character side by side. That label means one generated model covers the job of the old graph. It does not mean the game binary is MotionBricks.

Source in that repository is Apache-2.0. Its docs, skills, and assets are CC-BY-4.0. Weights stay outside this repo until the model card for the chosen checkpoint is accepted. Generated motion is not a claim that a physical robot can run it.

## Geometry

Authored props and villa markers are meshes. When Mr. Happy must build a new solid (a table, a sign, a stage block), that job goes to [Sculta](https://github.com/wrong-nebula/sculta) as a separate process: `sculta eval --strict`, then a glTF the world loads. Strict mode keeps the solid watertight. The public view of a villa still has no street address, and a generated prop is still a `generation_jobs` row labeled generated.

Sculta is GPL-3.0-or-later. Its source is not copied into this Apache-2.0 repository. The app talks to the binary or its MCP server. Shipping them as one program needs a license review before release. A failed strict check leaves the previous mesh on screen and marks the job `failed`.

## Panels by mode

Travel: villa cards from `villas_public`. Event: event cards from published experiences. Finance: the payment request fields in full contrast, not inside the 3D scene. Safety: verified incidents only. Command: the task timeline. Creation: job status. Governance: issue status, only if a connected office exists.

## Camera

Presets, not a free flight that hides controls. Travel looks along the coast. Event looks at a plaza marker. Finance and command pull the camera back so the panel is the focus. Markers are placed from area labels, not from a guessed street address.

## Budgets

The main thread stays under a frame budget of 16 ms for interaction. Generation and chain calls run off the render loop. If a job is slow, the timeline shows `running` and the scene stays movable.

## Assets

Authored meshes and Lucide icons ship with the app. Generated files go to object storage with a content type and the `labeled_generated` flag. Nothing from the reference scheduling product is reused as art.
