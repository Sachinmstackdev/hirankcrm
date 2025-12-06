import { SheetField } from '../services/sheetService';
import { Input } from './Input';

interface DynamicFormProps {
  fields: SheetField[];
  values: Record<string, string>;
  onChange: (fieldName: string, value: string) => void;
}

export function DynamicForm({ fields, values, onChange }: DynamicFormProps) {
  const renderField = (field: SheetField) => {
    const value = values[field.field_name] || '';

    switch (field.field_type) {
      case 'text':
      case 'url':
        return (
          <Input
            key={field.id}
            label={field.field_name.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase()).trim()}
            value={value}
            onChange={(v) => onChange(field.field_name, v)}
            placeholder={`Enter ${field.field_name.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase()).trim()}`}
            type={field.field_type === 'url' ? 'url' : 'text'}
            required={field.required}
          />
        );

      case 'longtext':
        return (
          <Input
            key={field.id}
            label={field.field_name.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase()).trim()}
            value={value}
            onChange={(v) => onChange(field.field_name, v)}
            placeholder={`Enter ${field.field_name.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase()).trim()}`}
            required={field.required}
            textarea
            rows={4}
          />
        );

      case 'number':
        return (
          <Input
            key={field.id}
            label={field.field_name.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase()).trim()}
            value={value}
            onChange={(v) => onChange(field.field_name, v)}
            placeholder={`Enter ${field.field_name.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase()).trim()}`}
            type="number"
            required={field.required}
          />
        );

      case 'date':
        return (
          <Input
            key={field.id}
            label={field.field_name.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase()).trim()}
            value={value}
            onChange={(v) => onChange(field.field_name, v)}
            type="date"
            required={field.required}
          />
        );

      case 'boolean':
        return (
          <div key={field.id} className="mb-4 flex items-center">
            <input
              type="checkbox"
              id={field.id}
              checked={value === 'true'}
              onChange={(e) => onChange(field.field_name, e.target.checked.toString())}
              className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
            />
            <label htmlFor={field.id} className="ml-2 text-sm font-medium text-gray-700">
              {field.field_name.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase()).trim()}
            </label>
          </div>
        );

      case 'enum':
        const options = (field.field_options?.values as string[]) || [];
        return (
          <div key={field.id} className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {field.field_name.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase()).trim()}
              {field.required && <span className="text-red-500 ml-1">*</span>}
            </label>
            <select
              value={value}
              onChange={(e) => onChange(field.field_name, e.target.value)}
              required={field.required}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Select an option</option>
              {options.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="space-y-4">
      {fields.map((field, index) => (
        <div key={field.id}>
          {index > 0 && <div className="border-t border-gray-200 my-4" />}
          {renderField(field)}
        </div>
      ))}
    </div>
  );
}
