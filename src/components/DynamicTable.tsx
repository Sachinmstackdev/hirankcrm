import { Edit2, Trash2 } from 'lucide-react';
import { SheetField, SheetRow } from '../services/sheetService';

interface DynamicTableProps {
  fields: SheetField[];
  rows: SheetRow[];
  onEdit: (row: SheetRow) => void;
  onDelete: (rowId: string) => void;
  rowClassName?: (row: SheetRow) => string;
}

export function DynamicTable({ fields, rows, onEdit, onDelete, rowClassName }: DynamicTableProps) {
  const formatValue = (value: string, fieldType: string) => {
    if (!value) return '-';

    switch (fieldType) {
      case 'boolean':
        return value === 'true' ? (
          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
            Yes
          </span>
        ) : (
          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
            No
          </span>
        );
      case 'url':
        return (
          <a
            href={value}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 hover:text-blue-800 underline"
          >
            Link
          </a>
        );
      case 'date':
        return new Date(value).toLocaleDateString();
      case 'longtext':
        return value.length > 50 ? value.substring(0, 50) + '...' : value;
      default:
        return value;
    }
  };

  const getRowHighlight = (row: SheetRow) => {
    const followUpDate = row.values['follow_up_date'];
    if (!followUpDate) return '';

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const followUp = new Date(followUpDate);
    followUp.setHours(0, 0, 0, 0);

    if (followUp.getTime() === today.getTime()) {
      return 'bg-yellow-50';
    } else if (followUp < today) {
      return 'bg-red-50';
    }
    return '';
  };

  if (rows.length === 0) {
    return (
      <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
        <p className="text-gray-500">No data yet. Click "Add Row" to get started.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-gray-200">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            {fields.map((field) => (
              <th
                key={field.id}
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                {field.field_name.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase()).trim()}
              </th>
            ))}
            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {rows.map((row) => (
            <tr key={row.id} className={`hover:bg-gray-50 transition-colors ${rowClassName ? rowClassName(row) : getRowHighlight(row)}`}>
              {fields.map((field) => (
                <td key={field.id} className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {formatValue(row.values[field.field_name], field.field_type)}
                </td>
              ))}
              <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                <button
                  onClick={() => onEdit(row)}
                  className="text-blue-600 hover:text-blue-900 mr-3 transition-colors"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onDelete(row.id)}
                  className="text-red-600 hover:text-red-900 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
