import { Info, ExternalLink, Calendar, FileText } from 'lucide-react';
import { SheetField } from '../services/sheetService';
import { SocialProfilesField } from './SocialProfilesField';

interface LeadFormProps {
  fields: SheetField[];
  values: Record<string, string>;
  onChange: (fieldName: string, value: string) => void;
  rowId?: string;
}

export function LeadForm({ fields, values, onChange, rowId }: LeadFormProps) {
  const getField = (name: string) => fields.find(f => f.field_name === name);
  const getValue = (name: string) => values[name] || '';
  const getOptions = (name: string) => {
    const field = getField(name);
    return (field?.field_options?.values as string[]) || [];
  };

  const renderField = (field: SheetField | undefined, placeholder?: string) => {
    if (!field) return null;

    const value = getValue(field.field_name);
    // Custom label mapping
    const labelMap: Record<string, string> = {
      businessName: 'Business Name',
      business_name: 'Business Name',
      platform: 'Business Name', // Backward compatibility
      leadName: 'Lead Name',
      lead_name: 'Lead Name',
      socialLink: 'Social',
      social_link: 'Social',
      websiteLink: 'Website',
      website_link: 'Website',
      profileLink: 'Website', // Backward compatibility
      profile_link: 'Website', // Backward compatibility (snake_case)
      leadQuality: 'Lead Quality',
      lead_quality: 'Lead Quality',
      firstDM: 'First DM',
      first_dm: 'First DM',
      lastMessageDate: 'Last Message Date',
      last_message_date: 'Last Message Date',
      nextFollowUpDate: 'Next Follow-Up Date',
      next_follow_up_date: 'Next Follow-Up Date',
      followUpCount: 'Follow-Up Count',
      follow_up_count: 'Follow-Up Count',
      outreachType: 'Outreach Type',
      outreach_type: 'Outreach Type',
      offerType: 'Offer Type',
      offer_type: 'Offer Type',
      revenuePotential: 'Revenue Potential',
      revenue_potential: 'Revenue Potential',
      painPoint: 'Pain Point',
      pain_point: 'Pain Point',
    };
    const label = labelMap[field.field_name] || field.field_name.replace(/([A-Z])/g, ' $1').replace(/_/g, ' ').replace(/^./, str => str.toUpperCase()).trim();

    switch (field.field_type) {
      case 'text':
        return (
          <div key={field.id}>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              {label}
              {field.required && <span className="text-red-500 ml-1">*</span>}
            </label>
            <input
              type="text"
              value={value}
              onChange={(e) => onChange(field.field_name, e.target.value)}
              placeholder={placeholder || `Enter ${label.toLowerCase()}`}
              required={field.required}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm transition-all"
            />
          </div>
        );

      case 'url':
        return (
          <div key={field.id} className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1.5 flex items-center gap-1">
              {label}
              <ExternalLink className="w-3 h-3 text-gray-400" />
              {field.required && <span className="text-red-500 ml-1">*</span>}
            </label>
            <input
              type="url"
              value={value}
              onChange={(e) => onChange(field.field_name, e.target.value)}
              placeholder={placeholder || (field.field_name === 'websiteLink' || field.field_name === 'profileLink' ? "https://example.com" : "https://...")}
              required={field.required}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm shadow-sm"
            />
          </div>
        );

      case 'enum':
        const options = getOptions(field.field_name);
        return (
          <div key={field.id}>
            <label className="block text-sm font-medium text-gray-700 mb-1.5 flex items-center gap-1">
              {label}
              {field.field_name === 'status' || field.field_name === 'leadQuality' || 
               field.field_name === 'outreachType' || field.field_name === 'revenuePotential' ? (
                <div className="group relative">
                  <Info className="w-3 h-3 text-gray-400 cursor-help" />
                  <div className="absolute left-0 bottom-full mb-2 hidden group-hover:block z-10">
                    <div className="bg-gray-900 text-white text-xs rounded py-1 px-2 whitespace-nowrap">
                      {getTooltip(field.field_name)}
                    </div>
                  </div>
                </div>
              ) : null}
              {field.required && <span className="text-red-500 ml-1">*</span>}
            </label>
            <select
              value={value}
              onChange={(e) => onChange(field.field_name, e.target.value)}
              required={field.required}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
            >
              <option value="">Select {label.toLowerCase()}</option>
              {options.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
        );

      case 'date':
        return (
          <div key={field.id}>
            <label className="block text-sm font-medium text-gray-700 mb-1.5 flex items-center gap-1">
              {label}
              {field.field_name === 'nextFollowUpDate' && <Calendar className="w-3 h-3 text-gray-400" />}
              {field.required && <span className="text-red-500 ml-1">*</span>}
            </label>
            <input
              type="date"
              value={value}
              onChange={(e) => onChange(field.field_name, e.target.value)}
              required={field.required}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
            />
          </div>
        );

      case 'number':
        return (
          <div key={field.id}>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              {label}
              {field.required && <span className="text-red-500 ml-1">*</span>}
            </label>
            <input
              type="number"
              value={value}
              onChange={(e) => onChange(field.field_name, e.target.value)}
              placeholder={placeholder || "0"}
              required={field.required}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
            />
          </div>
        );

      case 'boolean':
        return (
          <div key={field.id}>
            <div className="flex items-center pt-6">
              <input
                type="checkbox"
                id={field.id}
                checked={value === 'true'}
                onChange={(e) => onChange(field.field_name, e.target.checked.toString())}
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <label htmlFor={field.id} className="ml-2 text-sm font-medium text-gray-700">
                {label}
              </label>
            </div>
          </div>
        );

      case 'longtext':
        return (
          <div key={field.id}>
            <label className="block text-sm font-medium text-gray-700 mb-1.5 flex items-center gap-1">
              {label}
              {field.field_name === 'painPoint' || field.field_name === 'notes' ? (
                <div className="group relative">
                  <Info className="w-3 h-3 text-gray-400 cursor-help" />
                  <div className="absolute left-0 bottom-full mb-2 hidden group-hover:block z-10">
                    <div className="bg-gray-900 text-white text-xs rounded py-1 px-2 whitespace-nowrap shadow-lg">
                      {getTooltip(field.field_name)}
                    </div>
                  </div>
                </div>
              ) : null}
              {field.field_name === 'notes' && <FileText className="w-3 h-3 text-gray-400" />}
              {field.required && <span className="text-red-500 ml-1">*</span>}
            </label>
            <textarea
              value={value}
              onChange={(e) => onChange(field.field_name, e.target.value)}
              placeholder={placeholder || `Enter ${label.toLowerCase()}`}
              required={field.required}
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm resize-none transition-all"
            />
          </div>
        );

      default:
        return null;
    }
  };

  const getTooltip = (fieldName: string): string => {
    const tooltips: Record<string, string> = {
      painPoint: 'Main problem or challenge the lead is facing',
      revenuePotential: 'Estimated revenue range for this lead',
      leadQuality: 'Hot: High interest | Warm: Moderate interest | Cold: Low interest',
      outreachType: 'Type of outreach method used to contact the lead',
      status: 'Current stage in the sales pipeline',
    };
    return tooltips[fieldName] || '';
  };

  // Priority fields (shown first)
  const priorityFields = [
    'leadName',
    'businessName',
    'platform', // Backward compatibility
    'socialLink',
    'social_link',
    'websiteLink',
    'profileLink', // Backward compatibility
  ];

  // Left column fields
  const leftFields = [
    'leadName',
    'businessName',
    'platform', // Backward compatibility
    'socialLink',
    'social_link',
    'websiteLink',
    'profileLink', // Backward compatibility
    'country',
    'leadQuality',
    'outreachType',
    'offerType',
  ];

  // Right column fields (excluding replied which goes at bottom)
  const rightFields = [
    'firstDM',
    'lastMessageDate',
    'nextFollowUpDate',
    'followUpCount',
    'status',
    'revenuePotential',
  ];

  // Checkbox fields (shown separately)
  const checkboxFields = ['replied'];

  // Full width fields
  const fullWidthFields = ['painPoint', 'notes'];

  // Organize ALL fields into categories
  const priorityFieldsList: SheetField[] = [];
  const leftColumnFields: SheetField[] = [];
  const rightColumnFields: SheetField[] = [];
  const checkboxFieldsList: SheetField[] = [];
  const fullWidthFieldsList: SheetField[] = [];
  const otherFields: SheetField[] = [];

  // Sort ALL fields from database into their categories
  fields.forEach(field => {
    if (priorityFields.includes(field.field_name)) {
      priorityFieldsList.push(field);
    } else if (field.field_type === 'boolean') {
      checkboxFieldsList.push(field);
    } else if (field.field_type === 'longtext' && (field.field_name === 'painPoint' || field.field_name === 'notes')) {
      fullWidthFieldsList.push(field);
    } else if (leftFields.includes(field.field_name)) {
      leftColumnFields.push(field);
    } else if (rightFields.includes(field.field_name)) {
      rightColumnFields.push(field);
    } else if (checkboxFields.includes(field.field_name)) {
      checkboxFieldsList.push(field);
    } else if (fullWidthFields.includes(field.field_name)) {
      fullWidthFieldsList.push(field);
    } else {
      // Add all other fields - distribute them between columns
      otherFields.push(field);
    }
  });

  // Sort priority fields by display_order
  priorityFieldsList.sort((a, b) => a.display_order - b.display_order);

  // Sort all columns by display_order
  leftColumnFields.sort((a, b) => a.display_order - b.display_order);
  rightColumnFields.sort((a, b) => a.display_order - b.display_order);
  checkboxFieldsList.sort((a, b) => a.display_order - b.display_order);
  fullWidthFieldsList.sort((a, b) => a.display_order - b.display_order);
  otherFields.sort((a, b) => a.display_order - b.display_order);

  // Distribute other fields between left and right columns
  const otherLeftFields = otherFields.filter((_, index) => index % 2 === 0);
  const otherRightFields = otherFields.filter((_, index) => index % 2 === 1);

  return (
    <div className="space-y-6">
      {/* Priority Fields Section - Lead Name, Business Name, Social, Website */}
      <div>
        <h3 className="text-sm font-semibold text-gray-900 mb-4 pb-2 border-b border-gray-200">
          Basic Information
        </h3>
        <div className="grid grid-cols-2 gap-x-6 gap-y-4">
          {priorityFieldsList.map(field => (
            <div key={field.id}>
              {renderField(field)}
            </div>
          ))}
        </div>
      </div>

      {/* Lead Details Section */}
      <div>
        <h3 className="text-sm font-semibold text-gray-900 mb-4 pb-2 border-b border-gray-200">
          Lead Details
        </h3>
        <div className="grid grid-cols-2 gap-x-6 gap-y-0">
          <div className="space-y-4">
            {leftColumnFields.filter(f => !priorityFields.includes(f.field_name)).map(field => renderField(field))}
            {otherLeftFields.map(field => (
              <div key={field.id}>
                {renderField(field)}
              </div>
            ))}
          </div>
          <div className="space-y-4">
            {rightColumnFields.map(field => renderField(field))}
            {otherRightFields.map(field => (
              <div key={field.id}>
                {renderField(field)}
              </div>
            ))}
          </div>
        </div>
        
        {/* Checkbox fields */}
        {checkboxFieldsList.length > 0 && (
          <div className="mt-6 pt-4 border-t border-gray-100">
            <div className="grid grid-cols-2 gap-6">
              {checkboxFieldsList.map(field => (
                <div key={field.id}>
                  {renderField(field)}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Full Width Sections */}
      {fullWidthFieldsList.map(field => (
        <div key={field.id} className="pt-4 border-t border-gray-200">
          <h3 className="text-sm font-semibold text-gray-900 mb-4">
            {field.field_name === 'painPoint' ? 'Pain Point' : 'Notes'}
          </h3>
          {renderField(field)}
        </div>
      ))}

      {/* Social Profiles */}
      {rowId && (
        <div className="pt-4 border-t border-gray-200">
          <h3 className="text-sm font-semibold text-gray-900 mb-4">Social Profiles</h3>
          <SocialProfilesField rowId={rowId} />
        </div>
      )}
    </div>
  );
}

