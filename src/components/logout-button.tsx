"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { useI18n } from "@/lib/i18n/provider";

export function LogoutButton() {
  const router = useRouter();
  const { t } = useI18n();

  async function onClick() {
    await authClient.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <Button variant="ghost" onClick={onClick}>
      {t("nav.logout")}
    </Button>
  );
}
