import { glob } from "astro/loaders";
import { defineCollection } from "astro:content";
import { z } from 'astro/zod';
import site_config from './content/site_config.json'

export const SiteSettingsConfigSchema = z.object({
  title: z.string(),
  description: z.string().optional(),
  fallbackImage: z.string().optional(),
  ogImage: z.string().optional(),
  socialMedias: z.array(
    z.object({
      name: z.string(),
      link: z.string(),
      icon: z.string(),
    })
  ).default([]),

  sponsors: z.array(
    z.object({
      name: z.string().optional(),
      link: z.string().optional(),
      image: z.string().optional(),
      tier: z.enum([
        'Gold',
        'Silver',
        'Bronze',
        'Supporter',
        'Partner',
        'None'
      ]).default('None'),
    })
  ).default([]),
});

const settings = SiteSettingsConfigSchema.parse(site_config);

const blog = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/blog" }),
  schema:
    z.object({
      author: z.string().default(""),
      pubDatetime: z.date(),
      modDatetime: z.date().optional().nullable(),
      title: z.string(),
      language: z.enum(["EN", "DE", "FR"]).default("EN"),
      ogImage: z.string().default(settings.fallbackImage ?? ""),
      slug: z.string().optional(),
      featured: z.boolean().optional(),
      draft: z.boolean().optional(),
      tags: z.array(z.string()).default([]),
      description: z.string().optional(),
    }),
});

const buttonSchema = z
  .object({
    text: z.string().optional(),
    link: z.string().optional(),
  }).optional();

const styleSchema = z
  .object({
    alignment: z.enum(["left", "center", "right"]),
    size: z.enum(["full", "half", "third","screen"]),
    className: z.string().optional(),
    id: z.string().optional(),
  }).default({ alignment: "left", size: "full" });

export type Style = z.infer<typeof styleSchema>;

const titleStyleSchema = z
  .object({
    size: z.enum(["small", "medium", "large", "xlarge", "display"]).optional(),
    color: z.enum(["primary", "background", "accent-red", "accent-pink", "inherit"]).optional(),
    alignment: z.enum(["left", "center", "right"]).optional(),
    className: z.string().optional(),
  })
  .optional();

export type TitleStyle = z.infer<typeof titleStyleSchema>;

const heroBlockSchema = z.object({
  type: z.literal("hero"),
  title: z.string().optional(),
  subtitle: z.string().optional(),
  heroTagline: z.string().optional(),
  image: z.string().optional().default(""),
  mobileImage: z.string().optional().default(""),
  button: buttonSchema,
  style: styleSchema,
  titleStyle: titleStyleSchema,
});

const linkTagCloudBlockSchema = z.object({
  type: z.literal("tag-cloud"),
  title: z.string().optional(),
  style: styleSchema,
  tags: z
    .array(
      z.object({
        text: z.string().optional(),
        link: z.string().optional(),
        icon: z.string().optional(),
        style: styleSchema,
      })
    )
    .optional(),
});

const sectionWrapperSchema = z.object({
  type: z.literal("section"),
  header: z.string().optional(),
  body: z.string().optional(),
  style: styleSchema,
});

const imageBlockSchema = z.object({
  type: z.literal("image"),
  image: z.string().default(settings.fallbackImage ?? ""),
  size: z.enum(["small", "medium", "large"]).optional(),
  style: styleSchema,
});

const customBlockBlockSchema = z.object({
  type: z.literal("custom-block"),
  component: z.string().optional(),
  // Arbitrary props forwarded to the resolved custom component (e.g. TeamGallery's `source`).
  props: z.record(z.string(), z.any()).optional(),
  style: styleSchema,
});

const richTextBlockSchema = z.object({
  type: z.literal("rich-text"),
  content: z.string().optional(),
  style: styleSchema,
});

const formBlockSchema = z.object({
  type: z.literal("form"),
  kind: z.enum(["contact", "partner"]),
  heading: z.string(),
  intro: z.string(),
  style: styleSchema,
});

const actionButtonBlockSchema = z.object({
  type: z.literal("button"),
  style: styleSchema,
  button: buttonSchema
});

const faqBlockSchema = z.object({
  type: z.literal("faq"),
  items: z
    .array(
      z.object({
        question: z.string().optional(),
        answer: z.string().optional(),
      })
    )
    .optional(),
  style: styleSchema,
});

const postsBlockSchema = z.object({
  type: z.literal("posts"),
  sort: z.enum(["latest", "top"]).default("latest"),
  style: styleSchema,
});

const separatorBlockSchema = z.object({
  type: z.literal("separator"),
  size: z.string().optional(),
  direction: z.enum(["horizontal", "vertical"]).default("horizontal"),
  style: styleSchema,
});

const spacerBlockSchema = z.object({
  type: z.literal("spacer"),
  size: z.string().optional(),
  style: styleSchema,
});

const embedBlockSchema = z.object({
  type: z.literal("embed"),
  url: z.string().optional(),
  width: z.string().optional(),
  height: z.string().optional(),
  style: styleSchema,
});

const socialMediasBlockSchema = z.object({
  type: z.literal("social-medias"),
  style: styleSchema,
});

const highlightCardsBlockSchema = z.object({
  type: z.literal("highlight-cards"),
  items: z
    .array(
      z.object({
        title: z.string().optional(),
        image: z.string().default(""),
        link: z.string().optional(),
        buttonText: z.string().optional(),
      })
    )
    .optional(),
  style: styleSchema,
});

