import type { ReactNode } from "react";
import { Play } from "next/font/google";
import "./invite.css";

/** Same typeface as the app. */
const play = Play({ subsets: ["latin"], weight: ["400", "700"] });

export default function InviteLayout({ children }: { children: ReactNode }) {
  return <div className={`invite-root ${play.className}`}>{children}</div>;
}
