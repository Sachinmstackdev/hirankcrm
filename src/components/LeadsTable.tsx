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

  // Check if any row has social profiles
  const hasSocialProfiles = Object.values(socialProfilesMap).some(profiles => profiles.length > 0);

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
    const nextFollowUp = row.values.nextFollowUpDate;
    if (nextFollowUp && nextFollowUp < today) {
      return 'bg-red-50';
    }
    if (nextFollowUp === today) {
      return 'bg-yellow-50';
    }
    return '';
  };

  const shouldShowWarning = (row: SheetRow) => {
    const followUpCount = parseInt(row.values.followUpCount || '0') || 0;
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

  // Define column order - ALL fields must be included
  // Support both 'businessName' (new) and 'platform' (old) for backward compatibility
  const columnOrder = [
    'leadName',
    'businessName',
    'platform', // Backward compatibility
    'websiteLink',
    'profileLink', // Backward compatibility - will display as "Website"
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
  ];

  // Get all fields in the specified order, including any fields not in the order
  const orderedFields: SheetField[] = [];
  const processedFieldNames = new Set<string>();

  // Add fields in specified order
  columnOrder.forEach(fieldName => {
    // Skip profileLink if websiteLink already exists
    if (fieldName === 'profileLink' && processedFieldNames.has('websiteLink')) {
      return;
    }
    const field = fields.find(f => f.field_name === fieldName);
    if (field) {
      orderedFields.push(field);
      processedFieldNames.add(fieldName);
    }
  });

  // Add any remaining fields that weren't in the order
  fields.forEach(field => {
    if (!processedFieldNames.has(field.field_name)) {
      orderedFields.push(field);
    }
  });

  const getColumnWidth = (fieldName: string) => {
    const widths: Record<string, string> = {
      leadName: 'w-[160px]',
      businessName: 'w-[120px]',
      platform: 'w-[120px]', // Backward compatibility
      websiteLink: 'w-[200px]',
      profileLink: 'w-[200px]', // Backward compatibility
      country: 'w-[120px]',
      leadQuality: 'w-[120px]',
      outreachType: 'w-[150px]',
      offerType: 'w-[120px]',
      firstDM: 'w-[140px]',
      lastMessageDate: 'w-[140px]',
      nextFollowUpDate: 'w-[140px]',
      followUpCount: 'w-[120px]',
      status: 'w-[140px]',
      revenuePotential: 'w-[160px]',
      painPoint: 'w-[220px]',
      notes: 'w-[220px]',
      replied: 'w-[100px]',
    };
    return widths[fieldName] || 'w-auto';
  };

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
            {orderedFields.map((field) => (
              <th
                key={field.id}
                className={`px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider ${getColumnWidth(field.field_name)} ${
                  field.field_name === 'leadName' ? 'sticky left-0 bg-gray-50 z-10 shadow-sm' : ''
                }`}
              >
                <div className="flex items-center gap-1.5">
                  {field.field_name === 'nextFollowUpDate' && <Calendar className="w-3 h-3 text-gray-500" />}
                  {field.field_name === 'notes' && <FileText className="w-3 h-3 text-gray-500" />}
                  {(field.field_name === 'websiteLink' || field.field_name === 'website_link' || field.field_name === 'profileLink' || field.field_name === 'profile_link') && <ExternalLink className="w-3 h-3 text-gray-500" />}
                  <span>
                    {field.field_name === 'businessName' || field.field_name === 'business_name' || field.field_name === 'platform' ? 'Business Name' :
                     field.field_name === 'leadName' || field.field_name === 'lead_name' ? 'Lead Name' :
                     field.field_name === 'websiteLink' || field.field_name === 'website_link' || field.field_name === 'profileLink' || field.field_name === 'profile_link' ? 'Website' :
                     field.field_name === 'leadQuality' || field.field_name === 'lead_quality' ? 'Lead Quality' :
                     field.field_name === 'firstDM' || field.field_name === 'first_dm' ? 'First DM' :
                     field.field_name === 'lastMessageDate' || field.field_name === 'last_message_date' ? 'Last Message Date' :
                     field.field_name === 'nextFollowUpDate' || field.field_name === 'next_follow_up_date' ? 'Next Follow-Up Date' :
                     field.field_name === 'followUpCount' || field.field_name === 'follow_up_count' ? 'Follow-Up Count' :
                     field.field_name === 'outreachType' || field.field_name === 'outreach_type' ? 'Outreach Type' :
                     field.field_name === 'offerType' || field.field_name === 'offer_type' ? 'Offer Type' :
                     field.field_name === 'revenuePotential' || field.field_name === 'revenue_potential' ? 'Revenue Potential' :
                     field.field_name === 'painPoint' || field.field_name === 'pain_point' ? 'Pain Point' :
                     field.field_name.replace(/([A-Z])/g, ' $1').replace(/_/g, ' ').replace(/^./, str => str.toUpperCase()).trim()}
                  </span>
                </div>
              </th>
            ))}
            {hasSocialProfiles && (
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider w-[200px]">
                Social Profiles
              </th>
            )}
            <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700 uppercase tracking-wider sticky right-0 bg-gray-50 z-10 shadow-sm min-w-[100px]">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="bg-white">
          {rows.map((row, index) => {
            const highlight = getRowHighlight(row);
            const warning = shouldShowWarning(row);
            return (
              <tr
                key={row.id}
                className={`hover:bg-gray-50 transition-colors ${highlight} bg-white`}
              >
                {orderedFields.map((field) => {
                  const value = row.values[field.field_name] || '';
                  const cellKey = `${row.id}-${field.id}`;

                  return (
                    <td
                      key={cellKey}
                      className={`px-4 py-3 text-sm text-gray-900 ${getColumnWidth(field.field_name)} ${
                        field.field_name === 'leadName' ? 'sticky left-0 bg-inherit z-10 font-medium whitespace-nowrap shadow-sm' : 
                        field.field_name === 'websiteLink' || field.field_name === 'website_link' || field.field_name === 'profileLink' || field.field_name === 'profile_link' ? 'whitespace-normal' :
                        field.field_name === 'painPoint' || field.field_name === 'notes' ? 'whitespace-normal' : 'whitespace-nowrap'
                      }`}
                    >
                      {field.field_name === 'status' && value ? (
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(value)}`}>
                          {value.replace(/_/g, ' ')}
                        </span>
                      ) : field.field_name === 'leadQuality' && value ? (
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getQualityColor(value)}`}>
                          {value}
                        </span>
                      ) : field.field_name === 'outreachType' && value ? (
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getOutreachTypeColor(value)}`}>
                          {value.replace(/_/g, ' ')}
                        </span>
                      ) : field.field_name === 'offerType' && value ? (
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getOfferTypeColor(value)}`}>
                          {value}
                        </span>
                      ) : (field.field_name === 'websiteLink' || field.field_name === 'website_link' || field.field_name === 'profileLink' || field.field_name === 'profile_link') && value ? (
                        <div onClick={(e) => e.stopPropagation()}>
                          <a
                            href={value.startsWith('http://') || value.startsWith('https://') ? value : `https://${value}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-800 hover:underline transition-all font-semibold cursor-pointer px-3 py-1.5 rounded-md hover:bg-blue-50 border border-blue-200 hover:border-blue-300"
                            title={`Click to open website: ${value}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              const url = value.startsWith('http://') || value.startsWith('https://') ? value : `https://${value}`;
                              window.open(url, '_blank', 'noopener,noreferrer');
                            }}
                          >
                            <ExternalLink className="w-4 h-4 flex-shrink-0" />
                            <span className="truncate max-w-[180px]">{value}</span>
                          </a>
                        </div>
                      ) : field.field_name === 'replied' ? (
                        value === 'true' ? (
                          <CheckCircle2 className="w-5 h-5 text-green-600" title="Replied" />
                        ) : (
                          <Circle className="w-5 h-5 text-gray-300" title="Not replied" />
                        )
                      ) : field.field_name === 'painPoint' || field.field_name === 'notes' ? (
                        <div className="group relative">
                          <span className="block truncate max-w-[200px]">{truncate(value, 25)}</span>
                          {value && value.length > 25 && (
                            <div className="absolute left-0 bottom-full mb-2 hidden group-hover:block z-20 pointer-events-none">
                              <div className="bg-gray-900 text-white text-xs rounded py-2 px-3 max-w-xs shadow-lg whitespace-normal">
                                {value}
                              </div>
                            </div>
                          )}
                        </div>
                      ) : field.field_type === 'date' ? (
                        formatDate(value)
                      ) : field.field_type === 'boolean' && field.field_name !== 'replied' ? (
                        value === 'true' ? (
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                            Yes
                          </span>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )
                      ) : value ? (
                        value
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                      {field.field_name === 'leadName' && warning && (
                        <AlertTriangle className="w-4 h-4 text-orange-500 inline-block ml-2" title="3+ follow-ups without reply" />
                      )}
                    </td>
                  );
                })}
                {hasSocialProfiles && (
                  <td className="px-4 py-3 text-sm text-gray-900 w-[200px]" onClick={(e) => e.stopPropagation()}>
                    <div className="flex flex-wrap gap-1.5">
                      {socialProfilesMap[row.id]?.map((profile) => (
                        <a
                          key={profile.id}
                          href={profile.profile_link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2 py-1 bg-blue-50 text-blue-700 rounded text-xs hover:bg-blue-100 transition-colors cursor-pointer"
                          title={`${profile.platform}: ${profile.profile_link}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            window.open(profile.profile_link, '_blank', 'noopener,noreferrer');
                          }}
                        >
                          <ExternalLink className="w-3 h-3" />
                          <span className="truncate max-w-[120px]">{profile.platform}</span>
                        </a>
                      ))}
                      {(!socialProfilesMap[row.id] || socialProfilesMap[row.id].length === 0) && (
                        <span className="text-gray-400 text-xs">-</span>
                      )}
                    </div>
                  </td>
                )}
                <td className="px-4 py-3 text-right text-sm font-medium sticky right-0 bg-inherit z-10 whitespace-nowrap w-[100px] shadow-sm">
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
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

