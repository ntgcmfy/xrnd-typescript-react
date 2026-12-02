import { AuthForm } from "@/components/auth-form";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { getT } from "@/lib/i18n/server";

export default async function LoginPage() {
  const { t } = await getT();
  return (
    <div className="mx-auto w-full max-w-sm">
      <PageHeader title={t("auth.login")} />
      <Card>
        <AuthForm mode="login" />
      </Card>
    </div>
  );
}
