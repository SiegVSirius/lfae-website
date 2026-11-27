/**
 * Content collections (Phase 1: YAML files in src/content/; later: a Sanity loader).
 *
 * Shape rules so Sanity can replace the `glob` loader without template changes:
 *  - entry IDs are stable, language-neutral (`church-madrid`), never localized;
 *  - every translatable field is an object keyed by locale (`{ pt, es }`), `pt` required;
 *  - long text is plain paragraphs separated by a blank line (later: Portable Text);
 *  - references use entry IDs (`reference('churches')`).
 * Field descriptions are written for volunteer editors and will become Sanity help texts.
 */
import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/** Localized field. To add a locale, add one line here (e.g. `en: schema.optional()`). */
const localized = <T extends z.ZodType>(schema: T) =>
  z.object({
    pt: schema,
    es: schema.optional(),
  });

const slug = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Só letras minúsculas sem acentos, números e hífenes.');

const sample = z
  .boolean()
  .default(false)
  .describe('Entrada de exemplo usada durante a construção do site. Não marque em conteúdo real.');

const order = z
  .number()
  .int()
  .default(100)
  .describe('Ordem na lista (números menores aparecem primeiro). Pode deixar em branco.');

/**
 * Entry ID = file name without extension (stable, language-neutral). `generateId` is required:
 * by default the glob loader would use our localized `slug` field as the ID.
 */
const yamlFiles = (dir: string) =>
  glob({
    pattern: '**/*.{yaml,yml}',
    base: `./src/content/${dir}`,
    generateId: ({ entry }) => entry.replace(/\.ya?ml$/, ''),
  });

const events = defineCollection({
  loader: yamlFiles('events'),
  schema: z.object({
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
    description: localized(z.string())
      .optional()
      .describe('Texto completo. Separe parágrafos com uma linha em branco.'),
    startDate: z.coerce.date().describe('Dia em que o evento começa (AAAA-MM-DD).'),
    endDate: z.coerce
      .date()
      .optional()
      .describe(
        'Último dia do evento. Deixe em branco se dura só um dia. O evento desaparece do site depois deste dia.',
      ),
    location: localized(z.string()).describe('Cidade e país, por exemplo "Madrid, Espanha".'),
    venue: z.string().optional().describe('Nome do local e morada, se já forem conhecidos.'),
    church: reference('churches').optional().describe('Igreja anfitriã, se houver.'),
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
    image: z.string().optional().describe('Imagem do evento (sem texto na imagem).'),
    imageAlt: localized(z.string())
      .optional()
      .describe('Descrição curta da imagem para quem não a vê.'),
  }),
});

const churches = defineCollection({
  loader: yamlFiles('churches'),
  schema: z.object({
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
      .describe('Dias e horas dos cultos.'),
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
    description: localized(z.string()).optional().describe('Texto opcional sobre a igreja.'),
  }),
});

const programs = defineCollection({
  loader: yamlFiles('programs'),
  schema: z.object({
    sample,
    order,
    title: localized(z.string().min(1)).describe('Nome do programa, por exemplo "CEAPE".'),
    slug: localized(slug).describe('Parte final do endereço, por exemplo "ceape" ou "imersao".'),
    summary: localized(z.string()).describe(
      'Uma ou duas frases para a lista de programas e o menu.',
    ),
    description: localized(z.string())
      .optional()
      .describe('Texto completo. Separe parágrafos com uma linha em branco.'),
    keyFacts: z
      .array(z.object({ label: localized(z.string()), value: localized(z.string()) }))
      .default([])
      .describe('Factos rápidos, por exemplo "Duração: 1 ano".'),
    externalUrl: z
      .url()
      .optional()
      .describe('Site externo do programa, se existir (por exemplo, o programa de Imersão).'),
  }),
});

const resources = defineCollection({
  loader: yamlFiles('resources'),
  schema: z.object({
    sample,
    order,
    title: localized(z.string().min(1)).describe('Nome do recurso, por exemplo "Hinos e letras".'),
    category: z
      .enum(['utilities', 'music', 'conferences', 'programs'])
      .describe('Grupo onde o recurso aparece.'),
    url: z.url().describe('Link para a pasta ou ficheiro (normalmente no Google Drive).'),
    year: z.number().int().optional().describe('Ano, para materiais de conferências.'),
    description: localized(z.string()).optional().describe('Frase curta sobre o conteúdo.'),
  }),
});

/** Editable text pages. The entry ID is the route key it fills (e.g. `about`, `privacy`). */
const pages = defineCollection({
  loader: yamlFiles('pages'),
  schema: z.object({
    sample,
    title: localized(z.string().min(1)).describe('Título da página.'),
    intro: localized(z.string()).optional().describe('Parágrafo de abertura, em destaque.'),
    body: localized(z.string())
      .optional()
      .describe('Texto da página. Separe parágrafos com uma linha em branco.'),
    seoDescription: localized(z.string().max(160))
      .optional()
      .describe('Resumo para o Google e as redes sociais (até 160 caracteres).'),
    updatedAt: z.coerce.date().optional().describe('Data da última atualização (páginas legais).'),
  }),
});

export const collections = { events, churches, programs, resources, pages };
