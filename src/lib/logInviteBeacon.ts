import {
  PROSTAKE_APP_STORE_PROVIDER_TOKEN,
  PROSTAKE_IOS_APP_STORE_URL,
  getSupabaseFunctionsBaseUrl,
} from "../constants/appStore";

export type InviteBeaconStage = "invite_page_view" | "invite_app_store_redirect";

const INVITE_SOURCE = "prostake.gg/invite";

export function getIosAppStoreHttpsUrl(): string {
  const raw = PROSTAKE_IOS_APP_STORE_URL.trim();
  if (raw.startsWith("itms-apps://") || raw.startsWith("itms-appss://")) {
    const idMatch = raw.match(/id(\d+)/i);
    if (idMatch) {
      return `https://apps.apple.com/app/id${idMatch[1]}`;
    }
  }
  if (raw.startsWith("https://")) return raw;
  if (raw.startsWith("http://")) return `https://${raw.slice("http://".length)}`;
  return raw;
}

export function getIosAppStoreDeeplinkUrl(): string | null {
  const raw = PROSTAKE_IOS_APP_STORE_URL.trim();
  if (raw.startsWith("itms-apps://") || raw.startsWith("itms-appss://")) {
    return raw;
  }

  const https = getIosAppStoreHttpsUrl();
  const idMatch = https.match(/\/id(\d+)/i) ?? https.match(/id(\d+)/i);
  if (!idMatch) return null;
  return `itms-apps://apps.apple.com/app/id${idMatch[1]}`;
}

export function isLikelyIosDevice(): boolean {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent;
  if (/iPad|iPhone|iPod/i.test(ua)) return true;
  return navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
}

function buildLogUrl(stage: InviteBeaconStage): string {
  const params = new URLSearchParams({
    beacon: "1",
    stage,
    source: INVITE_SOURCE,
  });

  if (typeof window !== "undefined") {
    params.set("landing_href", window.location.href);
    const query = window.location.search;
    if (query.startsWith("?")) {
      params.set("landing_query", query.slice(1));
    } else if (query.length > 0) {
      params.set("landing_query", query);
    }
  }

  return `${getSupabaseFunctionsBaseUrl()}/ad-redirect-log?${params.toString()}`;
}

export function logInviteBeacon(stage: InviteBeaconStage): void {
  const url = buildLogUrl(stage);
  void fetch(url, {
    method: "GET",
    mode: "cors",
    redirect: "manual",
    keepalive: true,
    credentials: "omit",
  }).catch(() => {
    /* logging must not block UX */
  });
}

function withInviteCampaign(url: string): string {
  if (typeof window === "undefined") return url;
  const landing = new URLSearchParams(window.location.search);
  const ref = (landing.get("ref") ?? "none").slice(0, 30);
  const campaignToken = `invite_${ref}`.slice(0, 40);
  const separator = url.includes("?") ? "&" : "?";
  const params = new URLSearchParams({
    pt: PROSTAKE_APP_STORE_PROVIDER_TOKEN,
    ct: campaignToken,
    mt: "8",
  });
  return `${url}${separator}${params.toString()}`;
}

export function goToIosAppStoreDeeplinkFromInvite(): boolean {
  const deeplink = getIosAppStoreDeeplinkUrl();
  if (!deeplink) return false;
  logInviteBeacon("invite_app_store_redirect");
  window.location.assign(withInviteCampaign(deeplink));
  return true;
}

export function goToIosAppStoreHttpsFromInvite(): void {
  logInviteBeacon("invite_app_store_redirect");
  window.location.assign(withInviteCampaign(getIosAppStoreHttpsUrl()));
}
