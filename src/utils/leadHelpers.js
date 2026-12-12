/**
 * Shared helpers for lead management views.
 */

export const getEntityId = (obj) =>
  typeof obj === 'string' ? obj : (obj && (obj._id || obj.id)) || '';

export const getDateRange = (dateFilter) => {
  if (dateFilter === 'all') {
    return { startDate: undefined, endDate: undefined };
  }

  const endDate = new Date();
  endDate.setHours(23, 59, 59, 999);

  const startDate = new Date();
  startDate.setHours(0, 0, 0, 0);

  switch (dateFilter) {
    case 'today':
      return {
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
      };
    case 'week':
      startDate.setDate(endDate.getDate() - 7);
      return {
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
      };
    case 'month':
      startDate.setDate(endDate.getDate() - 30);
      return {
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
      };
    default:
      return { startDate: undefined, endDate: undefined };
  }
};

export const LEAD_STATUS_CONFIG = {
  new: {
    color: 'bg-blue-50 text-blue-700 border-blue-200/80',
    dotColor: 'bg-blue-500',
    text: 'New',
  },
  contacted: {
    color: 'bg-amber-50 text-amber-700 border-amber-200/80',
    dotColor: 'bg-amber-500',
    text: 'Contacted',
  },
  qualified: {
    color: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
    dotColor: 'bg-emerald-500',
    text: 'Qualified',
  },
  converted: {
    color: 'bg-purple-50 text-purple-700 border-purple-200/80',
    dotColor: 'bg-purple-500',
    text: 'Converted',
  },
  lost: {
    color: 'bg-rose-50 text-rose-700 border-rose-200/80',
    dotColor: 'bg-rose-500',
    text: 'Lost',
  },
};

export const getLeadStatusConfig = (status) =>
  LEAD_STATUS_CONFIG[status] || LEAD_STATUS_CONFIG.new;

export const LEAD_AVATAR_TONES = [
  'bg-blue-100 text-blue-700',
  'bg-indigo-100 text-indigo-700',
  'bg-sky-100 text-sky-700',
  'bg-purple-100 text-purple-700',
];

export const exportLeadsToCsv = (leads, filenamePrefix = 'leads') => {
  if (!Array.isArray(leads) || leads.length === 0) {
    return false;
  }

  const allHeaders = Object.keys(leads[0]);
  const headers = allHeaders.filter((h) => h !== 'IP Address' && h !== 'ipAddress');
  const csvRows = [headers.join(',')];

  for (const row of leads) {
    csvRows.push(
      headers
        .map((h) => {
          let val = row[h] ?? '';
          if (
            typeof val === 'string' &&
            (val.includes(',') || val.includes('"') || val.includes('\n'))
          ) {
            val = '"' + val.replace(/"/g, '""') + '"';
          }
          return val;
        })
        .join(',')
    );
  }

  const csvString = csvRows.join('\r\n');
  const blob = new Blob([csvString], { type: 'text/csv' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${filenamePrefix}-${new Date().toISOString().split('T')[0]}.csv`;
  document.body.appendChild(a);
  a.click();
  window.URL.revokeObjectURL(url);
  document.body.removeChild(a);

  return true;
};

export const computeUpdatedSummary = (prevSummary, previousStatus, nextStatus) => {
  if (!prevSummary || !previousStatus || !nextStatus || previousStatus === nextStatus) {
    return prevSummary;
  }

  const fieldForStatus = {
    new: 'newCount',
    contacted: 'contactedCount',
    qualified: 'qualifiedCount',
    converted: 'convertedCount',
    lost: 'lostCount',
  };

  const next = { ...prevSummary };
  const prevKey = fieldForStatus[previousStatus];
  const nextKey = fieldForStatus[nextStatus];

  if (prevKey && typeof next[prevKey] === 'number') {
    next[prevKey] = Math.max(0, next[prevKey] - 1);
  }
  if (nextKey && typeof next[nextKey] === 'number') {
    next[nextKey] = next[nextKey] + 1;
  }

  return next;
};

export const formatLeadFullName = (lead) =>
  [lead?.firstName, lead?.lastName]
    .map((part) => (typeof part === 'string' ? part.trim() : ''))
    .filter(Boolean)
    .join(' ') ||
  lead?.email ||
  'Unknown';
