/**
 * Public profiles. Empty strings are hidden: no link is rendered and none is added to the
 * structured data. Fill in the full profile URL once the profile is live and is the one
 * you want people to land on.
 */
export const SOCIAL = {
  instagram: "https://www.instagram.com/solupair",
  linkedin: "",
} as const;

export const SOCIAL_LINKS = (
  [
    ["Instagram", SOCIAL.instagram],
    ["LinkedIn", SOCIAL.linkedin],
  ] as const
).filter(([, url]) => url);
