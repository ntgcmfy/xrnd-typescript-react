import { LinkButton } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SearchIcon } from "@/components/ui/icons";
import { PageHeader } from "@/components/ui/page-header";

// 無いページや、ほかの人のデータを開いたとき（ページで notFound() を呼んだときも）
export default function NotFound() {
  return (
    <>
      <PageHeader title="見つかりません" />
      <Card className="flex flex-col items-start gap-3">
        <span className="text-slate-400">
          <SearchIcon />
        </span>
        <p className="text-base text-slate-600">消されたか、ほかの人のものか、URL が違います。</p>
        <LinkButton href="/" className="mt-1">
          トップページへ
        </LinkButton>
      </Card>
    </>
  );
}
