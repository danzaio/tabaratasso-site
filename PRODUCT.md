# Product

<!-- impeccable:product-schema 1 -->

> Init ran inside an Orca worker: no question tool reaches the person. Facts below come from the written brief
> (Orca item 127, Dan via the App Tabaratasso lead, 02/12/2026), the app repo at origin/main 22aa3b0 and prod's
> logged-out pages. The lead approves the design doc in place of the interview.

## Platform

web

## Stack

Static HTML, CSS and JS, with GSAP + ScrollTrigger for motion (decided in the brief, same craft as danzaio.github.io).
Fonts self-hosted. No trackers, no cookies.

## Users

People in Brazil who already follow táBaratasso's promo groups on WhatsApp and Telegram, mostly on mid-range Android
phones, opening a link from a group. They want a good price on something they already plan to buy and do not want
to waste time trying dead coupons.

## Product Purpose

táBaratasso is an app with the look of a chat: the day's promos and coupons, alerts for what you want to buy, groups
with friends, and Nat Promo, an AI shopping assistant you talk to. This landing page (separate repo) explains it and
sends the visitor into the app (web now, Android when it is on Google Play).

## Positioning

The promo group, without the mess: one conversation where Nat Promo searches the live catalogue, coupons the team has
tested come first and the ones that failed leave the list, and alerts say what they checked each day.

## Operating Context

- Visitors arrive from WhatsApp groups and paid ads; every link carries origin parameters (utm_*, fbclid, gclid,
  gbraid, wbraid, ttclid, vid, grp) that the app records (docs/setup/rastreamento.md). The landing forwards them.
- The app lives at https://app.vagalume.tec.br (logged-out: /entrar, /guia, /como-funciona, /privacidade).
- Google Play listing pending (package br.com.tabaratasso.app); no store link yet.

## Capabilities and Constraints

Proven at origin/main (claims table: .planning/2026-12-02-landing/findings.md). The app is not public yet: no
usage numbers exist to show.

## Brand Commitments

- Name written `táBaratasso`. Assistant: `Nat Promo` (also Nat).
- Yellow is the brand (#FFC20E buttons, #FFCC00 logo, ink #211A00 on yellow). What is green in WhatsApp is yellow
  here (Thiago, 28/10). Clean and light.
- Outfit is the app's face. Coin-smiley icon (apps/app/assets/images/icon.png); Nat's photo (nat.jpg).
- No frame inside a frame; never a rounded border next to a square one (Thiago, 28/10 and 11/11).
- Offer price red #D92D20 (`sale` token, 11/11). Store colour tags from the app (Mercado Livre #FFE600, Amazon #FF9900,
  Shopee #D93D1C, Magalu #0070E0).

## Evidence on Hand

App code and docs at origin/main; Play assets in C:/Users/admin/Downloads/tabaratasso-play (icon, feature graphic,
prints made from mock data). Absent, never to be invented: user counts, ratings, testimonials, press, partner logos,
support email, store link.

## Product Principles

- Only say what the app does today.
- Few taps: one tap copies the coupon and opens the store.
- Honest about money: free, no ads, the store may pay táBaratasso a commission.
- Conversation first: Nat is up front, like the chat it lives in.
