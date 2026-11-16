# ATIKOVA — COP31 / Antalya municipal file

Independent drafts. **Not** a UNFCCC document, no document symbol, no submission filed, **no institutional endorsement**, no fund, no contract, no email sent.

## Two audiences, two documents
| Page | Audience | Language | Contains |
|---|---|---|---|
| `index.html` | everyone | EN/TR | hub — the two doors |
| `municipality.html` | Antalya Metropolitan Municipality | Turkish | trucks · bins · trips · budget · complaints · tourists; 90-day pilot; 5 indicators. **No market size, no margin, no "SaaS".** |
| `investors.html` | investors only | English | where the "$1.8bn" comes from, what it is not, corrected margin math, evidence table |

**Rule:** the investor deck is never handed to a municipality; `MUNICIPALITY_*.pdf` is never handed to an investor.

## Key documents
- `MUNICIPALITY_ONEPAGER_TR.pdf` (1 page) · `_EN` · `_FA`
- `MUNICIPALITY_PILOT_TR.pdf` — 90-day calendar, 5 indicators, roles, risks
- `MUNICIPALITY_FAQ_TR.pdf` — 12 questions / 12 answers
- `MUNICIPALITY_REBUTTAL_TR.pdf` — 60-second spoken answer after the rejection + 4 objections + banned-words table
- `INVESTOR_NOTE_MARKET_SIZING.md` — investor-only correction of the market figure

## Honesty stanza (applies to every file here)
- collection + transport = **60–70 % of system cost** (World Bank; Boskovic et al. 2016) — a cost share, not a budget
- any **15 % saving is a pilot hypothesis**, not a promise
- **no personal data**: public review text only
- placeholders `[YOUR NAME]`, `[contact]`, `[date]` are intentionally unfilled
- **no credentials of any kind** are stored in this repository

## Local preview
`python3 -m http.server 8080` in this folder, then open `http://localhost:8080/`.

## Live addresses
- **Cloudflare Pages (production):** https://atikova-cop31-municipal.pages.dev
- Municipal file: https://atikova-cop31-municipal.pages.dev/municipality
- Investor file: https://atikova-cop31-municipal.pages.dev/investors
- **GitHub Pages (mirror):** https://websites-by-ai.github.io/atikova-cop31-municipal/

Deploys are **manual** (`npx wrangler pages deploy . --project-name=atikova-cop31-municipal`); the repository is not yet linked to Pages for auto-build, and no credential is stored in this repository.
