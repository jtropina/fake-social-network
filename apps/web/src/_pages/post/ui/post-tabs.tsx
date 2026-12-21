"use client";

import { useTranslations } from "next-intl";
import { useParams, useSelectedLayoutSegment } from "next/navigation";
import type { ReactNode } from "react";
import {
  Tab,
  TabList,
  TabPanel,
  Tabs as AriaTabs,
  type TabsProps as AriaTabsProps,
} from "react-aria-components";
import { ROUTES } from "@/shared/config";
import { Badge } from "@/shared/ui/badge";

const TAB_CLASS_NAME =
  "relative -mb-px inline-flex min-h-touch-target cursor-pointer items-center gap-8 px-12 py-8 rounded-t-link-focus border-b-3 border-transparent font-semibold whitespace-nowrap text-text-secondary outline-none data-focus-visible:outline-2 data-focus-visible:outline-solid data-focus-visible:outline-offset-2 data-focus-visible:outline-accent data-hovered:text-text-primary data-hovered:not-data-selected:border-accent/40 data-selected:border-accent data-selected:text-text-primary data-disabled:cursor-not-allowed data-disabled:opacity-60";
const TAB_PANEL_CLASS_NAME =
  "rounded-link-focus pt-tab-content outline-none data-focus-visible:outline-2 data-focus-visible:outline-solid data-focus-visible:outline-offset-2 data-focus-visible:outline-accent data-inert:hidden";

// Switching tabs keeps the scroll position
const TAB_ROUTER_OPTIONS = { scroll: false } as const;

type PostTabId = "post" | "comments";

type PostTabsProps = Omit<AriaTabsProps, "children"> & {
  postPanel: ReactNode;
  commentsPanel: ReactNode;
  commentCount?: number;
};

/**
 * Post and Comments tabs, each with its own URL (the URL selects the tab)
 * @param postPanel - content of the Post tab
 * @param commentsPanel - content of the Comments tab
 * @param commentCount - badge in the Comments tab, none if not given
 */
export function PostTabs({
  postPanel,
  commentsPanel,
  commentCount,
  ...props
}: PostTabsProps) {
  const t = useTranslations("Post");
  const { id } = useParams<{ id: string }>();
  const postId = Number(id);
  const selectedKey: PostTabId =
    useSelectedLayoutSegment() === "comments" ? "comments" : "post";

  return (
    <AriaTabs {...props} selectedKey={selectedKey}>
      <TabList
        aria-label={t("tabsLabel")}
        className="flex gap-24 border-b border-border-light"
      >
        <Tab
          id="post"
          href={ROUTES.posts.details(postId)}
          routerOptions={TAB_ROUTER_OPTIONS}
          className={TAB_CLASS_NAME}
        >
          {t("postTab")}
        </Tab>
        <Tab
          id="comments"
          href={ROUTES.posts.comments(postId)}
          routerOptions={TAB_ROUTER_OPTIONS}
          className={TAB_CLASS_NAME}
        >
          {t("commentsTab")}{" "}
          {commentCount !== undefined && <Badge>{commentCount}</Badge>}
        </Tab>
      </TabList>
      {/* Hidden panels stay mounted: their state survives a tab switch */}
      <TabPanel id="post" shouldForceMount className={TAB_PANEL_CLASS_NAME}>
        {postPanel}
      </TabPanel>
      <TabPanel id="comments" shouldForceMount className={TAB_PANEL_CLASS_NAME}>
        {commentsPanel}
      </TabPanel>
    </AriaTabs>
  );
}
