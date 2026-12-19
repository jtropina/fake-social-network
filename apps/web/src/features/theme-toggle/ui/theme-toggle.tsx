"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import { useCallback, useMemo } from "react";
import { useIsHydrated } from "@/shared/lib/hooks";
import type { Selection } from "react-aria-components";
import { ToggleButton, ToggleButtonGroup } from "react-aria-components";

// Ids are next-themes themes and dictionary keys
const themeOptions = [
  { id: "light", Icon: Sun },
  { id: "dark", Icon: Moon },
  { id: "system", Icon: Monitor },
] as const;

export function ThemeToggle() {
  const t = useTranslations("ThemeToggle");
  const isHydrated = useIsHydrated();

  const { theme, setTheme } = useTheme();

  const selectedThemes = useMemo(
    () => (isHydrated && theme ? [theme] : []),
    [isHydrated, theme],
  );
  const selectTheme = useCallback(
    (keys: Selection) => {
      // multiple selection mode
      if (keys === "all" || keys.size !== 1) {
        return;
      }
      const [key] = keys;
      if (typeof key === "string") {
        setTheme(key);
      }
    },
    [setTheme],
  );

  return (
    <ToggleButtonGroup
      aria-label={t("label")}
      selectionMode="single"
      disallowEmptySelection
      selectedKeys={selectedThemes}
      onSelectionChange={selectTheme}
      className="inline-flex h-control items-center gap-4 rounded-full border border-border-control bg-background-secondary p-4"
    >
      {themeOptions.map(({ id, Icon }) => (
        <ToggleButton
          key={id}
          id={id}
          aria-label={t(id)}
          className="rounded-full p-8 text-text-secondary outline-accent data-focus-visible:outline-2 data-focus-visible:outline-offset-2 data-hovered:text-text-primary data-selected:bg-accent data-selected:text-text-accent"
        >
          <Icon aria-hidden className="size-icon-small" />
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  );
}