const testimonialsBlockSchema = z.object({
  type: z.literal("testimonials"),
  items: z
    .array(
      z.object({
        quote: z.string().optional(),
        name: z.string().optional(),
        role: z.string().optional(),
        image: z.string().default(""),
      })
    )
    .optional(),
  style: styleSchema,
});

const stepsBlockSchema = z.object({
  type: z.literal("steps"),
  items: z
    .array(
      z.object({
        title: z.string().optional(),
        description: z.string().optional(),
      })
    )
    .optional(),
  style: styleSchema,
});

// Blocks that may be placed inside a column. `columns` itself is deliberately
// absent: allowing a column layout inside a column would make both the CMS form
// and the responsive grid arbitrarily deep for very little editorial gain.
const nestedBlockSchemas = [
  heroBlockSchema,
  linkTagCloudBlockSchema,
  sectionWrapperSchema,
  imageBlockSchema,
  customBlockBlockSchema,
  richTextBlockSchema,
  formBlockSchema,
  actionButtonBlockSchema,
  faqBlockSchema,
  postsBlockSchema,
  separatorBlockSchema,
  spacerBlockSchema,
  embedBlockSchema,
  socialMediasBlockSchema,
  highlightCardsBlockSchema,
  testimonialsBlockSchema,
  stepsBlockSchema,
] as const;

const nestedBlockSchema = z.discriminatedUnion("type", [...nestedBlockSchemas]);

/**
 * Splits the page into side-by-side columns. Each column carries its own width
 * and its own list of blocks, so "three equal thirds" and "one third next to
 * two thirds" are both just different width combinations rather than separate
 * presets. Widths are fractions of the row; anything summing past 1 wraps onto
 * the next line, and on small screens the columns stack.
 */
const columnWidthSchema = z
  .enum(["1/4", "1/3", "1/2", "2/3", "3/4", "full"])
  .default("1/2");

export type ColumnWidth = z.infer<typeof columnWidthSchema>;

const columnsBlockSchema = z.object({
  type: z.literal("columns"),
  gap: z.enum(["none", "small", "medium", "large"]).default("medium"),
  verticalAlign: z.enum(["top", "center", "bottom"]).default("top"),
  columns: z
    .array(
      z.object({
        width: columnWidthSchema,
        blocks: z.array(nestedBlockSchema).default([]),
      })
    )
    .default([]),
  style: styleSchema,
});

const pageBlockSchema = z.discriminatedUnion("type", [
  ...nestedBlockSchemas,
  columnsBlockSchema,
]);

const pages = defineCollection({
  loader: glob({
    pattern: "**/*.json",
    base: "./src/content/pages",
    generateId: (options) => {
      const lang = (options.data.language as string).toLowerCase();
      const slug = options.data.slug;
      return slug ? `${lang}${slug}` : lang;
    }
  }),
  schema: z.object({
    title: z.string(),
    language: z.enum(["EN", "DE", "FR"]).default("EN"),
    slug: z.string(), // Required based on yaml
    description: z.string().optional(),
    layout: z.string().default("../layouts/PageLayout.astro"),
    blocks: z.array(pageBlockSchema).default([]),
  }),
});

export const collections = { blog, pages };



export const SiteHeaderSchema = z.object({
  logo: z.string().optional(),
  navbar: z.array(
    z.object({
      url: z.string(),
    })
  ).default([]),
  styleOverrides: z.string().optional(),
});

export const SiteFooterSchema = z.object({
  centerText: z.string().optional(),
  impressum: z.string().optional(),
  datenschutz: z.string().optional(),
  kontakt: z.string().optional(),
  additionalNavbar: z.array(
    z.object({
      label: z.string(),
      url: z.string(),
    })
  ).default([]),
  styleOverrides: z.string().optional(),
});

export const StartupLogosSchema = z.array(z.object({
  name: z.string().optional(),
  website: z.string().optional(),
  logo: z.string().default(""),
})
).default([]);

export const TeamDirectorySchema = z.array(z.object({
  title: z.string(), //Name
  position: z.string(),
  image: z.string().default(settings.fallbackImage ?? ""),
  email: z.email(),
  coffeeChatLink: z.string().default(""),
  startDate: z.coerce.date(),
  // Optional short descriptive text shown on the card (used by the Women gallery).
  // Either a single string, or a per-locale object like { "en": "...", "de": "..." }.
  caption: z
    .union([
      z.string(),
      z.object({ en: z.string().optional(), de: z.string().optional() }),
    ])
    .optional(),
})
).default([]);

/**
 * Optionaler Ankuendigungsbalken ganz oben auf jeder Seite. Alle Felder sind
 * optional: sind alle Texte leer, wird nichts gerendert.
 */
const optionalLocalizedText = z
  .object({ en: z.string().optional(), de: z.string().optional(), fr: z.string().optional() })
  .optional();

// Das CMS schreibt geleerte Felder als "" statt sie zu entfernen; "" wuerde
// z.coerce.date() zu einem Invalid Date machen, also vorher wegnormalisieren.
const optionalDate = z.preprocess(
  (value) => (value === "" || value === null ? undefined : value),
  z.coerce.date().optional()
);

export const SiteBannerSchema = z.object({
  text: optionalLocalizedText,
  link: z.string().optional(),
  linkText: optionalLocalizedText,
  showUntil: optionalDate,
  color: z
    .enum([
      "accent-red",
      "accent-pink",
      "accent-blue",
      "accent-yellow",
      "accent-green",
      "accent-orange",
    ])
    .default("accent-red"),
});
