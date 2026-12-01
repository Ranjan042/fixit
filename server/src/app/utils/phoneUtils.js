/**
 * Normalize a phone number into E.164 format.
 * Supports 10-digit Indian numbers (prefixed with +91) and E.164 numbers (+...).
 * Returns null if invalid.
 */
export const normalizePhoneNumber = (phone) => {
    if (!phone || typeof phone !== "string") return null;

    const trimmed = phone.trim();
    const digitsOnly = trimmed.replace(/\D/g, "");

    // 10-digit Indian mobile number
    if (/^[6-9]\d{9}$/.test(digitsOnly) && !trimmed.startsWith("+")) {
        return `+91${digitsOnly}`;
    }

    // E.164 format (+ followed by 10 to 15 digits)
    if (trimmed.startsWith("+") && /^\d{10,15}$/.test(digitsOnly)) {
        return `+${digitsOnly}`;
    }

    // 12-digit number starting with 91
    if (/^91[6-9]\d{9}$/.test(digitsOnly)) {
        return `+${digitsOnly}`;
    }

    return null;
};

export const isValidPhoneNumber = (phone) => normalizePhoneNumber(phone) !== null;
