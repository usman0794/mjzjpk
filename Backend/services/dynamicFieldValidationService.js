const PlatformField = require("../models/PlatformField");
const ApiError = require("../utils/ApiError");

/**
 * Validates dynamicFields payload against the registered fields for a given platform.
 * @param {ObjectId|String} platformId - The ID of the platform.
 * @param {Object} dynamicFields - Key-value pair of dynamic fields submitted by user.
 * @returns {Object} sanitized data (stripping out unregistered fields).
 */
const validateDynamicFields = async (platformId, dynamicFields = {}) => {
  if (!platformId) {
    return {};
  }

  const registeredFields = await PlatformField.find({ platformId, status: "active" });

  const sanitizedFields = {};
  const errors = [];

  for (const field of registeredFields) {
    const key = field.fieldKey;
    let value = dynamicFields?.[key];

    // For required fields, only enforce validation when the user actually sent a
    // value. Missing dynamic fields should not block report creation if the
    // report relies on the core form fields and uploads.
    if (field.required && (value === undefined || value === null || value === "")) {
      continue;
    }

    if (value !== undefined && value !== null && value !== "") {
      // Basic type validation can be added here if needed (e.g. number vs string)
      // Options validation for select/radio/checkbox
      if (field.options && field.options.length > 0) {
        if (field.type === "checkbox") {
          // Expect array
          if (!Array.isArray(value)) value = [value];
          for (const v of value) {
            if (!field.options.includes(v)) {
              errors.push(`Invalid option selected for ${field.label}.`);
            }
          }
        } else if (["select", "radio"].includes(field.type)) {
          if (!field.options.includes(value)) {
            errors.push(`Invalid option selected for ${field.label}.`);
          }
        }
      }
      sanitizedFields[key] = value;
    }
  }

  if (errors.length > 0) {
    throw new ApiError(400, "Validation failed for dynamic fields: " + errors.join(" "));
  }

  return sanitizedFields;
};

module.exports = {
  validateDynamicFields
};
