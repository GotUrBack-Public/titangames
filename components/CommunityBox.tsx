"use client";

import { useEffect, useState, type ReactNode } from "react";
import { numberLocale, ui, type Lang } from "@/lib/i18n";
import { site } from "@/lib/site";

/**
 * Community-Box oben auf der Startseite: Instagram (Follower, Beiträge) und Discord (Mitglieder, online).
 * Die Zahlen kommen von der Edge Function "social" (site.socialEndpoint) und aktualisieren sich dort
 * automatisch. Fehlen sie (noch nicht eingerichtet, Server nicht erreichbar), bleiben Link und Bild stehen.
 * Bilder liefert unser Server aus – Besucher verbinden sich erst beim Klick mit Instagram/Discord.
 */

type Stats = {
  instagram: { username: string; followers: number; posts: number; image: string | null } | null;
  discord: { name: string; invite: string; members: number; online: number; image: string | null } | null;
};

const instagramUrl =
  site.social.find((s) => s.label === "Instagram")?.url || `https://www.instagram.com/${site.community.instagram}/`;
const discordUrl = site.community.discordInvite ? `https://discord.gg/${site.community.discordInvite}` : "";
const fallbackImage = "/icon-192.png";

let request: Promise<Stats | null> | undefined;
function loadStats(): Promise<Stats | null> {
  request ??= fetch(site.socialEndpoint)
    .then((r) => (r.ok ? (r.json() as Promise<Stats>) : null))
    .catch(() => null);
  return request;
}

const imageUrl = (kind: "instagram" | "discord", hash: string | null | undefined) =>
  hash ? `${site.socialEndpoint}?img=${kind}&v=${encodeURIComponent(hash)}` : fallbackImage;

function fmt(n: number, lang: Lang) {
  return n < 100_000
    ? n.toLocaleString(numberLocale[lang])
    : new Intl.NumberFormat(numberLocale[lang], { notation: "compact", maximumFractionDigits: 1 }).format(n);
}

export function CommunityBox({ lang, className = "" }: { lang: Lang; className?: string }) {
  const t = ui[lang].community;
  const newTab = ui[lang].donate.newTab;
  // undefined = lädt noch, null = keine Zahlen verfügbar
  const [stats, setStats] = useState<Stats | null | undefined>(undefined);

  useEffect(() => {
    let alive = true;
    loadStats().then((s) => alive && setStats(s));
    return () => {
      alive = false;
    };
  }, []);

  const loading = stats === undefined;
  const ig = stats?.instagram ?? null;
  const dc = stats?.discord ?? null;
  const live = Boolean(ig || dc);

  return (
    <aside
      aria-labelledby="community-heading"
      data-community
      className={`w-full max-w-md border border-g-fg/15 bg-g-bg/85 shadow-[0_24px_60px_-32px_rgba(0,0,0,0.55)] backdrop-blur-md ${className}`}
    >
      <div className="flex items-center justify-between gap-4 border-b border-g-fg/10 px-4 py-2.5 sm:px-5">
        <h2 id="community-heading" className="meta text-g-fg">
          {t.heading}
        </h2>
        <p className={`meta inline-flex items-center gap-2 text-g-muted transition-opacity ${live ? "opacity-100" : "opacity-0"}`} aria-hidden={!live}>
          <span className="relative flex h-2 w-2" aria-hidden="true">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#3BA55D] opacity-60 motion-reduce:animate-none" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-[#3BA55D]" />
          </span>
          {t.live}
        </p>
      </div>

      <ul className="divide-y divide-g-fg/10" aria-busy={loading}>
        {/* Instagram */}
        <li>
          <Row
            href={instagramUrl}
            platform="Instagram"
            avatar={<Avatar src={imageUrl("instagram", ig?.image)} shape="round" badge="instagram" />}
            title={`@${ig?.username ?? site.community.instagram}`}
            action={t.follow}
            newTab={newTab}
          >
            {loading ? (
              <Skeleton />
            ) : ig ? (
              <>
                <Pair n={fmt(ig.followers, lang)} label={t.followers} />
                <Dot />
                <Pair n={fmt(ig.posts, lang)} label={t.posts} />
              </>
            ) : (
              t.igTeaser
            )}
          </Row>
        </li>

        {/* Discord */}
        <li>
          {discordUrl ? (
            <Row
              href={discordUrl}
              platform="Discord"
              avatar={<Avatar src={imageUrl("discord", dc?.image)} shape="squircle" badge="discord" />}
              title={dc?.name ?? t.discordName}
              action={t.join}
              newTab={newTab}
            >
              {loading ? (
                <Skeleton />
              ) : dc ? (
                <>
                  <Pair n={fmt(dc.members, lang)} label={t.members} />
                  <Dot />
                  <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                    <span className="h-2 w-2 rounded-full bg-[#3BA55D]" aria-hidden="true" />
                    <Num>{fmt(dc.online, lang)}</Num> {t.online}
                  </span>
                </>
              ) : (
                t.discordTeaser
              )}
            </Row>
          ) : (
            <Row
              platform="Discord"
              avatar={<Avatar src={fallbackImage} shape="squircle" badge="discord" />}
              title={t.discordName}
              action={t.soonButton}
              label={t.soonLabel}
            >
              <span className="whitespace-nowrap" aria-hidden="true">
                <Num>–</Num> {t.members}
              </span>
              <Dot />
              <span className="whitespace-nowrap font-semibold text-g-fg">{t.soon}</span>
            </Row>
          )}
        </li>
      </ul>
    </aside>
  );
}

