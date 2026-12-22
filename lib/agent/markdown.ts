import {
  COMPANY_IDENTITY,
  FOUNDER_INFO,
  CORE_CAPABILITIES,
  VERIFIED_CASE_STUDIES,
  VERIFIED_PLATFORMS,
  ENGINEERING_APPROACH,
} from "@/constants/verifiedData";

const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://rizmec.com";

/**
 * Builds a Markdown representation of the public site so agents can read the
 * content at a fraction of the token cost of HTML. Served when a request
 * prefers `text/markdown` (see proxy.ts).
 */

function header(): string {
  return [
    `# ${COMPANY_IDENTITY.name}`,
    "",
    `> ${COMPANY_IDENTITY.headline} ${COMPANY_IDENTITY.heroDescription}`,
    "",
    `- Website: ${baseUrl}`,
    `- Location: ${COMPANY_IDENTITY.headquarters}`,
    `- Email: ${COMPANY_IDENTITY.contactEmail}`,
    `- Founder: ${FOUNDER_INFO.name} — ${FOUNDER_INFO.title}`,
  ].join("\n");
}

function servicesSection(): string {
  const lines = ["## Services", ""];
  for (const service of CORE_CAPABILITIES) {
    lines.push(`### ${service.title}`);
    lines.push(`- URL: ${baseUrl}/services/${service.slug}`);
    lines.push(`- ${service.shortDescription}`);
    lines.push("");
  }
  return lines.join("\n");
}

function workSection(): string {
  const lines = ["## Selected Work", ""];
  for (const study of VERIFIED_CASE_STUDIES) {
    lines.push(`### ${study.title} — ${study.clientName}`);
    lines.push(`- URL: ${baseUrl}/work/${study.slug}`);
    lines.push(`- Industry: ${study.industry}`);
    lines.push(`- ${study.summary}`);
    if (study.results) lines.push(`- Outcome: ${study.results}`);
    lines.push("");
  }
  return lines.join("\n");
}

function productsSection(): string {
  const lines = ["## Products & Platforms", ""];
  for (const product of VERIFIED_PLATFORMS) {
    lines.push(`### ${product.title}`);
    lines.push(`- URL: ${baseUrl}/products/${product.slug}`);
    lines.push(`- ${product.summary}`);
    lines.push("");
  }
  return lines.join("\n");
}

function footer(): string {
  return [
    "## Get in touch",
    "",
    `Start a project inquiry: ${baseUrl}/contact`,
    `Email: ${COMPANY_IDENTITY.contactEmail}`,
  ].join("\n");
}

function homeMarkdown(): string {
  return [
    header(),
    "",
    "## Engineering approach",
    "",
    ...ENGINEERING_APPROACH.map(
      (step) => `${step.step}. **${step.title}** — ${step.description}`,
    ),
    "",
    servicesSection(),
    workSection(),
    productsSection(),
    footer(),
  ].join("\n");
}

const buildPaths: Record<string, () => string> = {
  "/": homeMarkdown,
  "/index": homeMarkdown,
  "/services": () => [header(), "", servicesSection(), footer()].join("\n"),
  "/work": () => [header(), "", workSection(), footer()].join("\n"),
  "/products": () => [header(), "", productsSection(), footer()].join("\n"),
  "/contact": () =>
    [
      header(),
      "",
      "## Contact",
      "",
      `Tell us what you would like to build or improve. Include goals, constraints, or existing systems.`,
      "",
      `- Inquiry page: ${baseUrl}/contact`,
      `- Email: ${COMPANY_IDENTITY.contactEmail}`,
    ].join("\n"),
  "/about": () =>
    [
      header(),
      "",
      "## About",
      "",
      COMPANY_IDENTITY.positioning,
      "",
      COMPANY_IDENTITY.model,
      "",
      servicesSection(),
      footer(),
    ].join("\n"),
};

/**
 * Returns Markdown for a known public path, or null when the path has no
 * Markdown representation.
 */
export function getMarkdownForPath(pathname: string): string | null {
  const normalized = (pathname.replace(/\.md$/, "").replace(/\/+$/, "") || "/");
  const builder = buildPaths[normalized];
  return builder ? builder() : null;
}
