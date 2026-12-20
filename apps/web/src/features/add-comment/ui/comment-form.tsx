"use client";

import { Send } from "lucide-react";
import { useTranslations } from "next-intl";
import { useCallback, useId, useMemo } from "react";
import {
  Form as AriaForm,
  type FormProps as AriaFormProps,
} from "react-aria-components";
import { Button } from "@/shared/ui/button";
import { TextField } from "@/shared/ui/text-field";
import { COMMENT_TEXT_MIN_LENGTH } from "../config/comment-form";
import {
  type CommentFormValues,
  getCommentFieldError,
  parseCommentForm,
} from "../model/comment-form-schema";

/**
 * Comment title and text, the submit button
 * - Each field shows its error after a change or a submit attempt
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

  // React Aria passes only the value to validate: one validator per field
  const fieldValidators = useMemo(() => {
    const createValidate =
      (field: keyof CommentFormValues) => (value: string) => {
        const errorKey = getCommentFieldError(field, value);
        return errorKey === null
          ? null
          : t(`errors.${errorKey}`, { min: COMMENT_TEXT_MIN_LENGTH });
      };

    return { name: createValidate("name"), body: createValidate("body") };
  }, [t]);

  // Form action (React 19): React passes the form data, no submit event
  const submit = useCallback(
    (formData: FormData) => {
      const result = parseCommentForm(Object.fromEntries(formData));
      // Native validation doesn't submit an invalid form: this only narrows
      if (result.ok) {
        onSubmit?.(result.values);
      }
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
        isRequired
        validate={fieldValidators.name}
      />
      <TextField
        name="body"
        aria-label={t("bodyLabel")}
        {...(isGuest && { "aria-describedby": noteId })}
        placeholder={t("bodyPlaceholder")}
        isMultiline
        isRequired
        validate={fieldValidators.body}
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
