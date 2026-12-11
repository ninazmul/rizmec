"use client";

import React from "react";

interface ResumePrintViewProps {
  member: any;
  projects?: any[];
}

function toLines(value?: string) {
  return String(value || "")
    .split(/\n+/)
    .map((line) => line.replace(/^\s*(?:[•*-]|\d+[.)])\s*/, "").trim())
    .filter(Boolean);
}

function metricText(metric: any) {
  if (typeof metric === "string") return metric;
  if (metric?.label && metric?.value) return `${metric.label}: ${metric.value}${metric.change ? ` (${metric.change})` : ""}`;
  return String(metric?.value || metric?.label || "");
}

function selectResumeProjects(projects: any[]) {
  const ranked = [...projects].sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
  const selected: any[] = [];
  const focusAreas = [
    /\b(erp|workflow|automation|portal|registration)\b/i,
    /\b(lms|learning|course|education|student)\b/i,
    /\b(ai|rag|llm|nutrition|fitness)\b/i,
    /\b(cms|news|media|content)\b/i,
    /\b(e-?commerce|shop|store|checkout|payment)\b/i,
  ];

  for (const focus of focusAreas) {
    const match = ranked.find((project) =>
      !selected.includes(project) && focus.test(`${project.title} ${project.description || ""} ${(project.technologies || []).join(" ")}`)
    );
    if (match) selected.push(match);
  }
  for (const project of ranked) {
    if (selected.length >= 5) break;
    if (!selected.includes(project)) selected.push(project);
  }
  return selected.slice(0, 5);
}

