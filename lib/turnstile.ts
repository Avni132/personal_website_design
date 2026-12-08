// Cloudflare's documented "always passes" test secret. Only usable outside
// production; in production a missing TURNSTILE_SECRET_KEY must not silently
// disable the CAPTCHA.
const TEST_SECRET = "1x0000000000000000000000000000000AA";

function getSecret(): string {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (secret) return secret;
  if (process.env.NODE_ENV === "production") {
    throw new Error("TURNSTILE_SECRET_KEY is not set");
  }
  return TEST_SECRET;
}

/** Verifies a Turnstile token server-side. Returns false on any failure. */
export async function verifyTurnstile(token: string): Promise<boolean> {
  const secret = getSecret();
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ secret, response: token }),
    });
    const data = (await res.json()) as { success?: boolean };
    return data.success === true;
  } catch (error) {
    console.error("Turnstile verification request failed:", error);
    return false;
  }
}
