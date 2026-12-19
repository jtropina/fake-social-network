"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useCallback, useMemo } from "react";
import { useIsHydrated } from "@/shared/lib/hooks";
import type { Selection } from "react-aria-components";
import { ToggleButton, ToggleButtonGroup } from "react-aria-components";
import { themes } from "./themes";

const themeOptions = [
  { id: themes.light.toLowerCase(), label: themes.light, Icon: Sun },
  { id: themes.dark.toLowerCase(), label: themes.dark, Icon: Moon },
  { id: themes.system.toLowerCase(), label: themes.system, Icon: Monitor },
] as const;

export function ThemeToggle() {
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
      aria-label={themes.groupLabel}
      selectionMode="single"
      disallowEmptySelection
      selectedKeys={selectedThemes}
      onSelectionChange={selectTheme}
      className="inline-flex gap-4 rounded-full border border-border-control bg-background-secondary p-4"
    >
      {themeOptions.map(({ id, label, Icon }) => (
        <ToggleButton
          key={id}
          id={id}
          aria-label={label}
          className="rounded-full p-8 text-text-secondary outline-accent data-focus-visible:outline-2 data-focus-visible:outline-offset-2 data-hovered:text-text-primary data-selected:bg-accent data-selected:text-text-accent"
        >
          <Icon aria-hidden className="size-icon-small" />
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  );
}
