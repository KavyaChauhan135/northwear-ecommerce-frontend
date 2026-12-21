import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react';

const base =
  'w-full rounded-md border bg-white px-3 text-sm text-gray-900 placeholder:text-gray-400 transition-colors focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15 disabled:bg-gray-50';

const border = (error?: string) => (error ? 'border-red-500' : 'border-gray-300');

interface FieldWrapperProps {
  label?: string;
  htmlFor?: string;
  error?: string;
  hint?: string;
  children: ReactNode;
}

export const FieldWrapper = ({ label, htmlFor, error, hint, children }: FieldWrapperProps) => (
  <div className="space-y-1.5">
    {label && (
      <label htmlFor={htmlFor} className="block text-sm font-medium text-gray-700">
        {label}
      </label>
    )}
    {children}
    {error ? <p className="text-xs text-red-600">{error}</p> : hint ? <p className="text-xs text-gray-500">{hint}</p> : null}
  </div>
);

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  rightElement?: ReactNode;
}

export const Input = ({ label, error, hint, id, name, className = '', rightElement, ...rest }: InputProps) => {
  const inputId = id ?? name;
  return (
    <FieldWrapper label={label} htmlFor={inputId} error={error} hint={hint}>
      <div className="relative">
        <input
          id={inputId}
          name={name}
          aria-invalid={Boolean(error)}
          className={`${base} h-11 ${border(error)} ${rightElement ? 'pr-11' : ''} ${className}`}
          {...rest}
        />
        {rightElement && <div className="absolute inset-y-0 right-0 flex items-center pr-3">{rightElement}</div>}
      </div>
    </FieldWrapper>
  );
};

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
}

export const Select = ({ label, error, id, name, className = '', children, ...rest }: SelectProps) => {
  const selectId = id ?? name;
  return (
    <FieldWrapper label={label} htmlFor={selectId} error={error}>
      <select id={selectId} name={name} className={`${base} h-11 ${border(error)} ${className}`} {...rest}>
        {children}
      </select>
    </FieldWrapper>
  );
};

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Textarea = ({ label, error, hint, id, name, className = '', ...rest }: TextareaProps) => {
  const textareaId = id ?? name;
  return (
    <FieldWrapper label={label} htmlFor={textareaId} error={error} hint={hint}>
      <textarea id={textareaId} name={name} className={`${base} py-2.5 ${border(error)} ${className}`} {...rest} />
    </FieldWrapper>
  );
};
