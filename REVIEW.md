# REVIEW — human checks before launch (Phase 2 content)

Everything below must be checked by a person before go-live. Tick items as they are done.
Content lives in `src/content/**` (YAML; long text in Markdown) and UI text in `src/i18n/ui/*.ts`.

**Who reviews what**

- **PT (pt-PT) native speaker:** all `pt:` texts + [`src/i18n/ui/pt.ts`](src/i18n/ui/pt.ts). Owner still to name the reviewer (DECISIONS open question 5).
- **ES (es-ES) native speaker:** all `es:` texts + [`src/i18n/ui/es.ts`](src/i18n/ui/es.ts).
- **Leadership:** Statement of Faith wording, scripture quotes, mission/vision/values.
- **Treasurer:** payment details (Give).
- **ACIP (legal):** Privacy Policy and Terms.

Legend: **NEW** = text written in this phase (not on the old site) · **CHANGED** = old text corrected or reworded · **UNCLEAR** = source unclear or contradictory.

Conventions applied (DECISIONS §16): PT uses the impersonal/«você» register of Portuguese institutional sites (no «tu»; gendered forms avoided where possible); ES uses «tú». Scripture: PT = Almeida Revista e Corrigida (ARC), ES = Reina-Valera 1960 (RVR1960).

---

## Global (all pages)

Files: [`src/i18n/ui/pt.ts`](src/i18n/ui/pt.ts) · [`src/i18n/ui/es.ts`](src/i18n/ui/es.ts)

- [ ] PT and ES native review of every UI string (navigation, footer, buttons, empty states, 404, SEO titles and descriptions).
- [ ] **NEW** footer line: «Igrejas e comunidade cristã em Portugal, Espanha e Alemanha, a anunciar o evangelho do reino.» / ES equivalent.
- [ ] **NEW** site tagline (browser tab on the home page): «Igrejas e comunidade cristã na Europa» / «Iglesias y comunidad cristiana en Europa».
- [ ] **NEW** all meta descriptions (≤ 155 characters, checked by tests): `page.*.description` keys and `seoDescription` in each page file.
- [ ] **NEW** Give band on Home: «Apoie esta obra» + «A sua oferta ajuda-nos a anunciar o evangelho e a cuidar das igrejas na Europa.» and the accent word «Juntos».
- [ ] **NEW** Events empty state: «De momento não há eventos agendados» + text (DECISIONS §5 wording, translated).

## Phase 3 additions (UI strings)

- [ ] **NEW** Home: «As nossas igrejas» + «Visite-nos num domingo. Todos são bem-vindos.»; «Formação e programas»; «Recursos para as igrejas» + «Hinos e letras, identidade visual e materiais das conferências, prontos a usar.» (and ES).
- [ ] **NEW** Church pages, «O que esperar»: «Todos são bem-vindos: não é preciso inscrição. Se for a sua primeira visita e tiver alguma dúvida, escreva-nos antes de vir.» — generic for all churches; each church can get its own text (`whatToExpect` field). Confirm that no registration is needed for Sunday services.
- [ ] **NEW** Footer band: «Visite-nos num domingo» + «Temos igrejas em …» (city list generated from the churches).
- [ ] **NEW** Map placeholder: «Mapa em breve — Entretanto, use os links «Como chegar».» (until the static map in Phase 4).
- [ ] **NEW** Give: «Porquê dar?» text, the 3 FAQ answers (`give.yaml`), and the aside line «Os dados pessoais dos doadores são tratados de acordo com a nossa política de privacidade.» — treasurer / ACIP to confirm.
- [ ] **NEW** Contact form: labels, required note, error messages and the notice «Obrigado! O envio pelo site ainda não está ativo…» with the email link (until the form sends, Phase 4).
- [ ] **NEW** Filters and helpers: «Filtrar por país», «Todos os países», «Filtrar por tipo», «Todos», «N resultados», «Nesta página», «Última atualização», «Adicionar ao calendário (ficheiro .ics)», «Copiar IBAN / Copiar número» + «copiado», «Vídeo de apresentação em breve» (CEAPE), «Secções principais» (404).

## Owner changes (2026-11-27, DECISIONS §20)

