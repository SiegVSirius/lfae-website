# Content & UX analysis

_Based on all page captures (`pages/*/content.md`, screenshots), interaction probes (`pages/photo-gallery/gallery-albums.json`, `global/mobile-menu.json`, `global/language-switcher.json`) and the link graph in `urls.json`._

---

## 1. Purpose, audience, value proposition, conversion goals

**Who they are:** *Life for All Europe* (LFAE) is the European public-facing ministry identity of **ACIP** (the legal entity / data controller named in the legal pages). It is a Christian ministry network (Brazilian roots — linked to Instituto Vida Para Todos and Editora Árvore da Vida) with churches in **Madrid, Lisbon, Porto, Torres Vedras (Work Center / "COE") and Kleinglattbach (Germany)**, running conferences, a missionary-training centre (**CEAPE**, since 1998), youth ("Troops and Captains"), women ("Mulheres Conectadas / Connected Woman") and teen ("Teenage House") programs.

**Stated mission:** preach "the gospel of the kingdom… in all the world" (Mt 24:14). Vision: be "an effective communication channel, spreading the pure Word of God through social media." Values: love, enthusiasm, excellence, inclusion, commitment.

**Audiences (inferred)**
1. **Existing members** across PT/ES/DE/IT — primary real users: need event dates & registration, church addresses/times, conference materials (Drive), photos, ways to give.
2. **Prospective missionaries** (CEAPE applicants) — need program details, routine, accommodation, contact.
3. **Seekers / newcomers** in Europe — need "who are you, what do you believe, where can I visit."
4. **Donors / supporters** — need trustworthy giving options.

**Value proposition (as written):** "The place to find the words that make you feel the presence of God." — emotional, but doesn't say *what* LFAE is or where.

**Conversion goals (from CTAs)**
| Goal | CTA(s) | Destination | Strength |
|---|---|---|---|
| Give | header "Donate", footer "Offers", Offers page DONATE / MB WAY / IBAN | Stripe Payment Link, manual transfer | Visible on desktop every page; **missing in mobile header/menu CTA** |
| Register for events | REGISTER (1 open event) | Google Form | Works, but only one event, off-site |
| Visit a church | "See in Google Maps" | Google Maps | No contact per church, no "plan your visit" |
| Get connected / contact | About "Contact Us" (jumps to social icons + email) | mailto `staff@…` | Promise "we will connect you with the brothers in your city" but there's no form or city picker |
| Join CEAPE | phone numbers (ES, PT), Gmail compose link | tel:/Gmail | Gmail-only link fails for non-Gmail users; subject line in Spanish on English page |
| Follow / consume content | Instagram, YouTube, Spotify | external | Repeated 3× per page |
| Immersion program | header nav "Immersion" | **External Brazilian blog** (oquetemosvistoeouvido.com.br) | Leaves the site from primary nav without warning |

---

## 2. Information architecture

**Current structure:** completely flat — 11 public pages + 1 author archive, ×2 languages. Header nav: Events · Churches · Immersion (external) · CEAPE · About Us · More ▾ (Photo Gallery, Resources) · [lang] · Donate. Footer repeats with different grouping. Mobile menu has a third ordering.

**Assessment**
- ✅ Shallow, everything reachable in 1 click; no orphan pages; no broken internal links.
- ❌ **Labels**: "Offers" for donations is a literal translation of *Ofertas/Ofertas* (church offering) — unclear to English visitors; header says "Donate", footer says "Offers" for the same page. "Immersion" gives no hint it's an English-language immersion program on another site. "Frota CODE" is meaningless to visitors and leads to "Page inaccessible".
- ❌ **Inconsistent menus**: three different nav orders/labels (desktop, mobile popup, footer).
- ❌ **"More" dropdown** hides two important content areas (Photos, Resources) that are actually among the most-used by members.
- ❌ **No "Visit / Plan your visit", no "What we believe" page** (statement of faith is buried mid-About), no news/blog, no "Get involved".
- ❌ **Dead ends**: Photo Gallery (albums 4–6 never load), Frota CODE (placeholder), author archive (empty), Events "coming soon" card with no follow/notify option, About "Contact Us" leading to icons rather than a form.
- ❌ **Language**: ES translation exists but is unreachable through the UI; PT is offered but doesn't exist — while 3 of 5 churches are in Portugal and much campaign content is in Portuguese.

