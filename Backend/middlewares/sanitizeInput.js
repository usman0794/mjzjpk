// Defense-in-depth against NoSQL/operator injection. Recursively removes any
// object keys that start with "$" (Mongo query operators such as $gt, $where)
// or that contain a "." (dotted-path injection), mutating objects in place so
// that Express 5's getter-based req.query is respected.
const isForbiddenKey = (key) =>
  typeof key === "string" && (key.startsWith("$") || key.includes("."));

const sanitizeValue = (value) => {
  if (Array.isArray(value)) {
    value.forEach(sanitizeValue);
    return;
  }
  if (value && typeof value === "object") {
    for (const key of Object.keys(value)) {
      if (isForbiddenKey(key)) {
        delete value[key];
        continue;
      }
      sanitizeValue(value[key]);
    }
  }
};

const sanitizeInput = (req, res, next) => {
  if (req.body) sanitizeValue(req.body);
  if (req.params) sanitizeValue(req.params);
  try {
    if (req.query) sanitizeValue(req.query);
  } catch (e) {
    // req.query may be a read-only getter in some setups; the Mongoose
    // sanitizeFilter setting is the primary safeguard in that case.
  }
  next();
};

module.exports = sanitizeInput;
