import type { Metadata } from "next";
import { Noto_Sans_JP } from "next/font/google";
import Link from "next/link";
import { I18nBoundary } from "@/components/i18n-boundary";
import { LanguageToggle } from "@/components/language-toggle";
import { LogoutButton } from "@/components/logout-button";
import { getT } from "@/lib/i18n/server";
import { getCurrentUser } from "@/lib/session";
import "./globals.css";

const notoSansJp = Noto_Sans_JP({
  variable: "--font-noto-sans-jp",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "面接メモ整理",
  description: "面接のメモを整理するためのアプリ",
};

// すべての画面に共通の枠。上にアプリの名前と、ログインしている人の名前・ログアウトを出す
export default async function RootLayout({ children }: LayoutProps<"/">) {
  const user = await getCurrentUser();
  const { lang, t } = await getT();

  return (
    <html lang={lang} className={`${notoSansJp.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <I18nBoundary lang={lang}>
          <header className="border-b border-slate-200/80 bg-white shadow-sm">
            <div className="mx-auto flex h-16 max-w-3xl items-center justify-between gap-3 px-4 sm:px-6 lg:max-w-6xl lg:px-8">
              <Link href="/" className="flex min-w-0 items-center gap-2 font-bold text-ink">
                <span
                  aria-hidden
                  className="grid size-8 shrink-0 place-items-center rounded-control bg-primary text-sm text-white"
                >
                  i
                </span>
                <span className="truncate">面接メモ整理</span>
              </Link>
              <div className="flex shrink-0 items-center gap-2 text-sm text-slate-600">
                {user && (
                  <span className="hidden sm:inline">{t("app.hello", { name: user.name })}</span>
                )}
                <LanguageToggle />
                {user && <LogoutButton />}
              </div>
            </div>
          </header>
          <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 py-8 sm:px-6 sm:py-10 lg:max-w-6xl lg:px-8 lg:py-12">
            {children}
          </main>
        </I18nBoundary>
      </body>
    </html>
  );
}
