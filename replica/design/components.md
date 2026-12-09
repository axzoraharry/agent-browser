# Satyug components

Open type: Manrope for UI, Fraunces for display. Icons: Lucide (ISC). No reference-product marks, no traced icons, no licensed font files.

Every control is a real button, link, or input. Focus is a 2px `accent` ring, offset 2px. Loading keeps the accessible name. Disabled does not remove the control from the tab order unless it is `aria-disabled` with an explanation.

## Button

variants: primary, secondary, ghost, danger
sizes: sm 32px, md 40px, lg 48px
states: default, hover, active, focus-visible, disabled, loading
tokens: primary uses `accent` / `on-accent`; secondary uses `surface` / `text` and a `border`; ghost has no fill; danger uses `danger` text on `surface`
a11y: `<button type="button">`, spinner is `aria-hidden`, label stays
used on: host screens, booking, approval sheet

## Text field

variants: text, email, phone, search
states: empty, filled, focus, error, disabled
tokens: bg `surface`, text `text`, border `border-input`, error border `danger`, hint `text-muted` at 14px
a11y: `<label for>`, error in `aria-describedby`, not color alone
used on: S01, S13, intent bar

## Select

variants: time zone, duration, location, mode
states: closed, open, selected, disabled
tokens: same field tokens; menu is `surface` with `shadow-pop`
a11y: listbox or native select; keyboard up/down/enter/escape
used on: S02, S05, S07, S12

## Toggle

variants: event active, lock time zone, approval
states: on, off, focus, disabled
tokens: on track `accent`, off track `border`, thumb `text`
a11y: `role="switch"` and `aria-checked`
used on: S03, S06

## Weekly hours editor

variants: one range, several ranges, closed day
states: empty day, valid range, end before start (error)
tokens: rows on `surface`, 8px gaps
a11y: each range is a group with start and end labels
used on: S07

## Slot list

variants: times in the guest zone
states: loading, slots, none this day
tokens: slot is a secondary button; selected uses `accent`
a11y: radiogroup, one selected time
used on: S12, S15

## Dialog

variants: cancel confirm, reschedule, payment approval
states: open, submitting, error
tokens: `surface`, `shadow-pop`, radius lg
a11y: focus trap, escape closes only if the action is reversible, `aria-modal`
used on: S09, S16, payments

## Toast

variants: saved, copied, failed
states: success, error
tokens: success text `success`, error text `danger`, both on `surface`
a11y: `role="status"` for success, `role="alert"` for error
used on: S05, S11

## Intent bar

variants: idle, listening, submitting
states: empty, text entered, voice active, error
tokens: height 72px, bg `bg`, field on `surface`
a11y: the microphone button is a toggle with `aria-pressed`; transcript is a live region
used on: every Satyug mode

## Task timeline

variants: plan steps
states: queued, running, awaiting approval, confirmed, failed, unavailable
tokens: confirmed `success`, failed `danger`, awaiting `warning`, unavailable `text-muted`
a11y: ordered list; each step exposes its state in text, not only color
used on: command mode, trip plan

## Villa card

variants: secret (area only), revealed (address after a confirmed stay)
states: available, unavailable, pending, confirmed
tokens: card `surface`, `shadow-card`, radius lg
a11y: the secret state does not put the street address in the DOM
used on: travel mode

## Approval sheet

variants: booking, payment, alert publish
states: summary, waiting, approved, rejected
tokens: amount in `text-xl`, recipient and network in `text` not `text-muted`
a11y: approve and reject are separate buttons; approve is not the default
used on: consequential actions

## Alert banner

variants: hazard, incident, system
states: unverified, verified, expired
tokens: unverified uses `warning`, verified uses `text`, expired uses `text-muted`
a11y: unverified includes the words "not verified"; this is not an emergency-service control
used on: safety mode

## World stage

variants: travel, event, finance, safety, command, creation, governance
states: loading assets, ready, degraded (3D off, panels remain)
tokens: the canvas is full viewport; panels float on `surface` at 92% opacity
a11y: a "skip 3D" link moves focus to the intent bar; reduced motion stops the camera dolly
used on: the shell
