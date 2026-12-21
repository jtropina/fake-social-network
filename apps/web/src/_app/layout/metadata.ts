import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { formatPageTitle, SITE_NAME } from "@/shared/config";

/**
 * Site title and description for every page
 * - A page title is followed by the site name.
 * - A page without a title gets the site name alone.
 */
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Metadata");
  return {
    title: { template: formatPageTitle("%s"), default: SITE_NAME },
    description: t("description"),
  };
}
