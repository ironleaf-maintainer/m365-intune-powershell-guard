const GRACE_MS = 14 * 24 * 60 * 60 * 1000;

async function verifyGumroadLicense({ productId, licenseKey, incrementUses = false }) {
  if (!productId || !licenseKey) return { valid: false, reason: "Missing productId or licenseKey" };
  const body = new URLSearchParams({
    product_id: productId,
    license_key: licenseKey.trim(),
    increment_uses_count: incrementUses ? "true" : "false"
  });
  const res = await fetch("https://api.gumroad.com/v2/licenses/verify", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: body.toString()
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    return { valid: false, reason: data.message || "Invalid license key" };
  }
  const purchase = data.purchase || {};
  if (purchase.refunded || purchase.chargebacked || purchase.subscription_ended_at) {
    return { valid: false, reason: "License refunded or expired" };
  }
  return {
    valid: true,
    email: purchase.email || null,
    verifiedAt: Date.now(),
    graceUntil: Date.now() + GRACE_MS
  };
}

function isCachedLicenseValid(cacheObj) {
  return Boolean(cacheObj && cacheObj.valid && typeof cacheObj.graceUntil === "number" && Date.now() < cacheObj.graceUntil);
}

module.exports = { verifyGumroadLicense, isCachedLicenseValid };
