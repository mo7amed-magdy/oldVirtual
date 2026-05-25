import { createHash } from "node:crypto";

const NAMESPACE = "vt-variant-test-v1";

/**
 * Deterministic UUID for repeatable seeds and safe --clear.
 * @param {string} key e.g. "member.owner"
 */
export function stableId(key) {
  const hex = createHash("sha256").update(`${NAMESPACE}:${key}`).digest("hex").slice(0, 12);
  return `00000000-0000-4000-8000-${hex}`;
}

export const SEED_TAG = NAMESPACE;
export const SEED_VERSION = 2;
