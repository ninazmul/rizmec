import React from "react";

const baseUrl =
  process.env.NEXT_PUBLIC_APP_URL || "https://rizmec.com";

/**
 * Organization + WebSite + ProfessionalService JSON-LD structured data.
 * Tells Google exactly what RIZMEC is, what it does, and how to display it
 * in Knowledge Panels, sitelinks, and rich results.
 */
export default function JsonLd() {
  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": ["Organization", "ProfessionalService"],
    "@id": `${baseUrl}/#organization`,
    name: "RIZMEC",
    alternateName: [
      "RIZMEC Engineering",
      "RIZMEC",
      "RIZMEC Software",
      "rizmec",
    ],
    url: baseUrl,
    logo: {
      "@type": "ImageObject",
      url: `${baseUrl}/assets/images/rizmec-icon.png`,
      width: 512,
      height: 512,
    },
    image: `${baseUrl}/assets/images/rizmec-icon.png`,
    description:
      "RIZMEC is a founder-led software engineering company in Dhaka, Bangladesh. We build custom web applications, ERP and education platforms, APIs, and workflow automation.",
    slogan: "Software for the work behind your business.",
    foundingDate: "2024",
    foundingLocation: {
      "@type": "Place",
      name: "Dhaka, Bangladesh",
    },
    email: "hello@rizmec.com",
    founder: {
      "@type": "Person",
      name: "N.I. Nazmul",
      jobTitle: "Founder & Chief Architect",
      url: `${baseUrl}/p/ninazmul`,
    },
    address: {
      "@type": "PostalAddress",
      streetAddress: "Gazipur 1750",
      addressLocality: "Dhaka",
      addressRegion: "Dhaka",
      postalCode: "1750",
      addressCountry: "BD",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: 23.81,
      longitude: 90.41,
    },
    knowsLanguage: ["en", "bn", "hi"],
    contactPoint: [
      {
        "@type": "ContactPoint",
        contactType: "customer service",
        email: "hello@rizmec.com",
        url: `${baseUrl}/contact`,
        areaServed: ["BD", "AU", "IE"],
        availableLanguage: ["English", "Bengali", "Hindi"],
      },
    ],
    sameAs: [
      "https://github.com/ninazmul",
      "https://github.com/rizmec",
      "https://www.linkedin.com/company/rizmec",
      "https://x.com/rizmec_tech",
    ],
    knowsAbout: [
      "Custom Software Engineering",
      "Business Web Applications",
      "ERP and CRM Systems",
      "Education Technology",
      "Workflow Automation",
      "RAG and Workflow Automation",
      "API Development",
      "Next.js",
      "React",
      "Node.js",
      "TypeScript",
      "Python",
      "MongoDB",
      "PostgreSQL",
    ],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "RIZMEC Engineering Services",
      itemListElement: [
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "Custom Software Engineering",
            description:
              "Bespoke web applications, client portals, and administrative software built for scale.",
          },
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "Business Platforms (ERP & CRM)",
            description:
              "Unified operations platforms, quotation engines, client management, and role-based access.",
          },
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "Education Technology & Portals",
            description:
              "Student admission tracking, agent management networks, and education consultancy portals.",
          },
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "RAG & Workflow Automation",
            description:
              "RAG features and connected workflows using tools such as n8n or Make, scoped to each project.",
          },
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "API Development & System Integration",
            description:
              "Connecting ERPs, payment gateways, third-party APIs, and legacy databases.",
          },
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "Ongoing Software Maintenance",
            description:
              "Dedicated technical maintenance, security patches, backups, and iterative feature development.",
          },
        },
      ],
    },
    areaServed: [
      { "@type": "Country", name: "Bangladesh" },
      { "@type": "Country", name: "Australia" },
      { "@type": "Country", name: "Ireland" },
      {
        "@type": "GeoShape",
        name: "Worldwide",
      },
    ],
    priceRange: "$$",
  };

  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${baseUrl}/#website`,
    name: "RIZMEC",
    alternateName: "RIZMEC Engineering",
    url: baseUrl,
    publisher: {
      "@id": `${baseUrl}/#organization`,
    },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `https://www.google.com/search?q=site:rizmec.com+{search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
    inLanguage: "en-US",
  };

  const webPageSchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${baseUrl}/#webpage`,
    url: baseUrl,
    name: "RIZMEC — Custom Software & Web Applications",
    description:
      "RIZMEC builds custom web applications, business platforms, education systems, APIs, and workflow automation for clients in Bangladesh and overseas.",
    isPartOf: {
      "@id": `${baseUrl}/#website`,
    },
    about: {
      "@id": `${baseUrl}/#organization`,
    },
    publisher: {
      "@id": `${baseUrl}/#organization`,
    },
    inLanguage: "en-US",
    mainEntityOfPage: baseUrl,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(organizationSchema),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(websiteSchema),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(webPageSchema),
        }}
      />
    </>
  );
}