## 3. Main user journeys & friction

| Journey | Current path | Friction |
|---|---|---|
| **Member registers for a conference** | Home → Events (or activity tile) → scroll past 4-slide hero → event card → REGISTER → Google Form | Hero carousel shows **outdated 2025 events** and a duplicated slide; dates only in images on some slides; no add-to-calendar, no venue/address/price/schedule; registration off-site |
| **Newcomer finds a church to visit** | Home → Churches → card list + map | Good concept; but no contact/WhatsApp per church, no photos, no "what to expect"; Germany listed but site has no German; map is slow (5 s LCP mobile) |
| **Seeker learns who LFAE is** | Home → About Us | Home hero has no explanation; About mixes welcome, mission/vision, statement of faith, contact; values differ between Home ("love, commitment and excellence") and About ("love, enthusiasm, excellence, inclusion, commitment") |
| **Prospective CEAPE missionary** | Header → CEAPE | Strongest content page (vision, routine, facilities, team, location) but 15 MB of autoloading video, no application form, no dates/duration/cost/requirements, contacts are personal phones + Gmail link |
| **Donor gives** | Donate → Offers | Clear payment options (Stripe / MB WAY / IBAN) but no explanation of what gifts fund, no trust signals (legal entity name, registration/NIF, transparency), headline grammar error ("Your support make us grow"), 15 MB hero video |
| **Member downloads conference materials** | More → Resources → tile → Google Drive folder | Works; but tiles are images (caption mismatches), Drive leaves the site, no search/filter, permissions depend on Drive sharing |
| **Member looks at photos** | More → Photo Gallery → album card → in-page grid → lightbox / "Look all in Drive" | Album cards have no titles in text; ~1,000px blank area; 3 of 6 albums broken (infinite spinner) |
| **Spanish-speaker** | Clicks ES in switcher | **Nothing happens.** Only reachable by typing `/es/` |
| **Mobile visitor wants to give** | Hamburger → "Offers" | No Donate CTA in mobile header; label "Offers" |

## 4. Content quality

