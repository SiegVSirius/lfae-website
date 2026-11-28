/**
 * Content schemas (Zod), framework-free: the single source of truth for the Astro content
 * collections (src/content.config.ts) and the Angular content build (scripts/build-content.ts).
 * Only images and references depend on the loader, so they are passed in:
 *  - Astro: `image()` from the schema context and `reference('churches')`;
 *  - Angular build: a relative image path and a church entry ID, resolved by the build script.
 *
 * Shape rules so Sanity can replace the file loader without template changes:
 *  - entry IDs are stable, language-neutral (`church-madrid`), never localized;
 *  - every translatable field is an object keyed by locale (`{ pt, es }`), `pt` required;
 *  - long text is Markdown (later: Portable Text), rendered by src/lib/markdown.ts;
 *  - references use entry IDs;
 *  - images live in src/assets/ and are referenced by relative path (later: Sanity assets).
 * Field descriptions are written for volunteer editors and will become Sanity help texts.
 */
import { z } from 'zod/v4';
import { eventArtCities } from './eventArtCity';
import { youtubeId } from './video';

/** Loader-specific schemas: an image field and a reference to a church entry. */
export interface SchemaHelpers<Img extends z.ZodType, Ref extends z.ZodType> {
  image: () => Img;
  churchRef: () => Ref;
}

/** Localized field. To add a locale, add one line here (e.g. `en: schema.optional()`). */
const localized = <T extends z.ZodType>(schema: T) =>
  z.object({
    pt: schema,
    es: schema.optional(),
  });

const MARKDOWN_HELP =
  'Pode usar formatação simples: "## Título", "- item de lista", "**negrito**", "[texto](endereço)". Separe parágrafos com uma linha em branco.';

const slug = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Só letras minúsculas sem acentos, números e hífenes.');

const sample = z
  .boolean()
  .default(false)
  .describe(
    'Entrada de exemplo usada durante a construção do site. Nunca aparece no site publicado. Não marque em conteúdo real.',
  );

const order = z
  .number()
  .int()
  .default(100)
  .describe('Ordem na lista (números menores aparecem primeiro). Pode deixar em branco.');

/** Optional FAQ (questions and answers), shown as an accordion. Only facts that are confirmed. */
const faq = z
  .array(z.object({ question: localized(z.string().min(1)), answer: localized(z.string().min(1)) }))
  .default([])
  .describe(`Perguntas frequentes (pergunta e resposta). Respostas: ${'Markdown simples.'}`);

/** Optional image + localized alt text (no text inside images; CLAUDE.md i18n rules). */
const imageFields = <Img extends z.ZodType>(image: () => Img) => ({
  image: image()
    .optional()
    .describe('Fotografia (sem texto na imagem; sem pessoas identificáveis sem autorização).'),
  imageAlt: localized(z.string())
    .optional()
    .describe('Descrição curta da imagem para quem não a vê. Obrigatória se houver imagem.'),
});

export const eventSchema = <Img extends z.ZodType, Ref extends z.ZodType>(
  h: SchemaHelpers<Img, Ref>,
) =>
  z.object({
    sample,
    title: localized(z.string().min(1)).describe(
      'Nome do evento, por exemplo "Conferência Europeia 2027".',
    ),
    slug: localized(slug).describe(
      'Parte final do endereço da página, por exemplo "conferencia-europeia-2027".',
    ),
    summary: localized(z.string())
      .optional()
      .describe('Uma ou duas frases que aparecem na lista de eventos.'),
    description: localized(z.string()).optional().describe(`Texto completo. ${MARKDOWN_HELP}`),
    startDate: z.coerce.date().describe('Dia em que o evento começa (AAAA-MM-DD).'),
    endDate: z.coerce
      .date()
      .optional()
      .describe(
        'Último dia do evento. Deixe em branco se dura só um dia. O evento desaparece do site depois deste dia.',
      ),
    location: localized(z.string()).describe('Cidade e país, por exemplo "Madrid, Espanha".'),
    venue: z.string().optional().describe('Nome do local e morada, se já forem conhecidos.'),
    church: h.churchRef().optional().describe('Igreja anfitriã, se houver.'),
    artwork: z
      .enum(eventArtCities)
      .optional()
      .describe(
        'Imagem-padrão da cidade, usada quando o evento não tem imagem própria (valencia, barcelona, madrid, porto, vaihingen, code). Se ficar vazio, usa a cidade da igreja anfitriã.',
      ),
    status: z
      .enum(['open', 'coming-soon', 'closed'])
      .default('coming-soon')
      .describe('Estado das inscrições: abertas, em breve ou fechadas.'),
    registrationUrl: z
      .url()
      .optional()
      .describe(
        'Endereço do formulário de inscrição (Google Forms ou outro). Só aparece com inscrições abertas.',
      ),
    ...imageFields(h.image),
  });

