// Lengths of the `profiles` varchar columns. The API rejects anything longer.
export const PROFILE_FIELD_LIMITS = {
  name: 255,
  personal_id: 50,
  whatsapp: 35,
  line: 50,
  instagram: 50,
  tiktok: 50,
  linkedin: 255,
  country: 100,
} as const;

export type LimitedProfileField = keyof typeof PROFILE_FIELD_LIMITS;

// Instagram paths that are not a profile, so their first segment is not a username.
const INSTAGRAM_NON_PROFILE = new Set([
  "p",
  "reel",
  "reels",
  "stories",
  "explore",
  "tv",
  "accounts",
  "direct",
]);

/** Reduces a pasted Instagram profile link to its username; other text is only trimmed. */
export function instagramUsername(value: string): string {
  const trimmed = value.trim();
  const username =
    /^(?:https?:\/\/)?(?:[a-z0-9-]+\.)?instagram\.com\/([^/?#\s]+)/i.exec(
      trimmed,
    )?.[1];
  if (!username || INSTAGRAM_NON_PROFILE.has(username.toLowerCase()))
    return trimmed;
  return username;
}

export function profileLengthMessage(key: LimitedProfileField): string {
  const max = PROFILE_FIELD_LIMITS[key];
  return key === "instagram"
    ? `Isi dengan username Instagram, bukan tautan (maksimal ${max} karakter).`
    : `Maksimal ${max} karakter.`;
}

/** The error for a profile value longer than its column, counted in characters like varchar(n). */
export function profileLengthError(
  key: string,
  value: unknown,
): string | undefined {
  if (typeof value !== "string" || !(key in PROFILE_FIELD_LIMITS))
    return undefined;
  const field = key as LimitedProfileField;
  const text = field === "instagram" ? instagramUsername(value) : value;
  return [...text].length > PROFILE_FIELD_LIMITS[field]
    ? profileLengthMessage(field)
    : undefined;
}
