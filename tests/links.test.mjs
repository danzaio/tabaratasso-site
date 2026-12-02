import assert from "node:assert/strict";
import { test } from "node:test";
import { appHref, ORIGIN_PARAMS, originParams, playHref } from "../js/links.js";

test("forwards the 12 origin params and nothing else", () => {
  const all = ORIGIN_PARAMS.map((k, i) => `${k}=v${i}`).join("&");
  const href = appHref(`?${all}&email=a@b.com&foo=1`);
  const got = new URL(href);
  assert.equal(got.origin + got.pathname, "https://app.vagalume.tec.br/entrar");
  assert.deepEqual([...got.searchParams.keys()], ORIGIN_PARAMS);
  assert.equal(got.searchParams.get("email"), null);
  assert.equal(got.searchParams.get("vid"), "v10");
});

test("the README's Meta example survives as written", () => {
  const q = "?vid=v_8f3k2&utm_source=meta&utm_medium=paid_social&utm_campaign=120256299979440628&fbclid=IwAR0abc";
  assert.equal(
    appHref(q),
    "https://app.vagalume.tec.br/entrar?utm_source=meta&utm_medium=paid_social&utm_campaign=120256299979440628&fbclid=IwAR0abc&vid=v_8f3k2",
  );
});

test("no params: the plain app address", () => {
  assert.equal(appHref(""), "https://app.vagalume.tec.br/entrar");
  assert.equal(originParams("?utm_source=").toString(), "");
});

test("Play link packs the params into referrer, or stays empty while there is no listing", () => {
  const base = "https://play.google.com/store/apps/details?id=br.com.tabaratasso.app";
  const href = new URL(playHref("?utm_source=whatsapp&grp=472", base));
  assert.equal(href.searchParams.get("id"), "br.com.tabaratasso.app");
  assert.equal(href.searchParams.get("referrer"), "utm_source=whatsapp&grp=472");
  assert.equal(playHref("?utm_source=x", ""), "");
  assert.equal(playHref("", base), base);
});