export const churchSchema = <Img extends z.ZodType, Ref extends z.ZodType>(
  h: SchemaHelpers<Img, Ref>,
) =>
  z.object({
    sample,
    order,
    name: localized(z.string().min(1)).describe('Nome da igreja, por exemplo "Igreja em Madrid".'),
    slug: localized(slug).describe('Parte final do endereço da página, por exemplo "madrid".'),
    city: z.string().min(1).describe('Cidade.'),
    country: localized(z.string().min(1)).describe('País, escrito em cada língua.'),
    address: z.string().min(1).describe('Morada completa, como deve aparecer no site.'),
    services: z
      .array(
        z.object({
          day: z.enum([
            'sunday',
            'monday',
            'tuesday',
            'wednesday',
            'thursday',
            'friday',
            'saturday',
          ]),
          time: z.string().regex(/^\d{2}:\d{2}$/, 'Use o formato HH:MM, por exemplo 10:30.'),
        }),
      )
      .default([])
      .describe('Dias e horas das reuniões.'),
    coordinates: z
      .object({ lat: z.number().min(-90).max(90), lng: z.number().min(-180).max(180) })
      .optional()
      .describe('Coordenadas para o mapa (copie do Google Maps).'),
    contact: z
      .object({
        name: z.string().optional(),
        phone: z.string().optional(),
        email: z.email().optional(),
      })
      .optional()
      .describe('Pessoa de contacto da igreja. Por agora fica vazio (DECISIONS §9).'),
    description: localized(z.string())
      .optional()
      .describe(`Texto opcional sobre a igreja. ${MARKDOWN_HELP}`),
    whatToExpect: localized(z.string())
      .optional()
      .describe(
        `Texto "O que esperar" para quem visita pela primeira vez. Se ficar vazio, aparece o texto geral do site. ${MARKDOWN_HELP}`,
      ),
    ...imageFields(h.image),
  });

export const programSchema = <Img extends z.ZodType, Ref extends z.ZodType>(
  h: SchemaHelpers<Img, Ref>,
) =>
  z.object({
    sample,
    order,
    title: localized(z.string().min(1)).describe('Nome do programa, por exemplo "CEAPE".'),
    slug: localized(slug).describe('Parte final do endereço, por exemplo "ceape" ou "imersao".'),
    summary: localized(z.string()).describe(
      'Uma ou duas frases para a lista de ferramentas e o menu.',
    ),
    description: localized(z.string()).optional().describe(`Texto completo. ${MARKDOWN_HELP}`),
    keyFacts: z
      .array(z.object({ label: localized(z.string()), value: localized(z.string()) }))
      .default([])
      .describe('Factos rápidos, por exemplo "Desde: 1998".'),
    externalUrl: z
      .url()
      .optional()
      .describe('Site externo do programa, se existir (por exemplo, o programa de Imersão).'),
    videoPlaceholder: z
      .boolean()
      .default(false)
      .describe(
        'Mostrar o espaço reservado para o vídeo enquanto não houver link do YouTube (videoUrl).',
      ),
    videoUrl: z
      .url()
      .refine((url) => youtubeId(url) !== null, 'Tem de ser um link de um vídeo do YouTube.')
      .optional()
      .describe(
        'Link do vídeo de apresentação no YouTube (por exemplo https://youtu.be/…). Só carrega quando o visitante carrega em «Ver vídeo».',
      ),
    contactEmail: z
      .email()
      .optional()
      .describe('Email de contacto do programa (aparece no bloco «Contacto»).'),
    faq,
    ...imageFields(h.image),
  });

