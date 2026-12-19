import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

/** Site title and description for every page, from the dictionary. */
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Metadata");
  return { title: t("title"), description: t("description") };
}