- [ ] **ES wording (proposed by Claude):** Ofrendar, Herramientas / Todas las herramientas, «¿Dónde encontrarnos?», Reuniones, «CODE (Centro de la Obra de Dios en Europa)», «Únete a nosotros para disfrutar de la palabra profética y llevar a Cristo por toda Europa», «Formas de ofrendar», «Ofrendar en línea», «Inversores del Reino». Confirm.
- [ ] **Derived PT wording:** «Todas as ferramentas», «Formação e ferramentas», «Formas de ofertar», «Ofertar online», «horários das reuniões», «Apoie … com uma oferta». The «Ofertar» page text still says «donativos» in the body/FAQ/aside — keep or change?
- [ ] **New churches:** names «Igreja em Barcelona / Valência / Braga / Aveiro»; addresses exactly as given (no postal codes); Valência's address is in Xirivella. Coordinates from OpenStreetMap — **Braga is approximate** (only the street was found). The shared `city` field shows «Valencia» (local spelling) in lists, also on PT pages. Check each map.
- [ ] **CEAPE** (PT + ES): literal translation of the original English — please read once against the old page.
- [ ] **Event pictures:** Valencia (Ciudad de las Artes y las Ciencias, Diego Delso, CC BY-SA 3.0), Barcelona (Sagrada Família, Américo Toledano, CC BY-SA 4.0), Madrid (Edificio Metrópolis, Diego Delso, CC BY-SA 4.0), Porto (view from Gaia, Diego Delso, CC BY-SA 4.0), Vaihingen (Schloss Kaltenstein, Roland Knobloch, CC0). Approve or ask for others. **CODE logo file still needed.**
- [ ] «Vaihingen» = Vaihingen an der Enz (Kleinglattbach). Confirm.

## Phase 4 additions