export function ResumePrintView({ member, projects = [] }: ResumePrintViewProps) {
  const resumeProjects = selectResumeProjects(projects);
  const skillGroups = (member.skills || []).reduce((groups: Record<string, string[]>, skill: any) => {
    const category = String(skill.category || "Core Competencies").trim();
    (groups[category] ||= []).push(skill.name);
    return groups;
  }, {});
  const email = member.contactInfo?.publicEmail === false
    ? ""
    : member.contactInfo?.personalEmail || member.email;
  const contacts = [
    member.location,
    member.contactInfo?.phone || member.phone,
    email,
    member.socialLinks?.website,
    member.socialLinks?.linkedin,
    member.socialLinks?.github,
  ].filter(Boolean);

  return (
    <div className="print-resume-shell">
      <style jsx global>{`
        .print-resume-shell { display: none; }
        @page { size: letter; margin: 0.52in 0.58in; }
        @media print {
          html, body { background: #fff !important; color: #292929 !important; }
          body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          .portfolio-dossier > .no-print, canvas, .no-print, footer { display: none !important; }
          .print-resume-shell { display: block !important; width: 100% !important; color: #292929 !important; background: #fff !important; }
          .print-resume { width: 100%; margin: 0 auto; color: #292929; font-family: var(--font-inter), Arial, Helvetica, sans-serif; font-size: 9.25pt; line-height: 1.34; font-kerning: normal; font-feature-settings: "kern" 1, "liga" 1; }
          .resume-header { text-align: center; margin: 0 0 12pt; }
          .resume-name { margin: 0 0 2pt; color: #19395f; font-size: 21pt; line-height: 1.12; font-weight: 700; letter-spacing: .1pt; }
          .resume-headline { margin: 0; font-size: 10.5pt; line-height: 1.35; font-weight: 700; color: #333; }
          .resume-subline { margin: 2pt 0 0; color: #555; font-size: 9pt; font-style: italic; }
          .resume-contact { margin: 5pt 0 0; font-size: 9pt; line-height: 1.45; }
          .resume-contact a { color: #0757a6 !important; text-decoration: underline !important; overflow-wrap: anywhere; }
          .resume-contact-separator { padding: 0 5pt; color: #777; }
          .resume-section { margin: 10pt 0 0; break-inside: auto; }
          .resume-section-title { margin: 0 0 5pt; padding: 0 0 3pt; border-bottom: 1.2pt solid #24476f; color: #19395f; font-size: 10pt; line-height: 1.2; font-weight: 700; text-transform: uppercase; letter-spacing: .12pt; }
          .resume-summary { margin: 0; line-height: 1.42; }
          .resume-skill-group { margin: 0 0 2pt; line-height: 1.35; }
          .resume-skill-group strong { font-weight: 700; }
          .resume-experience-item, .resume-project-item, .resume-credential { margin: 0 0 6pt; break-inside: avoid; }
          .resume-item-heading { margin: 0; line-height: 1.35; }
          .resume-item-heading strong { font-weight: 700; }
          .resume-item-meta { color: #4d4d4d; font-style: italic; }
          .resume-item-location { margin: 0; color: #555; font-style: italic; }
          .resume-bullets { margin: 2pt 0 0 17pt; padding: 0; }
          .resume-bullets li { margin: 0 0 1.5pt; padding-left: 1pt; }
          .resume-description { margin: 2pt 0 0; }
          .resume-stack { margin: 2pt 0 0; color: #555; font-style: italic; }
          .resume-credential-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10pt 18pt; }
          .resume-credential p { margin: 0 0 2pt; }
          .resume-credential-name { font-weight: 700; }
          .resume-credential-meta { color: #555; }
          .resume-impact { margin-top: 2pt; }
          a { color: inherit; text-decoration: none; }
        }
      `}</style>

      <article className="print-resume">
        <header className="resume-header">
          <h1 className="resume-name">{member.name}</h1>
          <p className="resume-headline">
            {member.title}
            {member.technologies?.length > 0 && <> | {member.technologies.slice(0, 5).join(" · ")}</>}
          </p>
          {member.location && <p className="resume-subline">{member.location}{member.availability?.label ? ` · ${member.availability.label}` : ""}</p>}
          {contacts.length > 0 && (
            <p className="resume-contact">
              {contacts.map((contact: string, index: number) => {
                const isEmail = contact === email && email;
                const isUrl = /^https?:\/\//i.test(contact);
                return <React.Fragment key={`${contact}-${index}`}>{index > 0 && <span className="resume-contact-separator">·</span>}{isEmail ? <a href={`mailto:${contact}`}>{contact}</a> : isUrl ? <a href={contact}>{contact.replace(/^https?:\/\//i, "").replace(/\/$/, "")}</a> : contact}</React.Fragment>;
              })}
            </p>
          )}
        </header>

        {(member.bio || member.tagline) && <section className="resume-section">
          <h2 className="resume-section-title">Professional Summary</h2>
          <p className="resume-summary">{member.bio || member.tagline}</p>
        </section>}

        {(Object.keys(skillGroups).length > 0 || member.technologies?.length > 0) && <section className="resume-section">
          <h2 className="resume-section-title">Technical Skills</h2>
          {Object.entries(skillGroups).map(([category, names]) => <p className="resume-skill-group" key={category}><strong>{category}:</strong> {(names as string[]).join(", ")}</p>)}
          {member.technologies?.length > 0 && <p className="resume-skill-group"><strong>Technology Stack:</strong> {member.technologies.join(", ")}</p>}
        </section>}

        {member.experience?.length > 0 && <section className="resume-section">
          <h2 className="resume-section-title">Work Experience</h2>
          {member.experience.map((experience: any, index: number) => {
            const details = toLines(experience.description);
            return <div className="resume-experience-item" key={`${experience.company}-${index}`}>
              <p className="resume-item-heading"><strong>{experience.company}</strong><span> — </span>{experience.role} <span className="resume-item-meta">{experience.period}</span></p>
              {experience.location && <p className="resume-item-location">{experience.location}</p>}
              {details.length > 1 ? <ul className="resume-bullets">{details.map((line, lineIndex) => <li key={lineIndex}>{line}</li>)}</ul> : details.length === 1 ? <p className="resume-description">{details[0]}</p> : null}
            </div>;
          })}
        </section>}

        {resumeProjects.length > 0 && <section className="resume-section">
          <h2 className="resume-section-title">Projects</h2>
          {resumeProjects.map((project: any, index: number) => {
            const metrics = (project.metrics || []).map(metricText).filter(Boolean);
            return <div className="resume-project-item" key={`${project.title}-${index}`}>
              <p className="resume-item-heading">
                <strong>{project.title}</strong>
                {project.role && <> <span> — </span>{project.role}</>}
                {project.liveUrl && <> <span> </span><a href={project.liveUrl}>{project.liveUrl.replace(/^https?:\/\//i, "").replace(/\/$/, "")}</a></>}
              </p>
              {project.description && <p className="resume-description">{project.description}</p>}
              {metrics.length > 0 && <p className="resume-description resume-impact"><strong>Outcomes:</strong> {metrics.join(" · ")}</p>}
              {project.technologies?.length > 0 && <p className="resume-stack"><strong>Stack:</strong> {project.technologies.join(", ")}</p>}
            </div>;
          })}
        </section>}

        {(member.education?.length > 0 || member.certifications?.length > 0) && <div className="resume-section resume-credential-grid">
          {member.certifications?.length > 0 && <section>
            <h2 className="resume-section-title">Certifications</h2>
            {member.certifications.map((cert: any, index: number) => <div className="resume-credential" key={`${cert.name}-${index}`}><p><strong className="resume-credential-name">{cert.name}</strong>{cert.credentialUrl && <> — <a href={cert.credentialUrl}>Verify</a></>}</p><p className="resume-credential-meta">{[cert.issuer, cert.year].filter(Boolean).join(" · ")}</p></div>)}
          </section>}
          {member.education?.length > 0 && <section>
            <h2 className="resume-section-title">Education</h2>
            {member.education.map((education: any, index: number) => <div className="resume-credential" key={`${education.institution}-${index}`}><p className="resume-credential-name">{education.institution}</p><p>{education.degree}</p><p className="resume-credential-meta">{education.year}</p></div>)}
          </section>}
        </div>}

        {member.languages?.length > 0 && <section className="resume-section">
          <h2 className="resume-section-title">Languages</h2>
          <p>{member.languages.map((language: any) => typeof language === "string" ? language : `${language.name}${language.proficiency ? ` (${language.proficiency})` : ""}`).join(" · ")}</p>
        </section>}
      </article>
    </div>
  );
}
