import { PageIntro } from "@/components/StudioBlocks";
import { ConfirmPanel, UnsubscribePanel } from "@/components/OptinPanel";
import { paths, ui, type Lang } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";

/* Ziel der Links aus den E-Mails der Vorregistrierung – nicht für Suchmaschinen. */

export function confirmMetadata(lang: Lang) {
  const t = ui[lang].optin;
  return pageMetadata({ lang, path: paths.confirm, title: t.confirmTitle, description: t.confirmDesc, noindex: true });
}

export function ConfirmView({ lang }: { lang: Lang }) {
  const t = ui[lang].optin;
  return (
    <>
      <PageIntro title={t.confirmTitle} />
      <section className="bg-titan-50">
        <div className="page-x min-h-[40svh] py-14 sm:py-20">
          <ConfirmPanel lang={lang} />
        </div>
      </section>
    </>
  );
}

export function unsubscribeMetadata(lang: Lang) {
  const t = ui[lang].optin;
  return pageMetadata({ lang, path: paths.unsubscribe, title: t.unsubTitle, description: t.unsubDesc, noindex: true });
}

export function UnsubscribeView({ lang }: { lang: Lang }) {
  const t = ui[lang].optin;
  return (
    <>
      <PageIntro title={t.unsubTitle} />
      <section className="bg-titan-50">
        <div className="page-x min-h-[40svh] py-14 sm:py-20">
          <UnsubscribePanel lang={lang} />
        </div>
      </section>
    </>
  );
}
