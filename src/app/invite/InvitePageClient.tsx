"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  goToIosAppStoreDeeplinkFromInvite,
  goToIosAppStoreHttpsFromInvite,
  isLikelyIosDevice,
  logInviteBeacon,
} from "../../lib/logInviteBeacon";

const INVITE_CODE_PATTERN = /^[a-z0-9][a-z0-9_-]{1,29}$/;
/** Never let a stuck clipboard write block the App Store. */
const CLIPBOARD_TIMEOUT_MS = 300;

function parseInviteCode(raw: string | null): string | null {
  const code = raw?.trim().toLowerCase() ?? "";
  return INVITE_CODE_PATTERN.test(code) ? code : null;
}

/** The app only prefills from this exact link format (parseInviteLinkCode in prostake-frontend). */
async function copyInviteLink(code: string): Promise<boolean> {
  if (!navigator.clipboard?.writeText) return false;
  const copied = navigator.clipboard
    .writeText(`https://prostake.gg/invite?ref=${code}`)
    .then(
      () => true,
      () => false,
    );
  const timeout = new Promise<boolean>((resolve) => {
    window.setTimeout(() => resolve(false), CLIPBOARD_TIMEOUT_MS);
  });
  return Promise.race([copied, timeout]);
}

function goToAppStore(): void {
  if (!isLikelyIosDevice() || !goToIosAppStoreDeeplinkFromInvite()) {
    goToIosAppStoreHttpsFromInvite();
  }
}

function AppleMark({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      width={26}
      height={26}
      aria-hidden
    >
      <path
        fill="currentColor"
        d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"
      />
    </svg>
  );
}

export default function InvitePageClient() {
  const inviteCode = parseInviteCode(useSearchParams().get("ref"));
  const [copied, setCopied] = useState(false);
  const viewLoggedRef = useRef(false);

  useEffect(() => {
    if (viewLoggedRef.current) return;
    viewLoggedRef.current = true;
    logInviteBeacon("invite_page_view");
  }, []);

  useEffect(() => {
    // With a code we wait for a tap: iOS only allows copying from a user gesture.
    if (inviteCode || !isLikelyIosDevice()) return;
    const timer = window.setTimeout(goToAppStore, 400);
    return () => window.clearTimeout(timer);
  }, [inviteCode]);

  const handleGetApp = async () => {
    if (inviteCode) setCopied(await copyInviteLink(inviteCode));
    goToAppStore();
  };

  return (
    <main className="invite-shell">
      <Image
        src="/prostake-wordmark.svg"
        alt="ProStake"
        width={568}
        height={100}
        className="invite-brand"
        priority
      />

      <div className="invite-ticket">
        <Image
          src="/money-stack.png"
          alt=""
          width={512}
          height={512}
          className="invite-art"
          priority
        />
        <div className="invite-offer">
          <h1 className="invite-headline">You&apos;re invited</h1>
          <p className="invite-sub">
            {inviteCode
              ? "Invited by a friend? You get $5 bonus cash once you have deposited $20."
              : "Get ProStake on your iPhone."}
          </p>
        </div>

        {inviteCode ? (
          <div className="invite-stub">
            <p className="invite-stub-label">Your invite code</p>
            <p className="invite-code">{inviteCode}</p>
          </div>
        ) : null}
      </div>

      <button
        type="button"
        onClick={() => void handleGetApp()}
        className="invite-store"
        aria-label="Download ProStake on the App Store"
      >
        <AppleMark className="shrink-0" />
        Get the app
      </button>

      {inviteCode ? (
        <>
          <a href={`prostake://invite?ref=${inviteCode}`} className="invite-open">
            I already have the app
          </a>
          <p className="invite-note" aria-live="polite">
            {copied
              ? "Invite copied. Allow paste in the app and we fill it in."
              : "If the app doesn't fill in your code, type it when you sign up."}
          </p>
        </>
      ) : null}
    </main>
  );
}
