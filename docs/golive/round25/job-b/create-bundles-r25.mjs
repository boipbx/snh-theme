#!/usr/bin/env node
// Round 25 Job B: create the 13 new SNH bundles from bundles-r25.json.
// NOT RUN YET. Written because the Shopify connector in the build session was
// linked to a different store, so no store writes were made. Run it ONLY against
// the SNH store, with SNH admin app credentials.
//
// What it does, per bundle (always dry-run first):
//   1. refuses to run unless the shop name contains "Sports Nutrition Hub" (or SNH_SHOP_OK=1)
//   2. looks for a product with the same title; if a DRAFT bundle exists it completes it,
//      if an ACTIVE one exists it skips (no duplicates); otherwise productBundleCreate
//      (fixed bundle, every flavour of each component as an option, quantities from the file)
//   3. sets vendor, type, tags, description, SEO, price and compare-at on every variant
//   4. sets metafields custom.bundle_contents / custom.bundle_quantities and copies
//      custom.key_benefits / custom.how_to_use from the reference bundle's format
//   5. adds it to the collections in the file
//   6. leaves it as DRAFT. Publishing waits for the image (see --publish).
//
// Usage (env: SHOPIFY_STORE, SHOPIFY_CLIENT_ID, SHOPIFY_CLIENT_SECRET):
//   node create-bundles-r25.mjs --dry-run          # report only
//   node create-bundles-r25.mjs                    # create / complete as drafts
//   node create-bundles-r25.mjs --publish          # set ACTIVE + publish to the reference
//                                                  #   bundle's channels, only those with an image
// Afterwards run scripts/sync-bundle-links.mjs so the component pages show "Save with a bundle".
// The token is fetched with client credentials and never printed.

import { readFileSync } from 'node:fs';
const API = '2026-10';
const DRY = process.argv.includes('--dry-run');
const PUBLISH = process.argv.includes('--publish');
const { SHOPIFY_STORE: S, SHOPIFY_CLIENT_ID: ID, SHOPIFY_CLIENT_SECRET: SECRET } = process.env;
if (!S || !ID || !SECRET) { console.error('Missing SHOPIFY_STORE / SHOPIFY_CLIENT_ID / SHOPIFY_CLIENT_SECRET'); process.exit(1); }
const B = JSON.parse(readFileSync(new URL('./bundles-r25.json', import.meta.url)));

let T;
async function token() {
  const r = await fetch(`https://${S}/admin/oauth/access_token`, { method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'client_credentials', client_id: ID, client_secret: SECRET }) });
  if (!r.ok) throw new Error(`token request failed: ${r.status}`);
  return (await r.json()).access_token;
}
async function gql(query, variables = {}) {
  for (let i = 0; i < 4; i++) {
    const r = await fetch(`https://${S}/admin/api/${API}/graphql.json`, { method: 'POST',
      headers: { 'X-Shopify-Access-Token': T, 'Content-Type': 'application/json' }, body: JSON.stringify({ query, variables }) });
    if (r.status === 429 || r.status >= 500) { await new Promise((res) => setTimeout(res, 2000 * (i + 1))); continue; }
    const j = await r.json();
    if (j.errors) throw new Error(JSON.stringify(j.errors));
    return j.data;
  }
  throw new Error('Shopify API unavailable');
}
const gid = (t, id) => `gid://shopify/${t}/${id}`;
const errs = (o) => { if (o?.userErrors?.length) throw new Error(JSON.stringify(o.userErrors)); return o; };

const Q_SHOP = `{shop{name myshopifyDomain}}`;
const Q_FIND = `query($q:String!){products(first:10, query:$q){nodes{id title handle status productType mediaCount{count}}}}`;
const Q_PROD = `query($id:ID!){product(id:$id){id title options{id name optionValues{name}}}}`;
const Q_REF = `query($h:String!){productByHandle(handle:$h){id
  resourcePublications(first:20){nodes{publication{id name}}}
  kb:metafield(namespace:"custom",key:"key_benefits"){type}
  hu:metafield(namespace:"custom",key:"how_to_use"){type}}}`;
const Q_COLL = `query($h:String!){collectionByHandle(handle:$h){id}}`;
const Q_VARS = `query($id:ID!){product(id:$id){variants(first:250){nodes{id}}}}`;
const Q_OP = `query($id:ID!){productOperation(id:$id){status ... on ProductBundleOperation{product{id} userErrors{message}}}}`;
const M_CREATE = `mutation($i:ProductBundleCreateInput!){productBundleCreate(input:$i){productBundleOperation{id status} userErrors{field message}}}`;
const M_UPD = `mutation($p:ProductUpdateInput!){productUpdate(product:$p){product{id} userErrors{field message}}}`;
const M_VARS = `mutation($p:ID!,$v:[ProductVariantsBulkInput!]!){productVariantsBulkUpdate(productId:$p,variants:$v){userErrors{field message}}}`;
const M_MF = `mutation($m:[MetafieldsSetInput!]!){metafieldsSet(metafields:$m){userErrors{field message}}}`;
const M_COLL = `mutation($c:ID!,$p:[ID!]!){collectionAddProducts(id:$c,productIds:$p){userErrors{field message}}}`;
const M_PUB = `mutation($id:ID!,$i:[PublicationInput!]!){publishablePublish(id:$id,input:$i){userErrors{field message}}}`;

