"use client";

import { useTranslations } from "next-intl";
import { useCallback, useTransition } from "react";
import { Button } from "@/shared/ui/button";
import { showToast } from "@/shared/ui/toast";

import { logIn } from "../api/session-actions";

export function LoginButton() {
  const t = useTranslations("Session");
  const [isPending, startTransition] = useTransition();

  const logInBrowser = useCallback(() => {
    startTransition(async () => {
      // A thrown error is a network failure or a server error
      await logIn().catch(() => {
        showToast({ title: t("logInError") });
      });
    });
  }, [t]);

  return (
    <Button isPending={isPending} onPress={logInBrowser}>
      {t("logIn")}
    </Button>
  );
}
