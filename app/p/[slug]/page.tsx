import React from "react";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import { getTeamMemberBySlug } from "@/lib/actions/team.actions";
import { getPublishedProjectsForTeamMember } from "@/lib/actions/project.actions";
import { PortfolioPublicView } from "@/components/portfolio/PortfolioPublicView";

interface Props {
  params: Promise<{ slug: string }>;
}

export const revalidate = 30;

const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://rizmec.com";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const res = await getTeamMemberBySlug(slug);

  if (!res.success || !res.data) {
    return {
      title: { absolute: "Engineer Portfolio Not Found" },
    };
  }

  const member = res.data;
  const customTitle =
    member.seo?.customTitle ||
    `${member.name} — ${member.title} | Portfolio & Resume`;
  const description =
    member.seo?.customDescription ||
    member.tagline ||
    member.bio ||
    `Professional technical portfolio and verified engineering credentials of ${member.name}.`;

  const pageUrl = `${baseUrl}/p/${member.slug}`;
  const ogImages = member.coverImage
    ? [
        {
          url: member.coverImage,
          width: 1280,
          height: 720,
          alt: `${member.name} — ${member.title}`,
        },
        ...(member.avatar
          ? [
              {
                url: member.avatar,
                width: 800,
                height: 800,
                alt: member.name,
              },
            ]
          : []),
      ]
    : [
        {
          url: member.avatar || "/assets/images/placeholder.webp",
          width: 800,
          height: 800,
          alt: member.name,
        },
      ];

  const primarySeoImage =
    member.coverImage || member.avatar || "/assets/images/placeholder.webp";

  return {
    title: {
      absolute: customTitle,
    },
    description,
    authors: [{ name: member.name }],
    alternates: {
      canonical: pageUrl,
    },
    openGraph: {
      title: customTitle,
      description,
      type: "profile",
      url: pageUrl,
      images: ogImages,
    },
    twitter: {
      card: "summary_large_image",
      title: customTitle,
      description,
      images: [primarySeoImage],
    },
  };
}

export default async function PublicPortfolioPage({ params }: Props) {
  const { slug } = await params;
  const res = await getTeamMemberBySlug(slug);

  if (!res.success || !res.data || !res.data.published) {
    notFound();
  }

  const member = res.data;

  const projectsRes = await getPublishedProjectsForTeamMember(member._id);
  const assignedProjects = projectsRes.success ? projectsRes.data : [];

  const pageUrl = `${baseUrl}/p/${member.slug}`;
  const seoImages = [member.coverImage, member.avatar].filter(Boolean);
  const sameAs = [
    member.socialLinks?.github,
    member.socialLinks?.linkedin,
    member.socialLinks?.twitter,
    member.socialLinks?.website,
  ].filter(Boolean);

  const personSchema = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: member.name,
    jobTitle: member.title,
    description:
      member.seo?.customDescription ||
      member.tagline ||
      member.bio ||
      `Professional technical portfolio of ${member.name}.`,
    url: pageUrl,
    ...(seoImages.length > 0
      ? { image: seoImages.length === 1 ? seoImages[0] : seoImages }
      : {}),
    ...(member.location
      ? {
          homeLocation: {
            "@type": "Place",
            name: member.location,
          },
        }
      : {}),
    ...(sameAs.length > 0 ? { sameAs } : {}),
    ...(Array.isArray(member.technologies) && member.technologies.length > 0
      ? { knowsAbout: member.technologies.slice(0, 20) }
      : {}),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(personSchema).replace(/</g, "\\u003c"),
        }}
      />
      <PortfolioPublicView member={member} assignedProjects={assignedProjects} />
    </>
  );
}
