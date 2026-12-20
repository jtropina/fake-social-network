"use client";

import { Send } from "lucide-react";
import { useTranslations } from "next-intl";
import { useCallback, useId } from "react";
import {
  Form as AriaForm,
  type FormProps as AriaFormProps,
} from "react-aria-components";
import type { Comment } from "@/entities/comment";
import { Button } from "@/shared/ui/button";
import { TextField } from "@/shared/ui/text-field";

type CommentFormValues = Pick<Comment, "name" | "body">;

function getFieldText(formData: FormData, field: keyof CommentFormValues) {
  const value = formData.get(field);
  return typeof value === "string" ? value.trim() : "";
}

/**
 * Comment title and text, the submit button
 * @param onSubmit - send the trimmed values (`name` is the comment title);
 * without it the submit button is disabled
 * @param isGuest - the author isn't signed in: a note says their email will be
 * shown (a registered user's comment shows no email)
 */
export function CommentForm({
  onSubmit,
  isGuest = false,
  ...props
}: Omit<AriaFormProps, "onSubmit" | "action" | "children"> & {
  onSubmit?: (values: CommentFormValues) => void;
  isGuest?: boolean;
}) {
  const t = useTranslations("CommentForm");
  const noteId = useId();
  const isSubmitUnavailable = onSubmit === undefined;

  // Form action (React 19): React passes the form data, no submit event
  const submit = useCallback(
    (formData: FormData) => {
      onSubmit?.({
        name: getFieldText(formData, "name"),
        body: getFieldText(formData, "body"),
      });
    },
    [onSubmit],
  );

  return (
    <AriaForm
      aria-label={t("formLabel")}
      {...props}
      action={isSubmitUnavailable ? undefined : submit}
    >
      <TextField
        name="name"
        label={t("nameLabel")}
        placeholder={t("namePlaceholder")}
      />
      <TextField
        name="body"
        aria-label={t("bodyLabel")}
        {...(isGuest && { "aria-describedby": noteId })}
        placeholder={t("bodyPlaceholder")}
        isMultiline
        className="mt-form-field"
      />
      <div className="mt-form-field flex flex-wrap items-center justify-between gap-x-16 gap-y-12">
        {isGuest && (
          <p
            id={noteId}
            className="min-w-0 text-xs wrap-break-word text-text-secondary"
          >
            {t("emailWillBeShown")}
          </p>
        )}
        {/* disabled until sending is built (Enter doesn't submit either) */}
        <Button
          type="submit"
          icon={<Send />}
          isDisabled={isSubmitUnavailable}
          className="ms-auto"
        >
          {t("submit")}
        </Button>
      </div>
    </AriaForm>
  );
}
