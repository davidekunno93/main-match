export type SettingValue = number | boolean | string;

type BaseField = { label: string; help?: string };
export type NumberField = BaseField & {
    type: 'number';
    default: number;
    min: number;
    max: number;
    step: number;
    unit?: string;
};
export type ToggleField = BaseField & { type: 'toggle'; default: boolean };
export type SelectField = BaseField & {
    type: 'select';
    default: string;
    options: readonly { value: string; label: string }[];
};
export type SettingField = NumberField | ToggleField | SelectField;
export type SettingsSchema = Record<string, SettingField>;

type FieldValue<TField extends SettingField> = TField extends NumberField
    ? number
    : TField extends ToggleField
      ? boolean
      : string;

/** The values a schema produces, e.g. { rounds: number; hardMode: boolean }. */
export type SettingsValues<TSchema extends SettingsSchema> = { [K in keyof TSchema]: FieldValue<TSchema[K]> };

export const getDefaultSettings = (schema: SettingsSchema): Record<string, SettingValue> =>
    Object.fromEntries(Object.entries(schema).map(([key, field]) => [key, field.default]));

export const formatSetting = (field: SettingField, value: SettingValue) => {
    switch (field.type) {
        case 'number':
            return field.unit ? `${value} ${field.unit}` : String(value);
        case 'toggle':
            return value === true ? 'On' : 'Off';
        case 'select':
            return field.options.find((option) => option.value === value)?.label ?? '';
    }
};

export const isValidSetting = (field: SettingField, value: SettingValue) => {
    switch (field.type) {
        case 'number':
            return (
                typeof value === 'number' &&
                value >= field.min &&
                value <= field.max &&
                (value - field.min) % field.step === 0
            );
        case 'toggle':
            return typeof value === 'boolean';
        case 'select':
            return field.options.some((option) => option.value === value);
    }
};
