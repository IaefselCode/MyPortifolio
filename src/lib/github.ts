/**
 * Extracts a GitHub username from either a plain handle (`octocat`, `@octocat`)
 * or a GitHub profile URL (`https://github.com/octocat`).
 * Returns `null` for empty values or non-GitHub URLs (e.g. URL shorteners).
 */
export function extractGitHubUsername(value?: string | null): string | null {
  const trimmed = value?.trim();
  if (!trimmed) return null;

  if (!trimmed.includes("/") && !trimmed.includes(".")) {
    const handle = trimmed.replace(/^@+/, "");
    return /^[a-zA-Z0-9](?:[a-zA-Z0-9_-]{0,37}[a-zA-Z0-9])?$/.test(handle)
      ? handle
      : null;
  }

  const withProtocol = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;

  try {
    const url = new URL(withProtocol);
    const host = url.hostname.toLowerCase();
    if (host !== "github.com" && host !== "www.github.com") {
      return null;
    }
    const segment = url.pathname
      .split("/")
      .filter(Boolean)[0]
      ?.replace(/^@+/, "");
    if (!segment) return null;
    return /^[a-zA-Z0-9](?:[a-zA-Z0-9_-]{0,37}[a-zA-Z0-9])?$/.test(segment)
      ? segment
      : null;
  } catch {
    return null;
  }
}

interface SocialLinkLike {
  name?: string | null;
  url?: string | null;
  icon?: string | null;
}

/**
 * Resolves the active GitHub username from dashboard Contact social links first,
 * falling back to the Profile `githubUsername` field.
 */
export function resolveGitHubUsername(
  socialLinks: SocialLinkLike[],
  profileGithubUsername?: string | null,
): string | null {
  for (const link of socialLinks) {
    const isGitHub =
      link.icon?.toLowerCase() === "github" ||
      link.name?.toLowerCase() === "github";
    if (!isGitHub) continue;
    const fromLink = extractGitHubUsername(link.url);
    if (fromLink) return fromLink;
  }
  return extractGitHubUsername(profileGithubUsername);
}
