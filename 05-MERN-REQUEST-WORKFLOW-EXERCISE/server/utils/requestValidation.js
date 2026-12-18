const editableFields = ["loanType", "amount", "tenureMonths", "purpose"];
const loanTypes = new Set(["HOME", "PERSONAL", "EDUCATION", "VEHICLE"]);

function normalizeDraft(body = {}, partial = false) {
  const errors = [];
  const fields = {};

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { fields, errors: ["Request body must be an object"] };
  }

  for (const field of editableFields) {
    const present = Object.prototype.hasOwnProperty.call(body, field);
    if (!present) {
      if (!partial) {
        const label = {
          loanType: "Loan type",
          amount: "Amount",
          tenureMonths: "Tenure",
          purpose: "Purpose",
        }[field];
        errors.push(`${label} is required`);
      }
      continue;
    }

    const value = body[field];
    if (field === "loanType") {
      if (!loanTypes.has(value)) {
        errors.push("Loan type must be HOME, PERSONAL, EDUCATION or VEHICLE");
      } else {
        fields.loanType = value;
      }
    } else if (field === "amount") {
      const amount = value === "" || value === null ? NaN : Number(value);
      if (!Number.isFinite(amount) || amount < 10000 || amount > 10000000) {
        errors.push("Amount must be a number from 10000 to 10000000");
      } else {
        fields.amount = amount;
      }
    } else if (field === "tenureMonths") {
      const tenure = value === "" || value === null ? NaN : Number(value);
      if (!Number.isInteger(tenure) || tenure < 6 || tenure > 360) {
        errors.push("Tenure must be a whole number from 6 to 360");
      } else {
        fields.tenureMonths = tenure;
      }
    } else {
      if (typeof value !== "string") {
        errors.push("Purpose must be text");
        continue;
      }
      const purpose = value.trim();
      if (purpose.length < 10 || purpose.length > 200) {
        errors.push("Purpose must be between 10 and 200 characters");
      } else {
        fields.purpose = purpose;
      }
    }
  }

  return { fields, errors };
}

function validateRemarks(value, required) {
  if (required && (typeof value !== "string" || !value.trim())) {
    return { message: "Remarks are required when rejecting a request" };
  }
  if (value !== undefined && typeof value !== "string") {
    return { errors: ["Remarks must be text"] };
  }
  const remarks = typeof value === "string" ? value.trim() : "";
  if (remarks.length > 300) {
    return { errors: ["Remarks must not exceed 300 characters"] };
  }
  return { remarks };
}

module.exports = { editableFields, normalizeDraft, validateRemarks };
