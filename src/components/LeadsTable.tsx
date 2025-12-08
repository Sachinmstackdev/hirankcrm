import { Edit2, Trash2, ExternalLink, Calendar, FileText, AlertTriangle, CheckCircle2, Circle } from 'lucide-react';
import { useState, useEffect } from 'react';
import { SheetField, SheetRow } from '../services/sheetService';
import { socialProfilesService, SocialProfile } from '../services/socialProfilesService';

interface LeadsTableProps {
  fields: SheetField[];
  rows: SheetRow[];
  onEdit: (row: SheetRow) => void;
  onDelete: (rowId: string) => void;
}

// Unified columns array in EXACT order
const UNIFIED_COLUMNS = [
  'leadName',
  'businessName',
  'social',
  'profileLink',
  'country',
  'leadQuality',
  'outreachType',
  'offerType',
  'firstDM',
  'lastMessageDate',
  'nextFollowUpDate',
  'followUpCount',
  'status',
  'revenuePotential',
  'painPoint',
  'notes',
  'replied',
  'actions',
] as const;

type ColumnKey = typeof UNIFIED_COLUMNS[number];

interface ColumnConfig {
  key: ColumnKey;
  label: string;
  width: string;
  getValue: (row: SheetRow) => string;
  render?: (value: string, row: SheetRow) => React.ReactNode;
}

