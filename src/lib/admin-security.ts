/** Compare fixed-length digests without leaking the passcode through string comparison timing. */
export async function verifyAdminPasscode(code: string, expected: string | undefined): Promise<boolean> {
  if (!expected || code.length < 12 || code.length > 256) return false;
  const digest = async (value: string) => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value)));
  const [a, b] = await Promise.all([digest(code), digest(expected)]);
  let difference = 0;
  for (let i = 0; i < a.length; i++) difference |= (a[i] ?? 0) ^ (b[i] ?? 0);
  return difference === 0;
}
