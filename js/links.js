// Every way into the app keeps the link's origin (utm_*, click ids, vid, grp), so the app records where the visit came
// from (contract: tabaratasso docs/setup/rastreamento.md, "Landing → app"; list: packages/contracts/src/origin.ts).
// The app validates the values; the page only passes the whitelisted keys along.
import { APP_URL, PLAY_URL } from "./config.js";

export const ORIGIN_PARAMS = [
  "utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content",
  "fbclid", "gclid", "gbraid", "wbraid", "ttclid", "vid", "grp",
];

/** The origin params of a query string, in contract order, empty values dropped. */
export function originParams(search) {
  const from = new URLSearchParams(search);
  const out = new URLSearchParams();
  for (const k of ORIGIN_PARAMS) {
    const v = from.get(k);
    if (v) out.set(k, v);
  }
  return out;
}

/** The web app's address with the visit's origin params added. */
export function appHref(search, base = APP_URL) {
  const url = new URL(base);
  for (const [k, v] of originParams(search)) url.searchParams.set(k, v);
  return url.href;
}

/** The Play listing with the origin params packed into `referrer` (Play Install Referrer). */
export function playHref(search, base = PLAY_URL) {
  const params = originParams(search);
  if (!base || ![...params].length) return base;
  const url = new URL(base);
  url.searchParams.set("referrer", params.toString());
  return url.href;
}

if (typeof document !== "undefined") {
  const search = location.search;
  for (const a of document.querySelectorAll("[data-app-link]")) a.href = appHref(search);
  if (PLAY_URL) {
    for (const a of document.querySelectorAll("[data-play-link]")) {
      a.href = playHref(search);
      a.hidden = false;
    }
    for (const el of document.querySelectorAll("[data-play-soon]")) el.hidden = true;
  }
}
