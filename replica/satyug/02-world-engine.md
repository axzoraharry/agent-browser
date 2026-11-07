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

A simple avatar or mark in the scene. Speaking maps to a talking state. Working maps to the task timeline, not to a fake progress spinner with no step behind it. Confirming maps to the row that was verified. There is no gesture that bypasses the approval sheet.

## Panels by mode

Travel: villa cards from `villas_public`. Event: event cards from published experiences. Finance: the payment request fields in full contrast, not inside the 3D scene. Safety: verified incidents only. Command: the task timeline. Creation: job status. Governance: issue status, only if a connected office exists.

## Camera

Presets, not a free flight that hides controls. Travel looks along the coast. Event looks at a plaza marker. Finance and command pull the camera back so the panel is the focus. Markers are placed from area labels, not from a guessed street address.

## Budgets

The main thread stays under a frame budget of 16 ms for interaction. Generation and chain calls run off the render loop. If a job is slow, the timeline shows `running` and the scene stays movable.

## Assets

Authored meshes and Lucide icons ship with the app. Generated files go to object storage with a content type and the `labeled_generated` flag. Nothing from the reference scheduling product is reused as art.
