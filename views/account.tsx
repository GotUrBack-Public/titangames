import { PageIntro } from "@/components/StudioBlocks";
import { AccountApp, PasswordRecovery } from "@/components/AccountApp";
import { paths, ui, type Lang } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";

/* Konto-Seiten: persönlich, daher nicht für Suchmaschinen. */

export function accountMetadata(lang: Lang) {
  const t = ui[lang].account;
  return pageMetadata({
    lang,
    path: paths.account,
    title: t.title,
    description: t.intro,
    noindex: true,
    card: { eyebrow: t.title, title: ui[lang].og.accountTitle, cta: ui[lang].og.account },
  });
}

export function AccountView({ lang }: { lang: Lang }) {
  const t = ui[lang].account;
  return (
    <>
      <PageIntro title={t.title}>
        <p>{t.intro}</p>
      </PageIntro>
      <section className="bg-titan-100">
        <div className="page-x min-h-[50svh] py-14 sm:py-20">
          <AccountApp lang={lang} />
        </div>
      </section>
    </>
  );
}

export function passwordMetadata(lang: Lang) {
  const t = ui[lang].account;
  return pageMetadata({ lang, path: paths.accountPassword, title: t.recoveryTitle, description: t.recoveryIntro, noindex: true });
}

export function PasswordView({ lang }: { lang: Lang }) {
  const t = ui[lang].account;
  return (
    <>
      <PageIntro title={t.recoveryTitle} />
      <section className="bg-titan-100">
        <div className="page-x min-h-[40svh] py-14 sm:py-20">
          <PasswordRecovery lang={lang} />
        </div>
      </section>
    </>
  );
}
