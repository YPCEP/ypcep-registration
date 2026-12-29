import { HStack, VStack } from "@/components/features/Flex";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { storageGet, storageRemove, storageSet } from "@/lib/data/local";
import { checkEmail } from "@/lib/forms/submitForm";
import { CircleX, Shield } from "lucide-react";
import Link from "next/link";
import { ChangeEvent, Fragment, useEffect, useRef, useState } from "react";

// The value of a form field, as entered by the user. Text fields hold strings and file fields hold files.
type FormValue = string | File | undefined;

interface FormFildBase {
  key: string;
  label: string;
  note?: string;
  required: boolean;
}

interface FormFieldText extends FormFildBase {
  key: string;
  label: string;
  note?: string;
  required: boolean;
  type: string;
  placeholder?: string;
}

interface FormSelectOption {
  key: string;
  label: string;
}

interface FormFieldSelect extends FormFildBase {
  options: FormSelectOption[];
  defaultOption?: string;
}

interface FormFieldFile extends FormFildBase {
  accept: string;
}

type FormField = FormFieldText | FormFieldSelect | FormFieldFile;

// A null field is a layout placeholder that renders as an empty column.
interface FormGroup {
  id: string;
  fields: (FormField | null)[];
}

interface FormSection {
  id: string;
  groups: FormGroup[];
}

interface FormDef {
  sections: FormSection[];
  submitLabel: string;
}

type FormGenerator = () => Promise<FormDef>;