**Strong content (keep / reuse)**
- About Us: mission, vision, values, full 10-point **Statement of Faith** (well written).
- CEAPE: vision & purpose with scripture, routine list, facilities, coordination roles, location — the most complete page (452 words).
- Churches: structured data (name, country, address, service time, coordinates) for 5 locations.
- Legal: thorough GDPR privacy policy (ACIP as controller, Google services, WhatsApp, children's data, rights) and terms.
- Photography and campaign artwork.

**Problems**
- **Outdated:** Events slider still promotes "Spain Conference 2025" and "Italy Conference 2025" (today: Nov 2026); Resources has "2025 – GENESIS" twice (one tile's alt says "Éxodo banner"); Valencia event (Sept 2026) shown as "Registration is Open!" though it is over.
- **Duplicated:** "European Conference 2026" slide twice; social links 3× per page; mission statement on Home and About with different wording; values listed differently.
- **Inconsistent language:** English pages contain Portuguese/Spanish campaign art and names (Mulheres Conectadas, Buscadores, Conduzidos, "Centro de Obra"), Spanish Gmail subject on English CEAPE page; ES pages keep English titles, image alts, slugs; Valencia rendered as "València – Espanya" (Catalan) on ES.
- **Grammar/translation:** "We welcome to Life For All Europe" (→ "Welcome to…"), "Your support make us grow", "War Screams" (→ "war cries", as CEAPE page says), "pHOTO gALLERY" source text, "Statement of faith" heading in all caps.
- **Missing:** who leads the ministry, contact form, per-church contacts, event details (agenda, speakers, venue, fees), CEAPE admission info, FAQ, news/testimonies, livestream schedule (YouTube is used for live streams per privacy policy), newsletter, legal entity details (NIF/registration) on donation page, Portuguese and German content.
- **Text locked in images:** event titles/dates, album names, resource names, activity labels partly → not searchable, not translatable, not accessible.
- **Thin pages:** Events 37 words, Resources 41, Offers 42, Photo Gallery 5, Frota CODE 5.

**Tone of voice:** warm, devotional, community-oriented, scripture-heavy ("brothers", "the Lord's great harvest", "last-hour worker"), sometimes insider jargon (COE, war cries, Troops and Captains, calling on the name). Bold-face emphasis on divine names is used heavily. Good fit for members; needs a gentler on-ramp for newcomers.

---

## 5. Full inventory

ES = Spanish counterpart under `/es/` (same template & structure, machine/hand-translated body; English titles & slugs). Word counts are main-content words (header/footer excluded).

| URL | Title | Template | Words (EN/ES) | Purpose | Recommendation |
|---|---|---|---|---|---|
| `/` | Life for All Europe | home | 141 / 138 | Brand intro, activity shortcuts, mission/vision, link to About | **Rewrite** — clear "who/where/what" hero, next events, church finder teaser, latest media, giving CTA |
| `/about-us/` | About Us | about | 509 / 514 | Welcome, mission/vision/values, statement of faith, social links, email | **Keep + split** — About (story, leadership, values) and separate **What we believe**; add contact form |
| `/events/` | Events | events-listing | 37 / 43 | Event slider + event cards with Google Form registration | **Rewrite** — structured event entries (date, venue, agenda, status, register, add-to-calendar), auto-archive past events |
| `/churches/` | Churches | landing (locator) | 97 / 97 | 5 church locations with address, service time, Google Maps link, map | **Keep (restructure)** — one entry per church with contact, photo, map; lightweight static map |
| `/ceape/` | CEAPE | landing / program | 452 / 452 | Missionary training centre: vision, routine, facilities, team, location, contacts | **Keep + improve** — add how to apply (form), dates/duration/costs, FAQ; compress video |
| `/offers/` | Offers | donate | 42 / 42 | Donation options: Stripe, MB WAY, SEPA IBAN | **Rewrite & rename** → **Give / Donate**; add purpose, trust info, ACIP details |
| `/resources/` | Resources | resource-library | 41 / 41 | Tiles linking to Google Drive folders (identity, war cries, hymns, Holyrics, investors, CEAPE, programs, conference materials) | **Keep + restructure** — text-based, filterable library (by type/event/year); decide which links stay public (e.g. "Investors") |
| `/photo-gallery/` | Photo Gallery | gallery | 5 / 5 | 6 albums fed from Google Drive | **Rewrite** — album pages with titles/dates, working loading, link to Drive; or merge into event pages |
| `/frota-code/` | Frota CODE | placeholder | 5 / 5 | "Page inaccessible" (internal/unfinished) | **Remove** (410 or noindex/private) — clarify what it is (open question) |
| `/privacy-policy/` | Privacy Policy​ | legal | 2002 / 2006 | GDPR privacy policy (ACIP) | **Keep, update** — fix dates, reflect new stack (forms, analytics, cookies), remove zero-width char |
| `/terms-of-service/` | Terms of Service | legal | 1377 / 1511 | Terms of use | **Keep, update** |
| `/author/ivenyyqszj66/` | LFAE-ADM | author-archive | 5 / 5 | WordPress artifact | **Remove** (410) — security/SEO |
| `/es/*` (12 pages) | (English titles) | mirrors above | see above | Spanish versions | **Keep as proper ES locale** with translated titles/slugs/alts; add **PT** (and decide on DE) |
| _(external)_ Immersion | — | — | — | English immersion program on a Brazilian blog | **Merge** — create an on-site Immersion/Programs page that explains and links out |
| _(external)_ 9 Google Forms | — | — | — | Event registrations | **Keep or replace** with on-site forms (open question) |
| _(external)_ ~35 Google Drive links | — | — | — | Resources & photo albums | **Keep** as storage, but present via on-site pages |

**Not present but needed:** Contact page/form, What we believe, Plan a visit (or per-church pages), Programs hub (Youth/Troops & Captains, Connected Woman, Teenage House, Immersion), News/Testimonies or Media (YouTube/Spotify), 404 page, cookie notice (if embeds/analytics are added).
