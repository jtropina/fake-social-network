"use client";

import { Send } from "lucide-react";
import { useTranslations } from "next-intl";
import {
  type KeyboardEvent,
  useActionState,
  useCallback,
  useId,
  useMemo,
} from "react";
import {
  Form as AriaForm,
  type FormProps as AriaFormProps,
  TooltipTrigger as AriaTooltipTrigger,
} from "react-aria-components";
import { cn } from "@/shared/lib/style";
import { Button } from "@/shared/ui/button";
import { ErrorMessage } from "@/shared/ui/error-message";
import { TextField } from "@/shared/ui/text-field";
import { Tooltip } from "@/shared/ui/tooltip";
import {
  COMMENT_TEXT_MIN_LENGTH,
  SEND_FAILURE_WORD,
} from "../config/comment-form";
import {
  type CommentFormErrorKey,
  type CommentFormValues,
  getCommentFieldError,
  parseCommentForm,
} from "../model/comment-form-schema";

type RegisteredEmailErrorKey = Extract<CommentFormErrorKey, "emailRegistered">;

type CommentFormState = {
  errorKey: "sendFailed" | "postNotLoaded" | RegisteredEmailErrorKey | null;
  failedPostPromise?: Promise<boolean>;
  draft: CommentFormValues;
};

const EMPTY_DRAFT = {
  title: "",
  body: "",
} as const satisfies CommentFormValues;

const INITIAL_STATE = {
  errorKey: null,
  draft: EMPTY_DRAFT,
} as const satisfies CommentFormState;

// Shorter than the 1.5s of React Aria: the hint is easier to find
const HINT_DELAY_MS = 500;

/** Enter in a one-line field doesn't submit: only the submit button does */
function preventEnterSubmit(
  event: Pick<KeyboardEvent, "key" | "nativeEvent" | "preventDefault">,
) {
  // Enter that confirms an input method (IME) candidate stays as is
  if (event.key === "Enter" && !event.nativeEvent.isComposing) {
    event.preventDefault();
  }
}

function getFieldText(formData: FormData, field: keyof CommentFormValues) {
  const value = formData.get(field);
  return typeof value === "string" ? value : "";
}

type CommentFormProps = Omit<
  AriaFormProps,
  "onSubmit" | "action" | "children"
> & {
  onSubmit: (
    values: CommentFormValues,
  ) => Promise<boolean | RegisteredEmailErrorKey>;
  isPostLoadedPromise: Promise<boolean>;
  isGuest?: boolean;
};

/**
 * Comment title and text, the email of a guest, the submit button
 * - Each field shows its error after a change or a submit attempt.
 * - While sending, the fields are read-only and the button shows progress.
 * - The tooltip of the button tells how to reproduce a sending error.
 * - A comment sent before the post is loaded waits for it.
 * - A failed send keeps the text and shows an error,
 *   and so does a post that didn't load: nothing is sent.
 * - A sent comment clears the title and text, the email stays.
 * @param onSubmit - send the clean values;
 * resolves `true` when the comment is posted,
 * `emailRegistered` when a guest entered the email of a registered user
 * @param isPostLoadedPromise - `false` when the request of the post failed
 * @param isGuest - the author isn't logged in: the form asks for their email
 * and a note says that it will be shown
 */
