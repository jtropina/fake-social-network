"use client";

import { LogOut } from "lucide-react";
import { useTranslations } from "next-intl";
import { useCallback, useTransition } from "react";
import { Button } from "@/shared/ui/button";
import { showToast } from "@/shared/ui/toast";

import { logOut } from "../api/session-actions";

export function LogoutButton() {
  const t = useTranslations("Session");
  const [isPending, startTransition] = useTransition();

  const logOutBrowser = useCallback(() => {
    startTransition(async () => {
      // A thrown error is a network failure or a server error
      await logOut().catch(() => {
        showToast({ title: t("logOutError") });
      });
    });
  }, [t]);

  return (
    <Button
      icon={<LogOut />}
      aria-label={t("logOut")}
      isPending={isPending}
      onPress={logOutBrowser}
      className="rounded-full bg-transparent text-text-secondary data-hovered:bg-background-hover data-hovered:text-text-primary data-pressed:bg-background-hover data-pressed:text-text-primary"
    />
  );
}
