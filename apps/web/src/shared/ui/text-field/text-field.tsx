"use client";

import type { ReactElement } from "react";
import {
  FieldError as AriaFieldError,
  Group as AriaGroup,
  Input as AriaInput,
  Label as AriaLabel,
  TextArea as AriaTextArea,
  TextField as AriaTextField,
  type TextFieldProps as AriaTextFieldProps,
} from "react-aria-components";
import { cn } from "@/shared/lib/style";

// Visible lines of an empty multiline field
const TEXT_AREA_ROWS = 3;

// field-sizing-content ignores rows: the minimum height keeps them
const TEXT_AREA_STYLE = { minBlockSize: `${TEXT_AREA_ROWS}lh` };

type TextFieldLabelProps = {
  label: string;
};

type TextFieldUnlabeledProps = {
  label?: never;
  "aria-label": string;
};

const CONTROL_CLASS_NAME =
  "w-full bg-transparent outline-none placeholder:text-text-secondary";

/**
 * Label and text inside one border, the validation error below
 * @param isMultiline - text area that grows with its content
 * @param errorIcon - shown before the error text
 */
export function TextField({
  label,
  placeholder,
  isMultiline = false,
  errorIcon,
  ...props
}: Omit<AriaTextFieldProps, "children"> & {
  placeholder?: string;
  isMultiline?: boolean;
  errorIcon?: ReactElement;
} & (TextFieldLabelProps | TextFieldUnlabeledProps)) {
  // Input doesn't accept an undefined placeholder
  const placeholderProps = placeholder === undefined ? {} : { placeholder };

  return (
    <AriaTextField {...props}>
      {({ isDisabled, isInvalid }) => (
        <>
          {/* States of the whole box, label included: hover, focus inside */}
          <AriaGroup
            role="presentation"
            isDisabled={isDisabled}
            isInvalid={isInvalid}
            className={cn(
              "flex min-h-touch-target cursor-text flex-col rounded-control border border-border-strong bg-background-secondary px-12 ring-accent motion-safe:transition motion-safe:duration-150 not-data-focus-visible:not-data-invalid:data-hovered:border-accent not-data-focus-visible:data-focus-within:ring-1 not-data-focus-visible:data-focus-within:ring-inset not-data-focus-visible:not-data-invalid:data-focus-within:border-accent not-data-invalid:data-focus-visible:border-accent data-focus-visible:outline-2 data-focus-visible:outline-offset-0 not-data-invalid:data-focus-visible:outline-accent data-focus-visible:outline-solid data-disabled:cursor-not-allowed data-disabled:opacity-60 data-invalid:border-error data-invalid:ring-error data-invalid:outline-error",
              label ? "py-8" : "py-12",
            )}
          >
            {label && (
              <AriaLabel className="text-xs font-semibold text-text-secondary">
                {label}
              </AriaLabel>
            )}
            {isMultiline ? (
              <AriaTextArea
                {...placeholderProps}
                rows={TEXT_AREA_ROWS}
                style={TEXT_AREA_STYLE}
                className={cn(
                  CONTROL_CLASS_NAME,
                  "resize-y field-sizing-content",
                )}
              />
            ) : (
              <AriaInput {...placeholderProps} className={CONTROL_CLASS_NAME} />
            )}
          </AriaGroup>
          <AriaFieldError elementType="div" className="mt-8">
            {({ validationErrors }) => (
              // Announced as soon as it appears
              <div
                role="alert"
                className="flex items-start gap-8 text-sm font-medium text-error"
              >
                {errorIcon && (
                  <span
                    aria-hidden="true"
                    className="flex shrink-0 *:size-icon-small"
                  >
                    {errorIcon}
                  </span>
                )}
                <ul className="list-disc ps-16">
                  {validationErrors.map((error) => (
                    <li key={error}>{error}</li>
                  ))}
                </ul>
              </div>
            )}
          </AriaFieldError>
        </>
      )}
    </AriaTextField>
  );
}
