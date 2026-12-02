"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { ErrorText } from "@/components/ui/error-text";
import { useI18n } from "@/lib/i18n/provider";

// 「削除する」→ 同じ画面の中に確認を出す →「はい」で消す（ブラウザの確認のダイアログは使わない）
// onConfirm が失敗したら（例外を投げたら）、確認を出したままエラーを出す
// popup: 確認を画面の中央のポップアップで出す（まわりのレイアウトを動かさない）
export function ConfirmDelete({
  message,
  label,
  popup = false,
  onConfirm,
}: {
  message: string;
  label?: string;
  popup?: boolean;
  onConfirm: () => Promise<void>;
}) {
  const { t } = useI18n();
  const [asking, setAsking] = useState(false);
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!popup || !asking) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !pending) {
        setAsking(false);
        setFailed(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [popup, asking, pending]);

  const trigger = (
    <Button variant="danger" onClick={() => setAsking(true)}>
      {label ?? t("common.delete")}
    </Button>
  );
  if (!asking) return trigger;

  const panel = (
    <div
      role="alertdialog"
      aria-modal={popup || undefined}
      aria-label={t("common.confirmDelete")}
      className={
        popup
          ? "flex w-full max-w-sm flex-col gap-3 rounded-lg border border-red-200 bg-white p-5 shadow-lg"
          : "flex w-full flex-col gap-3 rounded-lg border border-red-200 bg-danger-soft p-4"
      }
    >
      <p className="text-sm font-semibold text-red-800">{message}</p>
      {failed && <ErrorText>{t("common.deleteFailed")}</ErrorText>}
      <div className="flex gap-2">
        <Button
          variant="danger"
          disabled={pending}
          onClick={async () => {
            setPending(true);
            setFailed(false);
            try {
              await onConfirm();
            } catch (error) {
              console.error(error);
              setFailed(true);
            } finally {
              setPending(false);
            }
          }}
        >
          {t("common.yes")}
        </Button>
        {/* 間違えて消さないように、いいえを先に選んでおく */}
        <Button
          autoFocus
          onClick={() => {
            setAsking(false);
            setFailed(false);
          }}
          disabled={pending}
        >
          {t("common.no")}
        </Button>
      </div>
    </div>
  );

  if (!popup) return panel;
  return (
    <>
      {trigger}
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4">
        {panel}
      </div>
    </>
  );
}
