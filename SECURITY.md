# Security and privacy

## Scope

GovLink is a static navigation directory. Its client bundle does not send search terms, require a login, set cookies, or collect personal information. It holds the language setting and bookmarked service IDs in local storage. Clear this site’s data in the browser to remove them. The host may still process network information such as IP addresses in its standard access logs. Each official site, and GitHub for public link reports, operates under its own policies.

## Controls

- Curated HTTPS destinations are validated against exact hostnames at render time and checked in the catalog test suite. The app blocks malformed URLs, credentials, alternative ports, and query/fragment data.
- Outbound links open in a separate tab without opener access or referrer details. GovLink does not proxy destinations or embed service pages.
- No third-party runtime resources or application secrets. On a properly configured host the supplied response policy restricts script and stylesheet loading, forbids framing and form submission, and disables unneeded browser capabilities.
- Regression tests cover most citizen-facing flows, and CI runs a lockfile-backed dependency audit. These controls are not a guarantee against compromised maintainers, hosting accounts, registries, or destination sites. Do not enter sensitive information on a site whose identity you have not verified.

For broken links, use the public issue template and include no personal information. For an actual security concern, use the repository’s private vulnerability reporting if enabled; otherwise contact a maintainer privately. Do not post secrets or sensitive details in public issues.