const FormFieldInput = ({
  field,
  value,
  warning,
  setValue
}: {
  field: FormField;
  value?: FormValue;
  warning?: string;
  setValue: (value: FormValue) => void;
}) => {
  return (
    <>
      <VStack className="text-left">
        <Label
          htmlFor={field.key}
          className="text-nowrap"
          data-testid={`form-label-${field.key}`}
        >
          {field.label}
          {field.required && <span className="text-red">*</span>}
        </Label>
        {"accept" in field ? (
          // File upload.
          <>
            <Input
              id={field.key}
              type="file"
              onChange={(e) => setValue(e.target instanceof HTMLInputElement ? e.target.files?.[0] : undefined)}
              accept={field.accept}
            />
          </>
        ) : "type" in field ? (
          // Input field.
          field.type == "textarea" ? (
            <>
              <Textarea
                id={field.key}
                placeholder={field.placeholder || ""}
                value={typeof value === "string" ? value : ""}
                onChange={(e) => setValue(e.target.value)}
              />
            </>
          ) : (
            <>
              <Input
                id={field.key}
                type={field.type}
                placeholder={field.placeholder || ""}
                value={typeof value === "string" ? value : ""}
                onChange={(e) => setValue(e.target.value)}
              />
            </>
          )
        ) : "options" in field ? (
          // Select field.
          <>
            <NativeSelect
              id={field.key}
              value={typeof value === "string" ? value : (field.defaultOption ?? "")}
              onChange={(e: ChangeEvent<HTMLSelectElement>) => setValue(e.target.value)}
            >
              {field.options.map((option: FormSelectOption) => (
                <NativeSelectOption
                  key={option.key || option.label}
                  value={option.key !== undefined ? option.key : option.label}
                  data-testid="select-item"
                >
                  {option.label}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </>
        ) : null}
        {warning && <span className="text-warning text-xs font-semibold">{warning}</span>}
        {field.note && <span className="text-xs">{field.note}</span>}
      </VStack>
    </>
  );
};

interface FormFieldValue {
  label: string;
  value?: FormValue;
  required: boolean;
}

interface FormState {
  data: FormDef;
  fields: Record<string, FormFieldValue>;
  setField: (key: string, value: FormValue) => void;
  onSubmit: () => void;
  warnings?: Record<string, string>;
  error?: string;
}

const Form = ({ state }: { state: FormState }) => {
  const sections = state.data.sections;

  return (
    <>
      <VStack gap={20}>
        {sections.map((section: FormSection) => (
          <Fragment key={section.id}>
            <VStack gap={18}>
              {section.groups.map((group: FormGroup) => (
                <HStack key={group.id}>
                  {group.fields.map((field: FormField | null, i) => {
                    if (!field) {
                      return (
                        <div
                          key={`${group.id}_blank_${i}`}
                          className="w-full"
                        />
                      );
                    }
                    return (
                      <div
                        key={field.key}
                        className="w-full overflow-hidden"
                        data-testid={`form-field-${field.key}`}
                      >
                        <FormFieldInput
                          field={field}
                          value={state.fields[field.key]?.value}
                          warning={state.warnings?.[field.key]}
                          setValue={(value: FormValue) => state.setField(field.key, value)}
                        />
                      </div>
                    );
                  })}
                </HStack>
              ))}
            </VStack>
            <hr className="border" />
          </Fragment>
        ))}
      </VStack>

      <VStack
        gap={16}
        className="w-full"
      >
        {state.error && (
          <HStack
            className="text-red"
            align="center"
          >
            <div>
              <CircleX size={18} />
            </div>
            <span
              className="text-left"
              data-testid="form-error"
            >
              {state.error}
            </span>
          </HStack>
        )}

        <Button
          size="lg"
          className="max-w-40"
          data-testid="form-submit-button"
          onClick={state.onSubmit}
        >
          {state.data.submitLabel}
        </Button>

        <HStack
          align="center"
          gap={4}
        >
          <div>
            <Shield size={18} />
          </div>
          <small className="max-w-140 text-left">
            The information you provide in your submission will be handled in accordance with our{" "}
            <Link
              href="https://ypcep.org/privacy-policy"
              className="text-accent"
              target="_blank"
            >
              privacy policy
            </Link>
            .
          </small>
        </HStack>
      </VStack>
    </>
  );
};

// Builds the field state for a form definition, restoring any values persisted in local storage.
const buildFields = (
  formDef: FormDef,
  storageKey: string | undefined,
  reset: boolean
): Record<string, FormFieldValue> => {
  let savedData: Record<string, string> = {};
  if (!reset && storageKey) {
    savedData = storageGet<Record<string, string>>(storageKey) ?? {};
  }

  const newFields: Record<string, FormFieldValue> = {};

  for (const section of formDef.sections) {
    for (const group of section.groups) {
      for (const field of group.fields) {
        if (!field) {
          continue;
        }

        const savedValue = !reset
          ? (savedData[field.key] ?? ("defaultOption" in field ? field.defaultOption : undefined))
          : "defaultOption" in field
            ? field.defaultOption
            : undefined;

        newFields[field.key] = {
          required: field.required,
          label: field.label,
          value: savedValue
        };
      }
    }
  }

  return newFields;
};

const StatefulForm = ({
  generator,
  action,
  storageKey
}: {
  generator: FormGenerator;
  action: (captchaToken: string, data: Record<string, string | File>) => Promise<string | undefined>;
  storageKey?: string;
}) => {
  const [data, setData] = useState<FormDef>();
  const [fields, setFields] = useState<Record<string, FormFieldValue>>({});
  const [warnings, setWarnings] = useState<{ [key: string]: string }>({});
  const [error, setError] = useState<string>("");
  const emailCheckTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // The generator is a server action, so the form definition arrives asynchronously.
  useEffect(() => {
    let active = true;

    generator()
      .then((formDef) => {
        if (!active) {
          return;
        }
        setData(formDef);
        setFields(buildFields(formDef, storageKey, false));
      })
      .catch(() => {
        if (active) {
          setError("Could not load the form.");
        }
      });

    return () => {
      active = false;
    };
  }, [generator, storageKey]);

  useEffect(() => {
    return () => {
      if (emailCheckTimeoutRef.current) {
        clearTimeout(emailCheckTimeoutRef.current);
      }
    };
  }, []);

  const handleSetField = (key: string, value: FormValue) => {
    setFields((prev) => {
      const updated: Record<string, FormFieldValue> = {
        ...prev,
        [key]: {
          ...prev[key],
          value
        }
      };

      // Persist string values to local storage if storageKey is configured.
      if (storageKey) {
        const toSave: Record<string, string> = {};
        for (const [k, f] of Object.entries(updated)) {
          if (typeof f?.value === "string" && f.value !== "") {
            toSave[k] = f.value;
          }
        }

        if (Object.keys(toSave).length > 0) {
          storageSet(storageKey, toSave);
        } else {
          storageRemove(storageKey);
        }
      }

      // Check if an existing registration exists when the email box is changed.
      if (key.toLowerCase() === "email" && typeof value === "string") {
        if (emailCheckTimeoutRef.current) {
          clearTimeout(emailCheckTimeoutRef.current);
        }

        const trimmedEmail = value.trim();
        if (trimmedEmail.length > 3 && trimmedEmail.includes("@") && trimmedEmail.includes(".")) {
          emailCheckTimeoutRef.current = setTimeout(async () => {
            const exists = await checkEmail(trimmedEmail);
            if (exists) {
              const warningMessage =
                "That email has already been registered and cannot be used again. If you recently registered, please wait for review. Applying again will not accelerate the process.";
              setWarnings((prevWarnings) => ({ ...prevWarnings, [key]: warningMessage }));
            } else {
              setWarnings((prevWarnings) => {
                const nextWarnings = { ...prevWarnings };
                delete nextWarnings[key];
                return nextWarnings;
              });
            }
          }, 500);
        } else {
          setWarnings((prevWarnings) => {
            const nextWarnings = { ...prevWarnings };
            delete nextWarnings[key];
            return nextWarnings;
          });
        }
      }

      return updated;
    });
  };

  const handleCaptchaSubmit = (captchaToken: string) => {
    const formData: Record<string, string | File> = {};

    for (const key of Object.keys(fields)) {
      const field = fields[key];

      // Ensure required fields are filled out.
      const value = field.value || "";
      if (field.required && !value) {
        setError(`${field.label} is a required field.`);
        return;
      }

      formData[key] = value;
    }

    // If action returns an error, we show it.
    action(captchaToken, formData)
      .then((data) => {
        if (typeof data === "string") {
          setError(data);
        } else {
          // Clear local storage and reset fields when form submission succeeds.
          if (storageKey) {
            storageRemove(storageKey);
          }
        }
      })
      .catch((error) => {
        // Surface unexpected failures (e.g. a rejected server action or upload) instead of
        // leaving the form silently stuck with no feedback.
        console.error("Form submission failed.", error);
        setError("Something went wrong while submitting the form. Please try again.");
      });
  };

  if (!data) {
    return null;
  }

  const activeState: FormState = {
    data,
    fields,
    setField: handleSetField,
    onSubmit: () => handleCaptchaSubmit(""),
    warnings,
    error
  };

  return (
    <>
      <hr className="border w-full" />
      <Form state={activeState} />
    </>
  );
};

export { Form, StatefulForm };
export type {
  FormDef,
  FormFieldFile,
  FormFieldSelect,
  FormFieldText,
  FormFieldValue,
  FormGroup,
  FormSection,
  FormSelectOption,
  FormValue
};
