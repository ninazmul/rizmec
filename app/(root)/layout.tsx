import React from "react";
import PublicHeader from "@/components/shared/PublicHeader";
import PublicFooter from "@/components/shared/PublicFooter";

export const revalidate = 60; // Dynamic ISR every 60 seconds

export default function PublicRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="site-shell flex min-h-screen flex-col selection:bg-[#D9B978] selection:text-[#09090B]">
      <div className="site-backdrop" aria-hidden="true" />
      <PublicHeader />
      <main className="flex-1">{children}</main>
      <PublicFooter />
    </div>
  );
}
