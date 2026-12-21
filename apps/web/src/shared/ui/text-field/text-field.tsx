"use client";

import type { InputEventHandler } from "react";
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

/**
 * Update a shown error while typing (it disappears once the value is valid)
 * - React Aria shows errors only on a native change event (leaving the field)
 *   and on submit: dispatch that event on each input while the field is invalid
 * - A valid field still gets its first error only on leaving it
 */
const updateShownError: InputEventHandler<HTMLElement> = (event) => {
  if (event.currentTarget.getAttribute("aria-invalid") === "true") {
    event.currentTarget.dispatchEvent(new Event("change", { bubbles: true }));
  }
};

const CONTROL_CLASS_NAME =
  "w-full bg-transparent outline-none placeholder:text-text-secondary";

type TextFieldProps = Omit<AriaTextFieldProps, "children"> & {
  placeholder?: string;
  isMultiline?: boolean;
} & (TextFieldLabelProps | TextFieldUnlabeledProps);

/**
 * Label and text inside one border, the validation error below
 * @param isMultiline - text area that grows with its content
 */
export function TextField({
  label,
  placeholder,
  isMultiline = false,
  ...props
}: TextFieldProps) {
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
                onInput={updateShownError}
                style={TEXT_AREA_STYLE}
                className={cn(
                  CONTROL_CLASS_NAME,
                  "resize-y field-sizing-content",
                )}
              />
            ) : (
              <AriaInput
                {...placeholderProps}
                onInput={updateShownError}
                className={CONTROL_CLASS_NAME}
              />
            )}
          </AriaGroup>
          <AriaFieldError
            elementType="div"
            className="mt-8 text-sm font-medium text-error"
          >
            {({ validationErrors }) => (
              // Announced as soon as it appears (FieldError doesn't take role)
              <div role="alert">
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
