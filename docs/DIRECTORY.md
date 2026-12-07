# Maintaining service links

The catalog lives in `src/data/services.json`; the exact portal host allowlist is in `src/lib/catalog.ts`. A hostname in the allowlist is not proof that every page or future redirect on that host is trustworthy. Maintain the full destination path, not just the host.

1. Confirm ownership through the responsible authority’s website or an official directory. Never approve a host solely because it shares a government-looking suffix or appears in an advertisement.
2. Verify the destination page matches the specific service and area. Record a source in the PR. If it is an information page or broad directory, label it as guidance. If the service depends on a provider or issuing authority, show that scope instead of calling it national coverage.
3. Keep the link HTTPS and free of query strings, form inputs or session-specific tokens; if there is a redirect, confirm the final public destination still belongs to the authority, and prefer that canonical URL.
4. Add all five translated service names and plain aliases. Run `npm run check`; in a clean signed-out browser, check the public landing page without signing in or making payments.
5. Review issue reports before changing links. Audit the directory quarterly and after changes by a provider. This project does not continuously monitor third-party availability or guarantee that a service is offered in every state.

## Evidence for corrected mappings

| Area | Stewardship source and decision |
| --- | --- |
| Tamil Nadu municipal water charges and property tax | [Tamil Nadu Commissionerate listing](https://www.tnurbantree.tn.gov.in/) and [official FAQ](https://www.tnurbantree.tn.gov.in/faqs/) point to the urban ePay portal; Chennai is outside its scope. |
| Tamil Nadu electricity | [TNPDCL online services](https://www.tnpdcl.org/en/tnpdcl/online-services/online-sevices/) covers payment and bills. GovLink opens the provider’s landing page, not a third-party payments page. |
| Voter ID | [Election Commission of India](https://www.eci.gov.in/voters-services-portal/) names voters.eci.gov.in as its voter services portal. |
| Community certificate | [Tamil Nadu Directorate of e-Governance](https://deg.tn.gov.in/services.html) lists e-Sevai for community certificates. The shortcut is Tamil Nadu only. |
| Marriage registration | [National Portal of India State/UT directory](https://www.india.gov.in/services/state) is guidance, not one nationwide application form. |
| National Pension System | [PFRDA’s public website](https://www.pfrda.org.in/) explains the scheme and its authorized intermediaries. GovLink links to information, not a private recordkeeping login. |