export function CommentForm({
  onSubmit,
  isPostLoadedPromise,
  isGuest = false,
  ...props
}: CommentFormProps) {
  const t = useTranslations("CommentForm");
  const noteId = useId();

  // React Aria passes only the value to validate: one validator per field
  const fieldValidators = useMemo(() => {
    const createValidate =
      (field: keyof CommentFormValues) => (value: string) => {
        const errorKey = getCommentFieldError(field, value);
        return errorKey === null
          ? null
          : t(`errors.${errorKey}`, { min: COMMENT_TEXT_MIN_LENGTH });
      };

    return {
      title: createValidate("title"),
      body: createValidate("body"),
      email: createValidate("email"),
    };
  }, [t]);

  // Form action (React 19): React passes the form data, no submit event
  const submit = useCallback(
    async (
      _state: CommentFormState,
      formData: FormData,
    ): Promise<CommentFormState> => {
      const draft = {
        title: getFieldText(formData, "title"),
        body: getFieldText(formData, "body"),
        ...(isGuest && { email: getFieldText(formData, "email") }),
      };
      const result = parseCommentForm(draft);

      // Native validation doesn't submit an invalid form: this only narrows
      if (!result.ok) {
        return { errorKey: null, draft };
      }

      if (!(await isPostLoadedPromise)) {
        return {
          errorKey: "postNotLoaded",
          failedPostPromise: isPostLoadedPromise,
          draft,
        };
      }

      const sendResult = await onSubmit(result.values);
      return sendResult === true
        ? { errorKey: null, draft: { ...draft, ...EMPTY_DRAFT } }
        : { errorKey: sendResult || "sendFailed", draft };
    },
    [onSubmit, isPostLoadedPromise, isGuest],
  );

  const [state, formAction, isPending] = useActionState(submit, INITIAL_STATE);

  // A new promise means that the post was requested again: its old error is outdated
  const isPostRequestedAgain =
    state.failedPostPromise !== undefined &&
    state.failedPostPromise !== isPostLoadedPromise;
  const errorKey = isPostRequestedAgain ? null : state.errorKey;

  // The Email field shows this error until the email changes
  const serverFieldErrors = useMemo(
    () =>
      errorKey === "emailRegistered"
        ? { email: [t("errors.emailRegistered")] }
        : {},
    [errorKey, t],
  );

  // React resets the form after every action: a field resets to its
  // defaultValue, so the draft keeps the text after a failed send
  return (
    <AriaForm
      aria-label={t("formLabel")}
      {...props}
      action={formAction}
      validationErrors={serverFieldErrors}
    >
      <TextField
        name="title"
        label={t("nameLabel")}
        placeholder={t("namePlaceholder")}
        defaultValue={state.draft.title}
        isReadOnly={isPending}
        isRequired
        validate={fieldValidators.title}
        onKeyDown={preventEnterSubmit}
      />
      <TextField
        name="body"
        aria-label={t("bodyLabel")}
        placeholder={t("bodyPlaceholder")}
        isMultiline
        defaultValue={state.draft.body}
        isReadOnly={isPending}
        isRequired
        validate={fieldValidators.body}
        className="mt-form-field"
      />
      {isGuest && (
        <TextField
          name="email"
          type="email"
          autoComplete="email"
          label={t("emailLabel")}
          aria-describedby={noteId}
          placeholder={t("emailPlaceholder")}
          defaultValue={state.draft.email ?? ""}
          isReadOnly={isPending}
          isRequired
          validate={fieldValidators.email}
          onKeyDown={preventEnterSubmit}
          className="mt-form-field"
        />
      )}
      <div className="mt-form-field flex flex-wrap items-center justify-between gap-x-16 gap-y-12">
        {isGuest && (
          <p
            id={noteId}
            className="min-w-0 text-xs wrap-break-word text-text-secondary"
          >
            {t("emailWillBeShown")}
          </p>
        )}
        {/* Beside the button, not under it: the list below doesn't move */}
        {errorKey !== null && errorKey !== "emailRegistered" && !isPending && (
          <ErrorMessage className="min-w-0 flex-1">{t(errorKey)}</ErrorMessage>
        )}
        <AriaTooltipTrigger delay={HINT_DELAY_MS} isDisabled={isPending}>
          <Button
            type="submit"
            icon={<Send />}
            isPending={isPending}
            className="ms-auto"
          >
            {/* Both labels share one cell: the button keeps the wider width */}
            <span className="grid justify-items-center">
              <span
                className={cn(
                  "col-start-1 row-start-1",
                  isPending && "invisible",
                )}
              >
                {t("submit")}
              </span>
              <span
                className={cn(
                  "col-start-1 row-start-1",
                  !isPending && "invisible",
                )}
              >
                {t("submitting")}
              </span>
            </span>
          </Button>
          <Tooltip>{t("sendFailedHint", { word: SEND_FAILURE_WORD })}</Tooltip>
        </AriaTooltipTrigger>
      </div>
    </AriaForm>
  );
}
