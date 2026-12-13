import { NumberField } from '@base-ui/react/number-field';
import { Minus, Plus } from 'lucide-react';
import type { ComponentPropsWithRef, MouseEvent, ReactNode } from 'react';
import styles from './NumberInput.module.css';

type NumberInputRootProps = Pick<
  NumberField.Root.Props,
  | 'value'
  | 'defaultValue'
  | 'onValueChange'
  | 'onValueCommitted'
  | 'min'
  | 'max'
  | 'step'
  | 'smallStep'
  | 'largeStep'
  | 'locale'
  | 'format'
  | 'id'
  | 'name'
  | 'form'
  | 'required'
  | 'readOnly'
  | 'disabled'
  | 'allowWheelScrub'
  | 'snapOnStep'
  | 'allowOutOfRange'
  | 'inputRef'
>;

type NumberInputElementProps = Omit<
  ComponentPropsWithRef<'input'>,
  keyof NumberInputRootProps | 'size' | 'type' | 'checked' | 'defaultChecked' | 'children'
>;

export interface NumberInputProps extends NumberInputRootProps, NumberInputElementProps {
  size?: 'sm' | 'md' | 'lg';
  invalid?: boolean;
  endSlot?: ReactNode;
  decrementLabel?: string;
  incrementLabel?: string;
}

const ICON_SIZE: Record<NonNullable<NumberInputProps['size']>, number> = {
  sm: 14,
  md: 15,
  lg: 16,
};

export function NumberInput({
  value,
  defaultValue,
  onValueChange,
  onValueCommitted,
  min,
  max,
  step = 1,
  smallStep,
  largeStep,
  locale,
  format,
  id,
  name,
  form,
  required,
  readOnly,
  disabled,
  allowWheelScrub,
  snapOnStep,
  allowOutOfRange,
  inputRef,
  size = 'md',
  invalid = false,
  endSlot,
  decrementLabel = 'Decrease value',
  incrementLabel = 'Increase value',
  className = '',
  style,
  'aria-invalid': ariaInvalid,
  ...inputProps
}: NumberInputProps) {
  const hasEndSlot =
    endSlot !== undefined && endSlot !== null && endSlot !== false && endSlot !== '';

  const rootClasses = [styles.root, className].filter(Boolean).join(' ');
  const groupClasses = [
    styles.group,
    styles[size],
    hasEndSlot ? styles.hasEndSlot : '',
    invalid ? styles.invalid : '',
    disabled ? styles.disabled : '',
  ]
    .filter(Boolean)
    .join(' ');

  const resolvedAriaInvalid = ariaInvalid ?? (invalid ? true : undefined);
  const iconSize = ICON_SIZE[size];

  const handleEndSlotMouseDown = (event: MouseEvent<HTMLSpanElement>) => {
    if (disabled) return;
    if (event.target instanceof HTMLElement && event.target.closest('button, a, input')) return;
    event.preventDefault();
    event.currentTarget.parentElement?.querySelector('input')?.focus();
  };

  return (
    <NumberField.Root
      value={value}
      defaultValue={defaultValue}
      onValueChange={onValueChange}
      onValueCommitted={onValueCommitted}
      min={min}
      max={max}
      step={step}
      smallStep={smallStep}
      largeStep={largeStep}
      locale={locale}
      format={format}
      id={id}
      name={name}
      form={form}
      required={required}
      readOnly={readOnly}
      disabled={disabled}
      allowWheelScrub={allowWheelScrub}
      snapOnStep={snapOnStep}
      allowOutOfRange={allowOutOfRange}
      inputRef={inputRef}
      className={rootClasses}
      style={style}
    >
      <NumberField.Group className={groupClasses}>
        <NumberField.Decrement
          aria-label={decrementLabel}
          className={`${styles.stepButton} ${styles.decrement}`}
        >
          <Minus size={iconSize} strokeWidth={2} aria-hidden="true" />
        </NumberField.Decrement>

        <NumberField.Input
          className={styles.input}
          {...(resolvedAriaInvalid !== undefined ? { 'aria-invalid': resolvedAriaInvalid } : {})}
          {...inputProps}
        />

        {hasEndSlot ? (
          // biome-ignore lint/a11y/noStaticElementInteractions: Decorative suffix forwards pointer focus to the adjacent input
          <span className={styles.endSlot} onMouseDown={handleEndSlotMouseDown}>
            {endSlot}
          </span>
        ) : null}

        <NumberField.Increment
          aria-label={incrementLabel}
          className={`${styles.stepButton} ${styles.increment}`}
        >
          <Plus size={iconSize} strokeWidth={2} aria-hidden="true" />
        </NumberField.Increment>
      </NumberField.Group>
    </NumberField.Root>
  );
}
