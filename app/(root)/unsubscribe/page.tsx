import React from "react";
import { Metadata } from "next";
import UnsubscribeClient from "./UnsubscribeClient";

export const metadata: Metadata = {
  title: "Unsubscribe — RIZMEC",
  description: "Opt out of RIZMEC outreach emails.",
  robots: { index: false, follow: false },
};

export default async function UnsubscribePage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string | string[] }>;
}) {
  const params = await searchParams;
  const email =
    typeof params?.email === "string"
      ? params.email
      : Array.isArray(params?.email)
        ? params.email[0] || ""
        : "";

  return <UnsubscribeClient email={email} />;
}
