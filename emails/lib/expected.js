// Tag changes against v1 that are intended. The variable gate (build.js) and npm run check treat exactly these as
// expected: anything else missing or new still fails. Keep this list short and explain every entry.
module.exports = {
  // v1's source wrapped the bundle block in this condition, but its MJML build dropped the tags, so the v1 file shows
  // the bundle to everyone. v2 puts the condition back: the block hides when the profile has no bundle_url.
  // (DECISIONS-V2.md D10, D29)
  'cart-3': { added: ["{% if person|lookup:'bundle_url' %}", '{% endif %}'], missing: [], why: 'bundle block condition put back' },
};