- [ ] **CHANGED / NEW — ACIP to approve** Privacy Policy (PT + ES): §3 new bullet (contact form); §8 cookies rewritten (the old list named WordPress cookies that the new site doesn't use; now: no own cookies, analytics without cookies, Turnstile, YouTube only after a click); §13 new paragraph (Cloudflare hosting/analytics/Turnstile, Resend for form emails, OpenStreetMap maps, YouTube privacy mode). The «last updated» date was **not** changed: set it when approved.
- [ ] **NEW** Form messages: «A enviar…», «Obrigado! A sua mensagem foi enviada…», «Não foi possível enviar a mensagem…», «Não foi possível confirmar que não é um robô…», the no-JavaScript notice, «O texto é demasiado longo.», hidden field label «Deixe este campo vazio» (and ES).
- [ ] **NEW** Maps: label «Mapa com a localização das nossas igrejas: …», street map alt text, «© Colaboradores do OpenStreetMap».
- [ ] **NEW** Video: «Ver o vídeo de apresentação», «Vídeo do YouTube: só carrega quando carregar aqui.» (shown once a `videoUrl` exists).
- [ ] **Email to the team** (Worker, PT only): subject «[Site] Mensagem de <nome> (<igreja>)» and the field labels.

## Home — `/` · `/es/`

File: [`src/content/pages/home.yaml`](src/content/pages/home.yaml)

- [ ] Hero title = old tagline («The place to find the words that make you feel the presence of God»), intro = «Follow the path of God». PT uses «nos fazem sentir» (no «tu/você»); ES keeps the old site's «te hacen sentir».
- [ ] **UNCLEAR / CHANGED** values: the old Home listed «love, commitment and excellence»; the old About listed «love, enthusiasm, excellence, inclusion and commitment». The new Home uses the **About** list. Confirm the official list.
- [ ] **UNCLEAR** vision: Home said «disseminate the pure Word of God to every corner of the earth»; About said «be an effective communication channel, spreading the pure Word of God through social media». Both kept on their pages. Confirm whether one official vision should be used everywhere.
- [ ] Scripture Mt 24:14 — verify ARC / RVR1960 wording.

## About — `/sobre-nos/` · `/es/sobre-nosotros/`

File: [`src/content/pages/about.yaml`](src/content/pages/about.yaml)

- [ ] **CHANGED** ES: the old ES page was a machine translation with errors («Somos bienvenidos», «Preguense», «santoresado»…); fully retranslated from EN.
- [ ] **CHANGED** «We welcome to Life For All Europe» → «Boas-vindas à Life for All Europe» / «Te damos la bienvenida…».
- [ ] **NEW** section «A nossa rede / Nuestra red»: facts taken from the legal pages (ACIP as legal entity), the churches page and the footer partners. Confirm the partner wording («Trabalhamos em parceria com…»).
- [ ] **Leadership:** naming leaders is approved (DECISIONS §9), but **no leader is named anywhere in the source**. Send names/roles (and consent) if the page should list them.
- [ ] Scripture Mt 24:14 (mission) — the old About used a loose paraphrase; replaced by the ARC / RVR1960 verse. Confirm.

## What we believe — `/sobre-nos/cremos/` · `/es/sobre-nosotros/creencias/`

File: [`src/content/pages/beliefs.yaml`](src/content/pages/beliefs.yaml)

- [ ] **Leadership review of all 10 points** in PT and ES (theological vocabulary: «Espírito que dá vida / Espíritu vivificante», «vencedores», «arrebatar», «Corpo de Cristo»).
- [ ] **CHANGED** ES: the old ES statement was a poor machine translation («santoresado», «batizar», «Sino él mismo»); retranslated from EN.
- [ ] **UNCLEAR** point 7 (EN): «…who were begotten through His death and resurrection, ascended to heaven…» — grammatically the brothers «ascended». Translated as Christ ascending («subiu ao céu / ascendió al cielo»). Confirm.
- [ ] Bold emphasis was reduced slightly compared with the old page (only key names/terms). Confirm that's acceptable.

## Churches — `/igrejas/` · `/es/iglesias/` (+ 5 detail pages)

Files: [`src/content/churches/`](src/content/churches/)

- [ ] Addresses and service times copied from the old site — confirm each is current:
  - Madrid: Calle de los Algodonales 40, Madrid — Sunday 11:00
  - Lisboa: Rua Cruz da Carreira, 4B, 1150-119 Lisboa — Sunday 10:00 (**postal code taken from the legal pages**; confirm it applies to the church)
  - Porto: Rua Antero de Quental 1046, Porto — Sunday 10:00 (**no postal code published**; send it if wanted)
  - Torres Vedras (COE): Rua Simão 20, 2560-044 A dos Cunhados, Torres Vedras — Sunday 10:30 (full address from the CEAPE page)
  - Kleinglattbach: Adenauerstraße 16, 71665 Kleinglattbach — Sunday 10:15
- [ ] Coordinates (brief §9) — open each «Como chegar» link and confirm the pin.
- [ ] **CHANGED** names: «Church in Porto» → «Igreja no Porto» / «Iglesia en Oporto»; «Centro de Obra | Life for All Europe» → «Centro de Obra (COE) – Torres Vedras».
- [ ] **NEW** Torres Vedras description (COE is also the home of CEAPE) — from the CEAPE page.
- [ ] Per-church contacts: empty on purpose (DECISIONS §9); the page shows the general email instead.

## Events — `/eventos/` · `/es/eventos/`

File: [`src/content/events/spanish-conference-2026.yaml`](src/content/events/spanish-conference-2026.yaml)

- [ ] **Spanish Conference 2026** (Madrid, 5–7 Dec 2026, «registration coming soon») kept because it is upcoming; it disappears automatically after 7 Dec 2026 (needs a rebuild — DECISIONS §15.3). Confirm details, and add venue / registration link (Google Forms) when available.
- [ ] **CHANGED** title: old ES «CONFERENCIA DE SPANISH» → «Conferencia de España 2026»; PT «Conferência de Espanha 2026». Confirm the official name.
- [ ] Sample event (`sample-event.yaml`) is **never** in production builds (test: «no sample entries…»). Delete it once a real event exists, if preferred.

## Programs — CEAPE

File: [`src/content/programs/ceape.yaml`](src/content/programs/ceape.yaml)

- [ ] **CHANGED** ES: the old ES CEAPE page was entirely in English; translated.
- [ ] Full name: «Centro de Aperfeiçoamento para Propagação do Evangelho» (from the Terms). The EN page said «Center for the Advancement of Gospel Propagation». ES keeps the Portuguese official name with a Spanish gloss. Confirm.
- [ ] Scripture: Mt 9:37–38, Mc 16:15, Is 66:2 (old page: NIV, English) → ARC / RVR1960. **Verify each verse word-for-word.** Is 66:2 quotes only the second half of the verse.
- [ ] Closing line «A seara é grande… e então virá o fim!» — a combination of Mt 9:37 and Mt 24:14 from the old page; keep?
- [ ] Contacts as published (DECISIONS §9): Tarik +34 664 82 65 95, Josman +351 916 945 048, ceapecoe@gmail.com. **CHANGED:** the Gmail-compose link (with a Spanish subject line) is now a normal `mailto:` link.
- [ ] Routine item «Gritos de guerra espirituais» (old «Spiritual war cries») — confirm the PT/ES term used in the churches.
- [ ] «Pregação do evangelho com «Posso orar por si?»» / «¿Puedo orar por ti?» — confirm the phrase as used in each country.
- [ ] Image: COE building (see Images below).

## Programs — Immersion

File: [`src/content/programs/immersion.yaml`](src/content/programs/immersion.yaml)

- [ ] **NEW** intro and summary («programa de imersão em inglês do Instituto Vida Para Todos (IVPT)») — the old site only had a link; «IVPT» comes from the old home-button alt text and «inglês» from the link address. Confirm.
- [ ] Link kept as on the old site: https://oquetemosvistoeouvido.com.br/category/imersao/imersao-ingles/

## Resources — `/recursos/` · `/es/recursos/`

Files: [`src/content/resources/`](src/content/resources/)

- [ ] **Launch blocker (DECISIONS §12):** review Google Drive sharing for all 14 folders — especially «Investors» and «Holyrics Files». Not checked or changed here.
- [ ] **NEW** all short descriptions (one line each).
- [ ] **UNCLEAR** two folders are both titled «Conferência Europeia 2025 – Génesis» (as on the old site). The first one's banner says «Éxodo» and was uploaded in 2026 → probably a 2026 conference. Send the correct title/year.
- [ ] **UNCLEAR** «Investors / Investidores / Inversores»: purpose of the folder unknown, so no description. Confirm the title and whether it should be public.
- [ ] **CHANGED** «War Screams» → «Gritos de guerra»; «Connected Woman» → «Mulheres Conectadas» (name used on the programme's banners); «Work Center» → «Centro de Obra (COE)»; «Galatas» → «Gálatas». «Teenage House» and «Troops and Captains» kept in English as programme names — confirm.
- [ ] Categories chosen for the new site: Utilities (visual identity, war cries, investors), Music & hymns (hymns, Holyrics), Programs (CEAPE, Teenage House, Mulheres Conectadas, COE), Conferences (5). Confirm.

## Give — `/doar/` · `/es/donar/`

Files: [`src/content/pages/give.yaml`](src/content/pages/give.yaml) · [`src/content/giving/`](src/content/giving/)

- [ ] **Treasurer — verify character by character:**
  - Stripe link: https://donate.stripe.com/8wM7vp3YEa8XaDC144 (open it and check it reaches the right account)
  - MB WAY: +351 912 575 548 — Beneficiary «LFAE»
  - IBAN: PT50 0045 8700 4040 4735 3284 8 — Beneficiary «LFAE»
- [ ] **UNCLEAR** the payment cards say beneficiary «LFAE», but the legal entity is ACIP. Confirm what the bank/MB WAY actually shows as holder name.
- [ ] **CHANGED** intro grammar: «Your support make us grow» → «O seu apoio faz-nos crescer» / «Tu apoyo nos hace crecer».
- [ ] **NEW** «Porquê dar? / ¿Por qué dar?» paragraph.
- [ ] **NEW** «Quem recebe os donativos»: ACIP name and address as in the legal pages (no NIF is published, so none is added — DECISIONS §9). Add NIF/receipt info if wanted (open question 9).
- [ ] **NEW** Stripe card text «Pagamento online através do Stripe» and button «Doar online».
- [ ] Payment logos (Stripe, MB WAY, SEPA) not used — text only. Add official logos later if wanted.

## Contact — `/contacto/` · `/es/contacto/`

File: [`src/content/pages/contact.yaml`](src/content/pages/contact.yaml)

- [ ] Intro from the old About («send us a message and we will connect you with the brothers in your city»).
- [ ] **NEW** body text (visit a church; ACIP identity line).
- [ ] Contact form: Phase 4.

## Privacy Policy — `/politica-de-privacidade/` · `/es/politica-de-privacidad/`

File: [`src/content/pages/privacy.yaml`](src/content/pages/privacy.yaml)

- [ ] **ACIP approval** of the PT and ES translations (legal meaning unchanged; translated from the EN). The old ES page was English apart from its title.
- [ ] Sections that **must be updated** for the new site (not rewritten here — ACIP decides; open question 8):
  - **§6 Storage / third parties** and **§13 Third parties:** add the new processors — Cloudflare (hosting, Web Analytics), Sanity (CMS, later), the contact-form service (Phase 4).
  - **§8 Cookies:** lists WordPress/Elementor cookies (`wpEmojiSettingsSupports`, `elementor`) that **will not exist** on the new site. Replace with the real list (currently: no cookies; Cloudflare Web Analytics is cookieless).
  - **§12 Your rights:** mentions a «[Data Access/Deletion Request Form] available on our website» that does not exist. Remove the reference or create the form (Phase 4).
  - **§9 and §10** repeat the same consent paragraph — merge?
  - **§3 How we collect:** add the contact form once it exists.
- [ ] **UNCLEAR** dates: «Effective date 27/06/2025» but «Last updated 18/06/2025» (earlier than effective). The page shows «Última atualização: 18 de junho de 2025». Set the real dates when the policy is updated.
- [ ] Terminology check: «Encarregado da Proteção de Dados» / «Delegado de Protección de Datos» for «Data Protection Officer»; «responsável pelo tratamento» / «responsable del tratamiento».

## Terms of Service — `/termos-de-servico/` · `/es/terminos-de-servicio/`

File: [`src/content/pages/terms.yaml`](src/content/pages/terms.yaml)

- [ ] **ACIP approval** of PT (new translation) and ES (sections 9–15 were still in English on the old site; now translated; sections 1–8 corrected).
- [ ] **CHANGED** ES title «Condiciones de uso» → «Términos de servicio» (matches the URL and PT).
- [ ] **UNCLEAR** §5 says registration is «via the lifeforall-europe.org website» and lists cash / SumUp / transfer; registration actually happens through Google Forms (Privacy §3, DECISIONS §4), and the Give page lists Stripe / MB WAY. Align when the Terms are updated.
- [ ] **UNCLEAR** §2 mentions «image galleries» — photo albums are removed at launch (DECISIONS §8).
- [ ] Same date mismatch as the Privacy Policy.

## Images

- [x] **Used:** `src/assets/images/coe-building.jpeg` (COE building in Torres Vedras; a few people far away, seen from the side/back) on the CEAPE page and the Torres Vedras church page. Confirm it's acceptable under the photo-consent question (DECISIONS open question 4).
- [ ] **Skipped — identifiable people** (DECISIONS §8 / open question 4), decide per photo:
  - `brother_preaching_in_youth_conference_gradient_01.png` (old Home: speaker on stage, face visible)
  - `sisters_hugging_in_conference_gradient.png` (old Home: two women hugging, faces visible)
  - `coe_above_drone_photo.jpg` (drone shot: large group facing the camera, including children). The top part (building/roof only) could be cropped and used.
  - Old About/CEAPE photos not in the audit kit (youth reading devotional, European conference speaker, CEAPE transcription with minors, Book Expo van, youth around a speaker, «adolescent doing transcription», conference hugs).
- [ ] **Not available in the audit kit** (would need downloading from the old site): CEAPE accommodation photos (`accomodations_image_01–04.webp`), which may show rooms without people — a good candidate for the CEAPE page.
- [ ] Old event artwork/badges, payment logos, social and partner logos: not used (text instead).

## Other things to confirm

- [ ] Links inside long texts are written as paths (e.g. `/sobre-nos/cremos/`); if a slug changes, update these texts too (they are listed by `grep -r "](/" src/content`).
- [ ] Bible versions (DECISIONS §16): ARC (PT) and RVR1960 (ES) are under copyright with standard short-quotation permissions; confirm the church is happy with these versions (or name the one used in services).
