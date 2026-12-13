import { fireEvent, render, screen } from '@testing-library/react';
import { createRef, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Field, NumberInput, type NumberInputProps } from '../../index';

function ThresholdExample() {
  const [value, setValue] = useState<number | null>(90);
  const valid = value !== null && Number.isInteger(value) && value >= 0 && value <= 100;

  return (
    <>
      <label htmlFor="threshold">Threshold in percent</label>
      <NumberInput
        id="threshold"
        min={0}
        max={100}
        step={1}
        smallStep={1}
        endSlot="%"
        required
        invalid={!valid}
        value={value}
        onValueChange={setValue}
        decrementLabel="Decrease threshold"
        incrementLabel="Increase threshold"
      />
    </>
  );
}

describe('NumberInput', () => {
  it('renders the percentage threshold example with external label, custom button labels, and validation', () => {
    render(<ThresholdExample />);

    const input = screen.getByRole('textbox', { name: 'Threshold in percent' });
    const decrementBtn = screen.getByRole('button', { name: 'Decrease threshold' });
    const incrementBtn = screen.getByRole('button', { name: 'Increase threshold' });

    expect(input).toHaveValue('90');
    expect(input).toBeRequired();
    expect(input).not.toHaveAttribute('aria-invalid');
    expect(screen.getByText('%')).toBeInTheDocument();

    fireEvent.click(incrementBtn);
    expect(input).toHaveValue('91');

    fireEvent.click(decrementBtn);
    expect(input).toHaveValue('90');

    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: '' } });
    fireEvent.blur(input);

    expect(input).toHaveValue('');
    expect(input).toHaveAttribute('aria-invalid', 'true');
  });

  it('handles manual entry, clearing to null, and zero as a distinct numeric value', () => {
    const onValueChange = vi.fn<NonNullable<NumberInputProps['onValueChange']>>();
    const onValueCommitted = vi.fn<NonNullable<NumberInputProps['onValueCommitted']>>();

    render(
      <NumberInput
        defaultValue={10}
        aria-label="Manual field"
        onValueChange={onValueChange}
        onValueCommitted={onValueCommitted}
      />,
    );

    const input = screen.getByRole('textbox', { name: 'Manual field' });
    expect(input).toHaveValue('10');

    // Manual entry of zero
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: '0' } });
    expect(onValueChange).toHaveBeenLastCalledWith(
      0,
      expect.objectContaining({ reason: 'input-change' }),
    );
    fireEvent.blur(input);
    expect(input).toHaveValue('0');
    expect(onValueCommitted).toHaveBeenLastCalledWith(
      0,
      expect.objectContaining({ reason: 'input-blur' }),
    );

    // Stepping down from zero into negative numbers
    const decrementBtn = screen.getByRole('button', { name: 'Decrease value' });
    fireEvent.click(decrementBtn);
    expect(input).toHaveValue('-1');
    expect(onValueChange).toHaveBeenLastCalledWith(
      -1,
      expect.objectContaining({ reason: 'decrement-press' }),
    );

    // Clearing passes null
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: '' } });
    expect(onValueChange).toHaveBeenLastCalledWith(
      null,
      expect.objectContaining({ reason: 'input-clear' }),
    );
    fireEvent.blur(input);
    expect(input).toHaveValue('');
    expect(onValueCommitted).toHaveBeenLastCalledWith(
      null,
      expect.objectContaining({ reason: 'input-clear' }),
    );
  });

  it('respects min and max bounds on both buttons and keyboard arrow keys', () => {
    const onValueChange = vi.fn<NonNullable<NumberInputProps['onValueChange']>>();

    render(
      <NumberInput
        defaultValue={99}
        min={0}
        max={100}
        step={1}
        aria-label="Bounded percent"
        onValueChange={onValueChange}
      />,
    );

    const input = screen.getByRole('textbox', { name: 'Bounded percent' });
    const decrementBtn = screen.getByRole('button', { name: 'Decrease value' });
    const incrementBtn = screen.getByRole('button', { name: 'Increase value' });

    expect(incrementBtn).not.toBeDisabled();
    fireEvent.click(incrementBtn);
    expect(input).toHaveValue('100');
    expect(incrementBtn).toBeDisabled();

    // Cannot exceed upper bound via button or ArrowUp
    fireEvent.click(incrementBtn);
    fireEvent.keyDown(input, { key: 'ArrowUp' });
    expect(input).toHaveValue('100');

    // Jump to lower bound and verify min enforcement
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: '1' } });
    fireEvent.blur(input);
    expect(input).toHaveValue('1');
    expect(decrementBtn).not.toBeDisabled();

    fireEvent.keyDown(input, { key: 'ArrowDown' });
    expect(input).toHaveValue('0');
    expect(decrementBtn).toBeDisabled();

    fireEvent.keyDown(input, { key: 'ArrowDown' });
    fireEvent.click(decrementBtn);
    expect(input).toHaveValue('0');
    expect(onValueChange).toHaveBeenLastCalledWith(0, expect.anything());
  });

  it('supports fractional step, smallStep (Alt), and largeStep (Shift) via arrows and buttons', () => {
    render(
      <NumberInput
        defaultValue={5}
        step={0.5}
        smallStep={0.25}
        largeStep={5}
        endSlot="m"
        aria-label="Distance"
      />,
    );

    const input = screen.getByRole('textbox', { name: 'Distance' });
    expect(input).toHaveValue('5');

    fireEvent.keyDown(input, { key: 'ArrowUp' });
    expect(input).toHaveValue('5.5');

    fireEvent.keyDown(input, { key: 'ArrowUp', altKey: true });
    expect(input).toHaveValue('5.75');

    fireEvent.keyDown(input, { key: 'ArrowUp', shiftKey: true });
    expect(input).toHaveValue('10.75');

    fireEvent.keyDown(input, { key: 'ArrowDown' });
    expect(input).toHaveValue('10.25');
  });

  it('syncs controlled value updates externally and supports locale/format options', () => {
    const { rerender } = render(
      <NumberInput
        value={12.5}
        locale="en-US"
        format={{ minimumFractionDigits: 2, maximumFractionDigits: 2 }}
        aria-label="Formatted price"
      />,
    );

    const input = screen.getByRole('textbox', { name: 'Formatted price' });
    expect(input).toHaveValue('12.50');

    rerender(
      <NumberInput
        value={0}
        locale="en-US"
        format={{ minimumFractionDigits: 2, maximumFractionDigits: 2 }}
        aria-label="Formatted price"
      />,
    );
    expect(input).toHaveValue('0.00');

    rerender(
      <NumberInput
        value={null}
        locale="en-US"
        format={{ minimumFractionDigits: 2, maximumFractionDigits: 2 }}
        aria-label="Formatted price"
      />,
    );
    expect(input).toHaveValue('');
  });

  it('forwards ref, placeholder, and aria attributes to the visible input and applies className to root', () => {
    const inputRef = createRef<HTMLInputElement>();
    const { container } = render(
      <div>
        <span id="ext-label">Port number</span>
        <span id="ext-desc">TCP listening port</span>
        <NumberInput
          ref={inputRef}
          size="sm"
          className="custom-number-root"
          placeholder="8080"
          aria-labelledby="ext-label"
          aria-describedby="ext-desc"
        />
      </div>,
    );

    const rootEl = container.querySelector('.custom-number-root');
    expect(rootEl).not.toBeNull();
    expect(rootEl?.tagName).toBe('DIV');

    const input = screen.getByRole('textbox', { name: 'Port number' });
    expect(input).toHaveAttribute('placeholder', '8080');
    expect(input).toHaveAttribute('aria-describedby', 'ext-desc');

    expect(inputRef.current).toBe(input);
    inputRef.current?.focus();
    expect(document.activeElement).toBe(input);
  });

  it('prevents edits in disabled and readOnly states and reflects invalid state with Field', () => {
    const onDisabledChange = vi.fn();
    const onReadOnlyChange = vi.fn();

    render(
      <div>
        <NumberInput
          defaultValue={10}
          disabled
          decrementLabel="Dec disabled"
          incrementLabel="Inc disabled"
          aria-label="Disabled field"
          onValueChange={onDisabledChange}
        />
        <NumberInput
          defaultValue={20}
          readOnly
          decrementLabel="Dec readonly"
          incrementLabel="Inc readonly"
          aria-label="Readonly field"
          onValueChange={onReadOnlyChange}
        />
        <Field.Root invalid>
          <Field.Label>Invalid via Field</Field.Label>
          <NumberInput defaultValue={999} size="lg" />
        </Field.Root>
      </div>,
    );

    const disabledInput = screen.getByRole('textbox', { name: 'Disabled field' });
    expect(disabledInput).toBeDisabled();
    const incDisabledBtn = screen.getByRole('button', { name: 'Inc disabled' });
    expect(incDisabledBtn).toBeDisabled();
    fireEvent.click(incDisabledBtn);
    fireEvent.keyDown(disabledInput, { key: 'ArrowUp' });
    expect(disabledInput).toHaveValue('10');
    expect(onDisabledChange).not.toHaveBeenCalled();

    const readOnlyInput = screen.getByRole('textbox', { name: 'Readonly field' });
    expect(readOnlyInput).toHaveAttribute('readonly');
    const incReadOnlyBtn = screen.getByRole('button', { name: 'Inc readonly' });
    expect(incReadOnlyBtn).toHaveAttribute('aria-disabled', 'true');
    fireEvent.click(incReadOnlyBtn);
    fireEvent.keyDown(readOnlyInput, { key: 'ArrowUp' });
    expect(readOnlyInput).toHaveValue('20');
    expect(onReadOnlyChange).not.toHaveBeenCalled();

    const fieldInvalidInput = screen.getByRole('textbox', { name: 'Invalid via Field' });
    expect(fieldInvalidInput).toHaveAttribute('aria-invalid', 'true');
  });

  it('participates in HTML form submission without endSlot in form data and stepper buttons do not submit', () => {
    const onSubmit = vi.fn((event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();
    });

    const { container } = render(
      <div>
        <form id="external-form" onSubmit={onSubmit}>
          <NumberInput name="threshold" defaultValue={90} endSlot="%" aria-label="Form threshold" />
        </form>
        <NumberInput
          name="externalMetric"
          form="external-form"
          defaultValue={2.5}
          endSlot="m"
          aria-label="External form field"
          decrementLabel="Dec external"
          incrementLabel="Inc external"
        />
      </div>,
    );

    const incrementBtn = screen.getByRole('button', { name: 'Increase value' });
    expect(incrementBtn).toHaveAttribute('type', 'button');

    fireEvent.click(incrementBtn);
    expect(onSubmit).not.toHaveBeenCalled();

    const form = container.querySelector('form') as HTMLFormElement;
    fireEvent.submit(form);
    expect(onSubmit).toHaveBeenCalledTimes(1);

    const formData = new FormData(form);
    expect(formData.get('threshold')).toBe('91');
    expect(formData.get('externalMetric')).toBe('2.5');
  });
});