export const resourceSchema = z.object({
  sample,
  order,
  title: localized(z.string().min(1)).describe('Nome do recurso, por exemplo "Hinos e letras".'),
  category: z
    .enum(['utilities', 'music', 'conferences', 'programs'])
    .describe('Grupo onde o recurso aparece.'),
  url: z.url().describe('Link para a pasta ou ficheiro (normalmente no Google Drive).'),
  year: z.number().int().optional().describe('Ano, para materiais de conferências.'),
  description: localized(z.string()).optional().describe('Frase curta sobre o conteúdo.'),
});

/** Ways to give (Give page). Payment details must be checked by the treasurer (REVIEW.md). */
export const givingSchema = z.object({
  sample,
  order,
  title: localized(z.string().min(1)).describe(
    'Nome da forma de ofertar, por exemplo "Transferência bancária".',
  ),
  description: localized(z.string())
    .optional()
    .describe('Frase curta, por exemplo "Só em Portugal".'),
  details: z
    .array(
      z.object({
        label: localized(z.string()),
        value: z.string(),
        copy: z
          .boolean()
          .default(false)
          .describe('Mostrar um botão «Copiar» (por exemplo, para o IBAN).'),
      }),
    )
    .default([])
    .describe('Dados a mostrar, por exemplo "IBAN: PT50 …". Copie exatamente.'),
  url: z.url().optional().describe('Link para pagar online (por exemplo, o link do Stripe).'),
  buttonLabel: localized(z.string()).optional().describe('Texto do botão do link, se houver.'),
});

/** Editable text pages. The entry ID is the route key it fills (e.g. `about`, `privacy`). */
export const pageSchema = z.object({
  sample,
  title: localized(z.string().min(1)).describe('Título da página.'),
  intro: localized(z.string()).optional().describe('Parágrafo de abertura, em destaque.'),
  body: localized(z.string()).optional().describe(`Texto da página. ${MARKDOWN_HELP}`),
  aside: localized(z.string())
    .optional()
    .describe(`Caixa em destaque (por exemplo, quem recebe os donativos). ${MARKDOWN_HELP}`),
  seoDescription: localized(z.string().max(155))
    .optional()
    .describe('Resumo para o Google e as redes sociais (até 155 caracteres).'),
  updatedAt: z.coerce.date().optional().describe('Data da última atualização (páginas legais).'),
  faq,
});

/**
 * Helpers for builds outside Astro (Angular content build): an image is a path relative to the
 * YAML file, a church reference is the church's entry ID. The build script resolves both.
 */
export const fileHelpers = { image: () => z.string(), churchRef: () => z.string() };
type FileHelpers = SchemaHelpers<z.ZodString, z.ZodString>;

export type EventData = z.output<ReturnType<typeof eventSchema<z.ZodString, z.ZodString>>>;
export type ChurchData = z.output<ReturnType<typeof churchSchema<z.ZodString, z.ZodString>>>;
export type ProgramData = z.output<ReturnType<typeof programSchema<z.ZodString, z.ZodString>>>;
export type ResourceData = z.output<typeof resourceSchema>;
export type GivingData = z.output<typeof givingSchema>;
export type PageData = z.output<typeof pageSchema>;

/** Schemas for the file-based (non-Astro) content build. */
export const fileSchemas = {
  events: eventSchema(fileHelpers satisfies FileHelpers),
  churches: churchSchema(fileHelpers),
  programs: programSchema(fileHelpers),
  resources: resourceSchema,
  giving: givingSchema,
  pages: pageSchema,
};

/** Collection names = folders in src/content/. */
export const collectionNames = [
  'events',
  'churches',
  'programs',
  'resources',
  'giving',
  'pages',
] as const;
export type CollectionName = (typeof collectionNames)[number];
