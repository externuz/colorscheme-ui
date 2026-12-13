import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Field } from '../Field/Field';
import { NumberInput } from './NumberInput';

const meta: Meta<typeof NumberInput> = {
  title: 'Forms/NumberInput',
  component: NumberInput,
  argTypes: {
    size: {
      control: 'inline-radio',
      options: ['sm', 'md', 'lg'],
    },
    disabled: {
      control: 'boolean',
    },
    invalid: {
      control: 'boolean',
    },
    endSlot: {
      control: 'text',
    },
  },
  args: {
    size: 'md',
    disabled: false,
    invalid: false,
    endSlot: '',
  },
};

export default meta;
type Story = StoryObj<typeof NumberInput>;

export const Default: Story = {
  args: {
    defaultValue: 5,
    min: 0,
    step: 1,
    'aria-label': 'Quantity',
  },
  render: (args) => (
    <div style={{ width: '160px' }}>
      <NumberInput {...args} />
    </div>
  ),
};

export const Percentage: Story = {
  args: {
    defaultValue: 90,
    min: 0,
    max: 100,
    step: 1,
    smallStep: 1,
    endSlot: '%',
    decrementLabel: 'Decrease threshold',
    incrementLabel: 'Increase threshold',
    'aria-label': 'Threshold in percent',
  },
  render: (args) => (
    <div style={{ width: '144px' }}>
      <NumberInput {...args} />
    </div>
  ),
};

export const Sizes: Story = {
  args: {
    endSlot: '%',
  },
  render: (args) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
      <NumberInput
        size="sm"
        defaultValue={25}
        min={0}
        max={100}
        disabled={args.disabled}
        invalid={args.invalid}
        endSlot={args.endSlot}
        aria-label="Small percentage"
        style={{ width: '144px' }}
      />
      <NumberInput
        size="md"
        defaultValue={90}
        min={0}
        max={100}
        disabled={args.disabled}
        invalid={args.invalid}
        endSlot={args.endSlot}
        aria-label="Medium percentage"
        style={{ width: '144px' }}
      />
      <NumberInput
        size="lg"
        defaultValue={100}
        min={0}
        max={100}
        disabled={args.disabled}
        invalid={args.invalid}
        endSlot={args.endSlot}
        aria-label="Large percentage"
        style={{ width: '144px' }}
      />
    </div>
  ),
};

export const Disabled: Story = {
  args: {
    defaultValue: 42,
    min: 0,
    max: 100,
    endSlot: '%',
    disabled: true,
    'aria-label': 'Disabled threshold',
  },
  render: (args) => (
    <div style={{ width: '160px' }}>
      <NumberInput {...args} />
    </div>
  ),
};

export const Invalid: Story = {
  args: {
    defaultValue: 120,
    min: 0,
    max: 100,
    endSlot: '%',
    invalid: true,
  },
  render: (args) => (
    <div style={{ width: '240px' }}>
      <Field.Root invalid={args.invalid}>
        <Field.Label htmlFor="invalid-threshold">Threshold in percent</Field.Label>
        <NumberInput id="invalid-threshold" {...args} />
        {args.invalid ? <Field.Error>Enter an integer from 0 to 100</Field.Error> : null}
      </Field.Root>
    </div>
  ),
};

export const Controlled: Story = {
  args: {
    step: 0.5,
    endSlot: 'm',
    'aria-label': 'Distance in meters',
  },
  render: (args) => {
    const [value, setValue] = useState<number | null>(5);
    return (
      <div style={{ width: '180px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <NumberInput {...args} value={value} onValueChange={setValue} />
        <span
          style={{
            fontSize: '12px',
            fontFamily: 'var(--font-mono)',
            color: value === null ? 'var(--text-muted)' : 'var(--text-secondary)',
          }}
        >
          {value === null ? 'Value cleared (null)' : `Current value: ${value}`}
        </span>
      </div>
    );
  },
};