async function componentsInput(b) {
  const out = [];
  for (const c of b.components) {
    const p = (await gql(Q_PROD, { id: gid('Product', c.product_id) })).product;
    if (!p) throw new Error(`component missing: ${c.product_handle}`);
    // every flavour (all option values) is offered, as on the existing bundles
    out.push({ productId: p.id, quantity: c.quantity,
      optionSelections: p.options.map((o) => ({ componentOptionId: o.id, name: `${p.title} (${o.name})`, values: o.optionValues.map((v) => v.name) })) });
  }
  return out;
}

async function waitOp(id) {
  for (let i = 0; i < 30; i++) {
    const o = (await gql(Q_OP, { id })).productOperation;
    if (o.status === 'COMPLETE') { if (o.userErrors?.length) throw new Error(JSON.stringify(o.userErrors)); return o.product.id; }
    await new Promise((r) => setTimeout(r, 2000));
  }
  throw new Error('bundle operation timed out');
}

(async () => {
  T = await token();
  const shop = (await gql(Q_SHOP)).shop;
  console.log(`Shop: ${shop.name} (${shop.myshopifyDomain})`);
  if (!/sports nutrition hub|snh/i.test(shop.name) && process.env.SNH_SHOP_OK !== '1') { console.error('Not the SNH store. Stopping, nothing written.'); process.exit(2); }

  const rows = [];
  for (const b of B) {
    try {
      const found = (await gql(Q_FIND, { q: `title:"${b.title}"` })).products.nodes.filter((p) => p.title.trim().toLowerCase() === b.title.toLowerCase());
      const active = found.find((p) => p.status === 'ACTIVE');
      const draft = found.find((p) => p.status !== 'ACTIVE');
      if (active) { rows.push([b.n, b.title, 'skipped: already live', active.handle]); continue; }
      if (found.length > 1) { rows.push([b.n, b.title, `skipped: ${found.length} matching drafts, a person must choose`, '']); continue; }
      if (DRY) { rows.push([b.n, b.title, draft ? `would complete draft ${draft.handle}` : 'would create', b.handle]); continue; }

      let pid = draft?.id;
      if (!pid) {
        const r = errs((await gql(M_CREATE, { i: { title: b.title, components: await componentsInput(b) } })).productBundleCreate);
        pid = await waitOp(r.productBundleOperation.id);
      }
      errs((await gql(M_UPD, { p: { id: pid, handle: b.handle, vendor: b.vendor, productType: b.product_type, tags: b.tags,
        descriptionHtml: b.description_html, status: 'DRAFT', seo: { title: b.seo_title, description: b.seo_description } } })).productUpdate);
      const vars = (await gql(Q_VARS, { id: pid })).product.variants.nodes;
      errs((await gql(M_VARS, { p: pid, v: vars.map((v) => ({ id: v.id, price: String(b.price), compareAtPrice: String(b.compare_at_price) })) })).productVariantsBulkUpdate);

      const mf = [
        { ownerId: pid, namespace: 'custom', key: 'bundle_contents', type: 'list.product_reference', value: JSON.stringify(b.components.map((c) => gid('Product', c.product_id))) },
        { ownerId: pid, namespace: 'custom', key: 'bundle_quantities', type: 'list.number_integer', value: JSON.stringify(b.components.map((c) => c.quantity)) },
      ];
      if (b.metafields_text?.key_benefits) mf.push({ ownerId: pid, namespace: 'custom', key: 'key_benefits', type: 'multi_line_text_field', value: b.metafields_text.key_benefits });
      if (b.metafields_text?.how_to_use) mf.push({ ownerId: pid, namespace: 'custom', key: 'how_to_use', type: 'multi_line_text_field', value: b.metafields_text.how_to_use });
      errs((await gql(M_MF, { m: mf })).metafieldsSet);

      for (const h of b.collections) {
        const c = (await gql(Q_COLL, { h })).collectionByHandle;
        if (c) errs((await gql(M_COLL, { c: c.id, p: [pid] })).collectionAddProducts);
      }

      let status = 'draft (waiting for image)';
      const media = (await gql(Q_FIND, { q: `handle:${b.handle}` })).products.nodes[0]?.mediaCount?.count || 0;
      if (PUBLISH && media > 0) {
        const ref = (await gql(Q_REF, { h: b.reference_bundle })).productByHandle;
        errs((await gql(M_UPD, { p: { id: pid, status: 'ACTIVE' } })).productUpdate);
        errs((await gql(M_PUB, { id: pid, i: ref.resourcePublications.nodes.map((n) => ({ publicationId: n.publication.id })) })).publishablePublish);
        status = 'live';
      }
      rows.push([b.n, b.title, status, b.handle]);
    } catch (e) { rows.push([b.n, b.title, `error: ${e.message.slice(0, 160)}`, '']); }
  }
  console.table(rows.map(([n, title, status, handle]) => ({ n, title, status, handle })));
})();
