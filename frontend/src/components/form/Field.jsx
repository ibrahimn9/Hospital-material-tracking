import { forwardRef } from "react";

const inputClass = (error) =>
  `w-full px-3 py-2 rounded-md border bg-white focus:outline-none focus:ring-2 focus:ring-primary/40 ${
    error ? "border-red-500" : "border-gray-300"
  }`;

/** A labelled field with its error, linked for screen readers. */
const Field = ({ id, label, error, children }) => (
  <div className="mb-3">
    <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-1">
      {label}
    </label>
    {children}
    {error && (
      <p id={`${id}-error`} className="mt-1 text-sm text-red-600">
        {error.message}
      </p>
    )}
  </div>
);

const describedBy = (id, error) => (error ? `${id}-error` : undefined);

/** A text input for React Hook Form: <TextInput label="Nom" error={errors.name} {...register("name")} /> */
export const TextInput = forwardRef(function TextInput({ id, label, error, ...props }, ref) {
  return (
    <Field id={id} label={label} error={error}>
      <input
        id={id}
        ref={ref}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy(id, error)}
        className={inputClass(error)}
        {...props}
      />
    </Field>
  );
});

/** A select for React Hook Form, its options as { value, label }. */
export const SelectInput = forwardRef(function SelectInput(
  { id, label, error, options, placeholder, ...props },
  ref,
) {
  return (
    <Field id={id} label={label} error={error}>
      <select
        id={id}
        ref={ref}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy(id, error)}
        className={inputClass(error)}
        {...props}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </Field>
  );
});

/** A text area for React Hook Form, for longer free text. */
export const TextArea = forwardRef(function TextArea({ id, label, error, rows = 3, ...props }, ref) {
  return (
    <Field id={id} label={label} error={error}>
      <textarea
        id={id}
        ref={ref}
        rows={rows}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy(id, error)}
        className={inputClass(error)}
        {...props}
      />
    </Field>
  );
});
