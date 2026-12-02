import { LinkButton } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SearchIcon } from "@/components/ui/icons";
import { PageHeader } from "@/components/ui/page-header";
import { getT } from "@/lib/i18n/server";

// 無いページや、ほかの人のデータを開いたとき（ページで notFound() を呼んだときも）
export default async function NotFound() {
  const { t } = await getT();
  return (
    <>
      <PageHeader title={t("notFound.title")} />
      <Card className="flex flex-col items-start gap-3">
        <span className="text-slate-400">
          <SearchIcon />
        </span>
        <p className="text-base text-slate-600">{t("notFound.body")}</p>
        <LinkButton href="/" className="mt-1">
          {t("notFound.home")}
        </LinkButton>
      </Card>
    </>
  );
}
