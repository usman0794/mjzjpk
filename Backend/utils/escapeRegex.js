// Escapes regex metacharacters so user-supplied search text is matched as a
// literal string. Prevents regex injection and ReDoS when building a RegExp
// from client input.
const escapeRegex = (value) =>
  String(value == null ? "" : value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

module.exports = escapeRegex;
