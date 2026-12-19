"use client";

import { Check, ChevronDown, Languages } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useCallback, useOptimistic, useState, useTransition } from "react";
import type { Key } from "react-aria-components";
import {
  Button,
  ListBox,
  ListBoxItem,
  Popover,
  Select,
  SelectValue,
} from "react-aria-components";
import { isLocale, LOCALES } from "@/shared/i18n";
import { cn } from "@/shared/lib/style";
import { ErrorMessage } from "@/shared/ui/error-message";
import { Spinner } from "@/shared/ui/spinner";

import { setLocale } from "../api/set-locale";
import { LOCALE_NAMES } from "../config/locale-names";

export function LocaleSelect() {
  const t = useTranslations("LocaleSelect");
  const locale = useLocale();
  // Shows the chosen language until the page re-renders in it
  const [shownLocale, setShownLocale] = useOptimistic(locale);
  const [isPending, startTransition] = useTransition();
  const [hasError, setHasError] = useState(false);

  const selectLocale = useCallback(
    (key: Key | null) => {
      if (!isLocale(key) || key === shownLocale || isPending) {
        return;
      }
      setHasError(false);
      startTransition(async () => {
        setShownLocale(key);
        try {
          const result = await setLocale(key);
          setHasError(!result.ok);
        } catch {
          // Network failure or server error
          setHasError(true);
        }
      });
    },
    [shownLocale, isPending, setShownLocale],
  );

  return (
    <div className="flex flex-col items-end gap-4">
      <Select
        aria-label={t("label")}
        value={shownLocale}
        onChange={selectLocale}
      >
        <Button className="inline-flex h-control items-center gap-8 rounded-full border border-border-control bg-background-secondary px-12 text-sm text-text-secondary outline-accent data-focus-visible:outline-2 data-focus-visible:outline-offset-2 data-hovered:text-text-primary data-pressed:text-text-primary">
          {isPending ? (
            <Spinner />
          ) : (
            <Languages aria-hidden className="size-icon-small" />
          )}
          <SelectValue lang={shownLocale}>
            {() => LOCALE_NAMES[shownLocale]}
          </SelectValue>
          <ChevronDown aria-hidden className="size-icon-small" />
        </Button>
        <Popover
          placement="bottom end"
          className="min-w-(--trigger-width) rounded-control border border-border-control bg-background-secondary p-4"
        >
          <ListBox className="outline-none">
            {LOCALES.map((option) => (
              <ListBoxItem
                key={option}
                id={option}
                lang={option}
                textValue={LOCALE_NAMES[option]}
                className="flex cursor-default items-center justify-between gap-16 rounded-control px-12 py-8 text-sm text-text-primary outline-accent data-focus-visible:outline-2 data-focused:bg-background-primary data-selected:font-semibold"
              >
                {({ isSelected }) => (
                  <>
                    {LOCALE_NAMES[option]}
                    <Check
                      aria-hidden
                      className={cn(
                        "size-icon-small text-accent",
                        !isSelected && "invisible",
                      )}
                    />
                  </>
                )}
              </ListBoxItem>
            ))}
          </ListBox>
        </Popover>
      </Select>
      {hasError && <ErrorMessage>{t("error")}</ErrorMessage>}
    </div>
  );
}