export function LeadsTable({ fields, rows, onEdit, onDelete }: LeadsTableProps) {
  const today = new Date().toISOString().split('T')[0];
  const [socialProfilesMap, setSocialProfilesMap] = useState<Record<string, SocialProfile[]>>({});

  // Load social profiles for all rows
  useEffect(() => {
    const loadSocialProfiles = async () => {
      const profilesMap: Record<string, SocialProfile[]> = {};
      await Promise.all(
        rows.map(async (row) => {
          try {
            const profiles = await socialProfilesService.getByRow(row.id);
            profilesMap[row.id] = profiles;
          } catch (error) {
            console.error(`Error loading social profiles for row ${row.id}:`, error);
            profilesMap[row.id] = [];
          }
        })
      );
      setSocialProfilesMap(profilesMap);
    };

    if (rows.length > 0) {
      loadSocialProfiles();
    }
  }, [rows]);

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      lead: 'bg-gray-100 text-gray-800',
      contacted: 'bg-blue-100 text-blue-800',
      replied: 'bg-teal-100 text-teal-800',
      call_scheduled: 'bg-orange-100 text-orange-800',
      proposal_sent: 'bg-purple-100 text-purple-800',
      closed_won: 'bg-green-100 text-green-800',
      closed_lost: 'bg-red-100 text-red-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getQualityColor = (quality: string) => {
    const colors: Record<string, string> = {
      hot: 'bg-red-100 text-red-800',
      warm: 'bg-orange-100 text-orange-800',
      cold: 'bg-blue-100 text-blue-800',
    };
    return colors[quality] || 'bg-gray-100 text-gray-800';
  };

  const getOutreachTypeColor = (type: string) => {
    return 'bg-indigo-100 text-indigo-800';
  };

  const getOfferTypeColor = (type: string) => {
    return type === 'white' ? 'bg-sky-100 text-sky-800' : 'bg-red-100 text-red-800';
  };

  const getRowHighlight = (row: SheetRow) => {
    const nextFollowUp = row.values.nextFollowUpDate || row.values.next_follow_up_date;
    if (nextFollowUp && nextFollowUp < today) {
      return 'bg-red-50';
    }
    if (nextFollowUp === today) {
      return 'bg-yellow-50';
    }
    return '';
  };

  const shouldShowWarning = (row: SheetRow) => {
    const followUpCount = parseInt(row.values.followUpCount || row.values.follow_up_count || '0') || 0;
    const replied = row.values.replied === 'true';
    return followUpCount >= 3 && !replied;
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '-';
    try {
      return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    } catch {
      return dateStr;
    }
  };

  const truncate = (text: string, length: number) => {
    if (!text) return '-';
    return text.length > length ? text.substring(0, length) + '...' : text;
  };

  // Helper to get field value with backward compatibility
  const getFieldValue = (row: SheetRow, fieldName: string): string => {
    // Check new field name first, then old variants
    if (fieldName === 'businessName') {
      return row.values.businessName || row.values.business_name || row.values.platform || '';
    }
    if (fieldName === 'profileLink') {
      return row.values.websiteLink || row.values.website_link || row.values.profileLink || row.values.profile_link || '';
    }
    // For other fields, check both camelCase and snake_case
    const variants = [
      fieldName,
      fieldName.replace(/([A-Z])/g, '_$1').toLowerCase(),
      fieldName.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase()),
    ];
    for (const variant of variants) {
      if (row.values[variant] !== undefined && row.values[variant] !== null && row.values[variant] !== '') {
        return String(row.values[variant]);
      }
    }
    return '';
  };

  // Build unified columns configuration
  const columns: ColumnConfig[] = UNIFIED_COLUMNS.map((key): ColumnConfig => {
    const baseConfig: ColumnConfig = {
      key,
      label: key === 'leadName' ? 'Lead Name' :
             key === 'businessName' ? 'Business Name' :
             key === 'social' ? 'Social' :
             key === 'profileLink' ? 'Website' :
             key === 'leadQuality' ? 'Lead Quality' :
             key === 'outreachType' ? 'Outreach Type' :
             key === 'offerType' ? 'Offer Type' :
             key === 'firstDM' ? 'First DM' :
             key === 'lastMessageDate' ? 'Last Message Date' :
             key === 'nextFollowUpDate' ? 'Next Follow-Up' :
             key === 'followUpCount' ? 'Follow-Up Count' :
             key === 'revenuePotential' ? 'Revenue Potential' :
             key === 'painPoint' ? 'Pain Point' :
             key === 'actions' ? 'Actions' :
             key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase()),
      width: key === 'leadName' ? 'w-[160px]' :
             key === 'businessName' ? 'w-[120px]' :
             key === 'social' ? 'w-[220px]' :
             key === 'profileLink' ? 'w-[200px]' :
             key === 'country' ? 'w-[120px]' :
             key === 'leadQuality' ? 'w-[120px]' :
             key === 'outreachType' ? 'w-[150px]' :
             key === 'offerType' ? 'w-[120px]' :
             key === 'firstDM' ? 'w-[140px]' :
             key === 'lastMessageDate' ? 'w-[140px]' :
             key === 'nextFollowUpDate' ? 'w-[140px]' :
             key === 'followUpCount' ? 'w-[120px]' :
             key === 'status' ? 'w-[140px]' :
             key === 'revenuePotential' ? 'w-[160px]' :
             key === 'painPoint' ? 'w-[220px]' :
             key === 'notes' ? 'w-[220px]' :
             key === 'replied' ? 'w-[100px]' :
             key === 'actions' ? 'w-[100px]' : 'w-auto',
      getValue: (row) => getFieldValue(row, key),
    };

    // Add custom renderers for specific columns
    if (key === 'status') {
      baseConfig.render = (value) => {
        if (!value) return <span className="text-gray-400">-</span>;
        return (
          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(value)}`}>
            {value.replace(/_/g, ' ')}
          </span>
        );
      };
    } else if (key === 'leadQuality') {
      baseConfig.render = (value) => {
        if (!value) return <span className="text-gray-400">-</span>;
        return (
          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getQualityColor(value)}`}>
            {value}
          </span>
        );
      };
    } else if (key === 'outreachType') {
      baseConfig.render = (value) => {
        if (!value) return <span className="text-gray-400">-</span>;
        return (
          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getOutreachTypeColor(value)}`}>
            {value.replace(/_/g, ' ')}
          </span>
        );
      };
    } else if (key === 'offerType') {
      baseConfig.render = (value) => {
        if (!value) return <span className="text-gray-400">-</span>;
        return (
          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getOfferTypeColor(value)}`}>
            {value}
          </span>
        );
      };
    } else if (key === 'social') {
      baseConfig.getValue = () => '';
      baseConfig.render = (_, row) => {
        const profiles = socialProfilesMap[row.id] || [];
        if (profiles.length === 0) {
          return <span className="text-gray-400">-</span>;
        }
        return (
          <div className="flex flex-wrap gap-1.5" onClick={(e) => e.stopPropagation()}>
            {profiles.map((profile) => {
              const url = profile.profile_link.startsWith('http://') || profile.profile_link.startsWith('https://') 
                ? profile.profile_link 
                : `https://${profile.profile_link}`;
              return (
                <a
                  key={profile.id}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-2 py-1 bg-blue-50 text-blue-700 rounded text-xs hover:bg-blue-100 transition-colors cursor-pointer border border-blue-200 hover:border-blue-300"
                  title={`${profile.platform}: ${profile.profile_link}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    window.open(url, '_blank', 'noopener,noreferrer');
                  }}
                >
                  <ExternalLink className="w-3 h-3 flex-shrink-0" />
                  <span className="truncate max-w-[120px] capitalize">{profile.platform}</span>
                </a>
              );
            })}
          </div>
        );
      };
    } else if (key === 'profileLink') {
      baseConfig.render = (value) => {
        if (!value) return <span className="text-gray-400">-</span>;
        const url = value.startsWith('http://') || value.startsWith('https://') ? value : `https://${value}`;
        return (
          <div onClick={(e) => e.stopPropagation()}>
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-800 hover:underline transition-all font-semibold cursor-pointer px-3 py-1.5 rounded-md hover:bg-blue-50 border border-blue-200 hover:border-blue-300"
              title={`Click to open website: ${value}`}
              onClick={(e) => {
                e.stopPropagation();
                window.open(url, '_blank', 'noopener,noreferrer');
              }}
            >
              <ExternalLink className="w-4 h-4 flex-shrink-0" />
              <span className="truncate max-w-[180px]">{value}</span>
            </a>
          </div>
        );
      };
    } else if (key === 'painPoint' || key === 'notes') {
      baseConfig.render = (value) => {
        const truncated = truncate(value, 25);
        if (!value || truncated === '-') return <span className="text-gray-400">-</span>;
        return (
          <div className="group relative">
            <span className="block truncate max-w-[200px]">{truncated}</span>
            {value && value.length > 25 && (
              <div className="absolute left-0 bottom-full mb-2 hidden group-hover:block z-20 pointer-events-none">
                <div className="bg-gray-900 text-white text-xs rounded py-2 px-3 max-w-xs shadow-lg whitespace-normal">
                  {value}
                </div>
              </div>
            )}
          </div>
        );
      };
    } else if (key === 'firstDM' || key === 'lastMessageDate' || key === 'nextFollowUpDate') {
      baseConfig.render = (value) => formatDate(value);
    } else if (key === 'replied') {
      baseConfig.render = (value) => {
        return value === 'true' ? (
          <CheckCircle2 className="w-5 h-5 text-green-600" title="Replied" />
        ) : (
          <Circle className="w-5 h-5 text-gray-300" title="Not replied" />
        );
      };
    } else if (key === 'actions') {
      baseConfig.getValue = () => '';
      baseConfig.render = (_, row) => {
        return (
          <div className="flex items-center justify-end gap-2">
            <button
              onClick={() => onEdit(row)}
              className="text-blue-600 hover:text-blue-900 transition-colors p-1.5 hover:bg-blue-50 rounded"
              title="Edit lead"
            >
              <Edit2 className="w-4 h-4" />
            </button>
            <button
              onClick={() => onDelete(row.id)}
              className="text-red-600 hover:text-red-900 transition-colors p-1.5 hover:bg-red-50 rounded"
              title="Delete lead"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        );
      };
    }

    return baseConfig;
  });

  if (rows.length === 0) {
    return (
      <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
        <p className="text-gray-500">No leads found. Click "Add Lead" to get started.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg bg-white shadow-sm pb-2" style={{ scrollbarWidth: 'none' }}>
      <table className="" style={{ width: 'max-content', minWidth: '100%' }}>
        <thead className="bg-gray-50">
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                className={`px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider ${column.width} ${
                  column.key === 'leadName' ? 'sticky left-0 bg-gray-50 z-10 shadow-sm' : ''
                } ${column.key === 'actions' ? 'text-right sticky right-0 bg-gray-50 z-10 shadow-sm' : ''}`}
              >
                <div className={`flex items-center gap-1.5 ${column.key === 'actions' ? 'justify-end' : ''}`}>
                  {column.key === 'nextFollowUpDate' && <Calendar className="w-3 h-3 text-gray-500" />}
                  {column.key === 'notes' && <FileText className="w-3 h-3 text-gray-500" />}
                  {(column.key === 'profileLink' || column.key === 'social') && <ExternalLink className="w-3 h-3 text-gray-500" />}
                  <span>{column.label}</span>
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="bg-white">
          {rows.map((row) => {
            const highlight = getRowHighlight(row);
            const warning = shouldShowWarning(row);
            return (
              <tr
                key={row.id}
                className={`hover:bg-gray-50 transition-colors ${highlight} bg-white`}
              >
                {columns.map((column) => {
                  const value = column.getValue(row);
                  const cellKey = `${row.id}-${column.key}`;
                  
                  return (
                    <td
                      key={cellKey}
                      className={`px-4 py-3 text-sm text-gray-900 ${column.width} ${
                        column.key === 'leadName' ? 'sticky left-0 bg-inherit z-10 font-medium whitespace-nowrap shadow-sm' : 
                        column.key === 'actions' ? 'text-right sticky right-0 bg-inherit z-10 whitespace-nowrap shadow-sm' :
                        column.key === 'social' || column.key === 'profileLink' ? 'whitespace-normal' :
                        column.key === 'painPoint' || column.key === 'notes' ? 'whitespace-normal' : 'whitespace-nowrap'
                      }`}
                    >
                      {column.render ? (
                        column.render(value, row)
                      ) : value ? (
                        value
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                      {column.key === 'leadName' && warning && (
                        <AlertTriangle className="w-4 h-4 text-orange-500 inline-block ml-2" title="3+ follow-ups without reply" />
                      )}
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