/* ---------------------------------------------------------------- Bausteine */

function Row({
  href,
  platform,
  avatar,
  title,
  action,
  newTab,
  label,
  children,
}: {
  href?: string;
  platform: string;
  avatar: ReactNode;
  title: string;
  action: string;
  newTab?: string;
  /** nur für den Platzhalter ohne Link: Text für Screenreader */
  label?: string;
  children: ReactNode;
}) {
  const inner = (
    <>
      {avatar}
      <span className="min-w-0 flex-1">
        {/* Leerzeichen zwischen den Zeilen: damit Screenreader „Instagram @titan_games.de …“ getrennt vorlesen */}
        <span className="meta block text-xs text-g-muted">{platform}</span>{" "}
        <span className="block truncate font-semibold text-g-fg">{title}</span>{" "}
        <span className="mt-0.5 flex min-h-[1.375rem] flex-wrap items-center gap-x-1 text-sm text-g-muted">{children}</span>
      </span>{" "}
      <span
        className={`inline-flex min-h-[2.25rem] shrink-0 items-center px-4 text-sm font-semibold ${
          href
            ? "bg-g-accent text-g-accent-ink transition group-hover:brightness-110"
            : "border border-dashed border-g-fg/25 text-g-muted"
        }`}
      >
        {action}
        {href && newTab && <span className="sr-only"> {newTab}</span>}
      </span>
    </>
  );
  const cls = "flex items-center gap-4 px-4 py-4 sm:px-5";
  if (!href)
    return (
      <div className={cls} role="group" aria-label={label}>
        {inner}
      </div>
    );
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener"
      className={`group ${cls} transition-colors hover:bg-g-fg/[0.04] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-g-accent`}
    >
      {inner}
    </a>
  );
}

function Avatar({ src, shape, badge }: { src: string; shape: "round" | "squircle"; badge: "instagram" | "discord" }) {
  const round = shape === "round" ? "rounded-full" : "rounded-[30%]";
  return (
    <span className="relative block shrink-0">
      <span
        className={`block p-[2px] ${round}`}
        style={{
          background:
            badge === "instagram" ? "linear-gradient(45deg, #F9CE34, #EE2A7B 55%, #6228D7)" : "#5865F2",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt=""
          width={52}
          height={52}
          decoding="async"
          className={`block h-[52px] w-[52px] border-2 border-[color:var(--g-bg)] bg-[#1A1E22] object-cover ${round}`}
          onError={(e) => {
            const img = e.currentTarget;
            if (!img.src.endsWith(fallbackImage)) img.src = fallbackImage;
          }}
        />
      </span>
      <span
        className="absolute -bottom-1 -right-1 grid h-6 w-6 place-items-center rounded-full text-white ring-2 ring-[color:var(--g-bg)]"
        style={{ background: badge === "instagram" ? "#D62976" : "#5865F2" }}
        aria-hidden="true"
      >
        {badge === "instagram" ? <InstagramGlyph /> : <DiscordGlyph />}
      </span>
    </span>
  );
}

const Num = ({ children }: { children: ReactNode }) => (
  <strong className="font-semibold tabular-nums text-g-fg">{children}</strong>
);

const Pair = ({ n, label }: { n: string; label: string }) => (
  <span className="whitespace-nowrap">
    <Num>{n}</Num> {label}
  </span>
);

const Dot = () => (
  <span className="px-1 text-g-fg/30" aria-hidden="true">
    ·
  </span>
);

const Skeleton = () => (
  <span className="inline-block h-3.5 w-36 animate-pulse bg-g-fg/10 motion-reduce:animate-none" aria-hidden="true" />
);

export function InstagramGlyph({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5.5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.6" cy="6.4" r="1.2" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function DiscordGlyph({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M20.32 4.37a19.8 19.8 0 0 0-4.89-1.52.07.07 0 0 0-.08.04c-.21.38-.44.87-.61 1.25a18.27 18.27 0 0 0-5.49 0 12.64 12.64 0 0 0-.62-1.25.08.08 0 0 0-.08-.04 19.74 19.74 0 0 0-4.88 1.52.07.07 0 0 0-.03.03C.53 9.05-.32 13.58.1 18.06a.08.08 0 0 0 .03.06 19.9 19.9 0 0 0 5.99 3.03.08.08 0 0 0 .09-.03c.46-.63.87-1.3 1.22-1.99a.08.08 0 0 0-.04-.11 13.1 13.1 0 0 1-1.87-.89.08.08 0 0 1-.01-.13l.37-.29a.07.07 0 0 1 .08-.01c3.93 1.79 8.18 1.79 12.06 0a.07.07 0 0 1 .08.01l.37.29a.08.08 0 0 1-.01.13c-.6.35-1.22.65-1.87.89a.08.08 0 0 0-.04.11c.36.7.77 1.36 1.22 1.99a.08.08 0 0 0 .09.03 19.84 19.84 0 0 0 6-3.03.08.08 0 0 0 .03-.06c.5-5.18-.84-9.67-3.55-13.66a.06.06 0 0 0-.03-.03ZM8.02 15.33c-1.18 0-2.16-1.09-2.16-2.42s.96-2.42 2.16-2.42c1.21 0 2.18 1.1 2.16 2.42 0 1.33-.96 2.42-2.16 2.42Zm7.97 0c-1.18 0-2.15-1.09-2.15-2.42s.95-2.42 2.15-2.42c1.21 0 2.18 1.1 2.16 2.42 0 1.33-.95 2.42-2.16 2.42Z" />
    </svg>
  );
}
