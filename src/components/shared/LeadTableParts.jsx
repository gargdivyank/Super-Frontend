import React from 'react';
import {
  Users,
  Sparkles,
  Phone,
  Award,
  XCircle,
  ChevronsUpDown,
  ArrowUp,
  ArrowDown,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  User,
  Layers,
  Briefcase,
} from 'lucide-react';
import { getLeadStatusConfig } from '../../utils/leadHelpers';

export const LeadKpiCards = ({
  totalLeads,
  newLeads,
  contactedLeads,
  qualifiedLeads,
  lostLeads,
}) => (
  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
    <div className="bg-white rounded-xl border border-gray-200/90 p-4 shadow-sm flex items-center gap-3.5">
      <div className="h-11 w-11 rounded-full bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center shrink-0">
        <Users className="h-5 w-5" />
      </div>
      <div>
        <div className="text-2xl font-bold text-gray-900 leading-tight">
          {Number(totalLeads).toLocaleString()}
        </div>
        <div className="text-xs font-medium text-gray-500 mt-0.5">Total Leads</div>
      </div>
    </div>

    <div className="bg-white rounded-xl border border-gray-200/90 p-4 shadow-sm flex items-center gap-3.5">
      <div className="h-11 w-11 rounded-full bg-indigo-50 text-indigo-600 border border-indigo-100 flex items-center justify-center shrink-0">
        <Sparkles className="h-5 w-5" />
      </div>
      <div>
        <div className="text-2xl font-bold text-blue-600 leading-tight">
          {Number(newLeads).toLocaleString()}
        </div>
        <div className="text-xs font-medium text-gray-500 mt-0.5">New Leads</div>
      </div>
    </div>

    <div className="bg-white rounded-xl border border-gray-200/90 p-4 shadow-sm flex items-center gap-3.5">
      <div className="h-11 w-11 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center shrink-0">
        <Phone className="h-5 w-5" />
      </div>
      <div>
        <div className="text-2xl font-bold text-gray-900 leading-tight">
          {Number(contactedLeads).toLocaleString()}
        </div>
        <div className="text-xs font-medium text-gray-500 mt-0.5">Contacted</div>
      </div>
    </div>

    <div className="bg-white rounded-xl border border-gray-200/90 p-4 shadow-sm flex items-center gap-3.5">
      <div className="h-11 w-11 rounded-full bg-purple-50 text-purple-600 border border-purple-100 flex items-center justify-center shrink-0">
        <Award className="h-5 w-5" />
      </div>
      <div>
        <div className="text-2xl font-bold text-purple-600 leading-tight">
          {Number(qualifiedLeads).toLocaleString()}
        </div>
        <div className="text-xs font-medium text-gray-500 mt-0.5">Qualified</div>
      </div>
    </div>

    <div className="bg-white rounded-xl border border-gray-200/90 p-4 shadow-sm flex items-center gap-3.5">
      <div className="h-11 w-11 rounded-full bg-rose-50 text-rose-600 border border-rose-100 flex items-center justify-center shrink-0">
        <XCircle className="h-5 w-5" />
      </div>
      <div>
        <div className="text-2xl font-bold text-rose-600 leading-tight">
          {Number(lostLeads).toLocaleString()}
        </div>
        <div className="text-xs font-medium text-gray-500 mt-0.5">Lost Leads</div>
      </div>
    </div>
  </div>
);

