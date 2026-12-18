import type { Metadata } from "next";
import { Suspense } from "react";
import InvitePageClient from "./InvitePageClient";

export const metadata: Metadata = {
  title: "You're invited to ProStake",
  description: "Download ProStake on iPhone with your invite code.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function InviteLandingPage() {
  return (
    <Suspense fallback={<main className="invite-shell" />}>
      <InvitePageClient />
    </Suspense>
  );
}