export const LeadStatusBadge = ({ status }) => {
  const config = getLeadStatusConfig(status);
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-full border ${config.color}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${config.dotColor}`} />
      {config.text}
    </span>
  );
};

export const SortableHeaderCell = ({ label, field, sortBy, sortOrder, onSort }) => {
  const isActive = sortBy === field;
  return (
    <th className="px-4 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider select-none">
      <button
        type="button"
        onClick={() => onSort(field)}
        className="inline-flex items-center gap-1 hover:text-gray-800 transition-colors focus:outline-none"
      >
        <span>{label}</span>
        {isActive ? (
          sortOrder === 'asc' ? (
            <ArrowUp className="h-3.5 w-3.5 text-blue-600" />
          ) : (
            <ArrowDown className="h-3.5 w-3.5 text-blue-600" />
          )
        ) : (
          <ChevronsUpDown className="h-3.5 w-3.5 text-gray-400" />
        )}
      </button>
    </th>
  );
};

export const LeadExpandedPanel = ({ lead, leadKey, onUpdateLead }) => {
  const dynamicEntries = lead.dynamicFields ? Object.entries(lead.dynamicFields) : [];

  return (
    <div className="bg-slate-50/90 border border-slate-200/80 rounded-xl p-5">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Standard Info + Dynamic Fields */}
        <div className="space-y-4">
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-gray-800 mb-3">
              <User className="h-4 w-4 text-gray-500" />
              <span>Standard Information</span>
            </div>
            <dl className="grid grid-cols-[110px_1fr] gap-y-2 gap-x-3 text-sm">
              {lead.firstName && (
                <>
                  <dt className="text-gray-500">First Name:</dt>
                  <dd className="text-gray-900 font-medium">{lead.firstName}</dd>
                </>
              )}
              {lead.lastName && (
                <>
                  <dt className="text-gray-500">Last Name:</dt>
                  <dd className="text-gray-900 font-medium">{lead.lastName}</dd>
                </>
              )}
              {lead.email && (
                <>
                  <dt className="text-gray-500">Email:</dt>
                  <dd className="text-gray-900 break-all">{lead.email}</dd>
                </>
              )}
              {lead.phone && (
                <>
                  <dt className="text-gray-500">Phone:</dt>
                  <dd className="text-gray-900">{lead.phone}</dd>
                </>
              )}
              {lead.company && (
                <>
                  <dt className="text-gray-500">Company:</dt>
                  <dd className="text-gray-900">{lead.company}</dd>
                </>
              )}
            </dl>
          </div>

          {dynamicEntries.length > 0 && (
            <div className="pt-4 border-t border-slate-200/80">
              <div className="flex items-center gap-2 text-sm font-semibold text-gray-800 mb-3">
                <Layers className="h-4 w-4 text-gray-500" />
                <span>Additional Form Fields</span>
              </div>
              <dl className="grid grid-cols-[120px_1fr] gap-y-2 gap-x-3 text-sm">
                {dynamicEntries.map(([key, value]) => (
                  <React.Fragment key={key}>
                    <dt className="text-gray-500 truncate" title={key}>
                      {key}:
                    </dt>
                    <dd className="text-gray-900 break-words">
                      {value !== null && value !== undefined && value !== '' ? String(value) : '—'}
                    </dd>
                  </React.Fragment>
                ))}
              </dl>
            </div>
          )}
        </div>

        {/* Right: Lead Management */}
        <div className="lg:border-l lg:border-slate-200/80 lg:pl-6">
          <div className="flex items-center gap-2 text-sm font-semibold text-gray-800 mb-3">
            <Briefcase className="h-4 w-4 text-gray-500" />
            <span>Lead Management</span>
          </div>

          <div className="space-y-3 text-sm">
            <div className="grid grid-cols-[120px_1fr] items-center gap-3">
              <label className="text-gray-500">Status:</label>
              <div className="relative max-w-[200px]">
                <select
                  className="appearance-none w-full pl-3 pr-8 py-1.5 text-sm bg-white border border-gray-200 rounded-lg text-gray-800 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent cursor-pointer"
                  value={lead.status}
                  onChange={(e) => onUpdateLead(leadKey, { status: e.target.value })}
                >
                  <option value="new">New</option>
                  <option value="contacted">Contacted</option>
                  <option value="qualified">Qualified</option>
                  <option value="converted">Converted</option>
                  <option value="lost">Lost</option>
                </select>
                <ChevronDown className="h-4 w-4 text-gray-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            <div className="grid grid-cols-[120px_1fr] items-center gap-3">
              <label className="text-gray-500">Last Contacted:</label>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="date"
                  className="px-3 py-1.5 text-sm bg-white border border-gray-200 rounded-lg text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  value={
                    lead.lastContacted
                      ? new Date(lead.lastContacted).toISOString().slice(0, 10)
                      : ''
                  }
                  onChange={(e) => {
                    const value = e.target.value;
                    onUpdateLead(leadKey, {
                      lastContacted: value ? new Date(value).toISOString() : null,
                    });
                  }}
                />
                <button
                  type="button"
                  onClick={() =>
                    onUpdateLead(leadKey, { lastContacted: new Date().toISOString() })
                  }
                  className="px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200/70 text-xs font-medium transition-colors"
                >
                  Set to Today
                </button>
              </div>
            </div>

            {lead.message && (
              <div className="grid grid-cols-[120px_1fr] gap-3 pt-1">
                <span className="text-gray-500">Message:</span>
                <span className="text-gray-900 break-words">{lead.message}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export const LeadPaginationFooter = ({
  shownCount,
  total,
  page,
  limit,
  totalPages,
  paginationInfo,
  isFetching,
  onPrevPage,
  onNextPage,
  onPageSelect,
  onLimitChange,
}) => {
  const buildPageItems = () => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, idx) => idx + 1);
    }
    const items = [1];
    if (page > 3) items.push('ellipsis-left');
    const start = Math.max(2, page - 1);
    const end = Math.min(totalPages - 1, page + 1);
    for (let p = start; p <= end; p++) {
      items.push(p);
    }
    if (page < totalPages - 2) items.push('ellipsis-right');
    items.push(totalPages);
    return items;
  };

  return (
    <div className="border-t border-gray-100 px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 bg-white">
      <div className="text-sm text-gray-500">
        Showing <span className="font-medium text-gray-700">{shownCount}</span> of{' '}
        <span className="font-medium text-gray-700">{total}</span> leads
      </div>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={onPrevPage}
          disabled={!paginationInfo.prev || isFetching}
          aria-label="Previous page"
          className="h-9 w-9 inline-flex items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        {buildPageItems().map((item) =>
          typeof item === 'string' ? (
            <span key={item} className="px-1.5 text-sm text-gray-400">
              …
            </span>
          ) : (
            <button
              key={item}
              type="button"
              onClick={() => onPageSelect(item)}
              disabled={item === page || isFetching}
              className={`min-w-[36px] h-9 px-2.5 rounded-lg text-sm font-medium border transition-colors ${
                item === page
                  ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                  : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
              }`}
            >
              {item}
            </button>
          )
        )}

        <button
          type="button"
          onClick={onNextPage}
          disabled={!paginationInfo.next || isFetching}
          aria-label="Next page"
          className="h-9 w-9 inline-flex items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      <div className="flex items-center gap-2 text-sm text-gray-500">
        <span>Rows per page:</span>
        <div className="relative">
          <select
            aria-label="Rows per page"
            value={limit}
            onChange={(e) => onLimitChange(Number(e.target.value))}
            className="appearance-none pl-3 pr-7 py-1.5 text-sm bg-white border border-gray-200 rounded-lg text-gray-700 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
          >
            <option value={10}>10</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
            <option value={100}>100</option>
          </select>
          <ChevronDown className="h-3.5 w-3.5 text-gray-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>
      </div>
    </div>
  );
};
