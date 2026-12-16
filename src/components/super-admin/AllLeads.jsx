import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  Download,
  Upload,
  Search,
  FileText,
  Globe,
  ChevronDown,
  ChevronRight,
  Loader2,
  X,
  Calendar,
  RotateCcw,
  MoreHorizontal,
  Copy,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { superAdminAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';
import {
  getDateRange,
  getEntityId,
  LEAD_AVATAR_TONES,
  exportLeadsToCsv,
  computeUpdatedSummary,
  formatLeadFullName,
} from '../../utils/leadHelpers';
import {
  LeadKpiCards,
  LeadStatusBadge,
  SortableHeaderCell,
  LeadExpandedPanel,
  LeadPaginationFooter,
} from '../shared/LeadTableParts';

const AllLeads = () => {
  const [leads, setLeads] = useState([]);
  const [landingPages, setLandingPages] = useState([]);
  const [initialLoading, setInitialLoading] = useState(true);
  const [isFetching, setIsFetching] = useState(false);

  // Filters & sorting
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [landingPageFilter, setLandingPageFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');

  // Row UI states
  const [expandedLeads, setExpandedLeads] = useState(new Set());
  const [selectedLeads, setSelectedLeads] = useState(new Set());
  const [openRowMenu, setOpenRowMenu] = useState(null);
  const [bulkUpdating, setBulkUpdating] = useState(false);

  // Pagination & KPI summary
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [total, setTotal] = useState(0);
  const [paginationInfo, setPaginationInfo] = useState({});
  const [summary, setSummary] = useState(null);
  const [uploading, setUploading] = useState(false);

  const fileInputRef = useRef(null);
  const searchInputRef = useRef(null);
  const requestIdRef = useRef(0);

  const resetToFirstPage = useCallback(() => {
    setPage(1);
  }, []);

  const debouncedSearchTerm = useDebouncedValue(searchTerm.trim(), 400, resetToFirstPage);

  // Fetch landing pages once on mount
  useEffect(() => {
    let isMounted = true;
    const fetchLandingPages = async () => {
      try {
        const pagesResponse = await superAdminAPI.getLandingPages({ limit: 1000 });
        if (!isMounted) return;
        const pagesArray = pagesResponse.data.data || pagesResponse.data;
        setLandingPages(Array.isArray(pagesArray) ? pagesArray : []);
      } catch (error) {
        console.error('Error fetching landing pages:', error);
      }
    };

    fetchLandingPages();
    return () => {
      isMounted = false;
    };
  }, []);

  const fetchLeads = useCallback(async () => {
    const requestId = ++requestIdRef.current;
    try {
      setIsFetching(true);
      const dateRange = getDateRange(dateFilter);
      const filters = {
        page,
        limit,
        sortBy,
        sortOrder,
        status: statusFilter !== 'all' ? statusFilter : undefined,
        landingPage: landingPageFilter !== 'all' ? landingPageFilter : undefined,
        startDate: dateRange.startDate,
        endDate: dateRange.endDate,
        search: debouncedSearchTerm !== '' ? debouncedSearchTerm : undefined,
      };

      const leadsResponse = await superAdminAPI.getAllLeads(filters);
      if (requestId !== requestIdRef.current) return;

      const leadsArray = leadsResponse.data.data || leadsResponse.data;
      setLeads(Array.isArray(leadsArray) ? leadsArray : []);
      setTotal(leadsResponse.data.total ?? leadsResponse.data.count ?? leadsArray.length);
      setPaginationInfo(leadsResponse.data.pagination || {});
      if (leadsResponse.data.summary) {
        setSummary(leadsResponse.data.summary);
      }
      setSelectedLeads(new Set());
    } catch (error) {
      if (requestId !== requestIdRef.current) return;
      console.error('Error fetching leads:', error);
      toast.error('Failed to load leads');
    } finally {
      if (requestId === requestIdRef.current) {
        setInitialLoading(false);
        setIsFetching(false);
      }
    }
  }, [page, limit, sortBy, sortOrder, statusFilter, landingPageFilter, dateFilter, debouncedSearchTerm]);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  const activeLandingPages = useMemo(
    () =>
      (Array.isArray(landingPages) ? landingPages : []).filter(
        (lp) => lp?.status === 'active'
      ),
    [landingPages]
  );

  useEffect(() => {
    if (landingPageFilter === 'all' || landingPages.length === 0) return;
    const selectedIsActive = activeLandingPages.some(
      (lp) => getEntityId(lp) === landingPageFilter
    );
    if (!selectedIsActive) {
      setLandingPageFilter('all');
    }
  }, [landingPageFilter, landingPages.length, activeLandingPages]);

  // Keep row action menu anchored on scroll & close on outside click/Escape
  useEffect(() => {
    if (!openRowMenu) return undefined;

    const handleInteraction = (e) => {
      if (e.type === 'keydown') {
        if (e.key === 'Escape') setOpenRowMenu(null);
        return;
      }
      if (e.type === 'mousedown') {
        if (e.target.closest('[data-lead-action-menu="true"]')) return;
        setOpenRowMenu(null);
        return;
      }
      if (e.type === 'scroll' || e.type === 'resize') {
        if (e.target instanceof Element && e.target.closest('[data-lead-action-menu="true"]')) {
          return;
        }
        const el = openRowMenu.triggerEl;
        if (!el || !document.contains(el)) {
          setOpenRowMenu(null);
          return;
        }
        const rect = el.getBoundingClientRect();
        const menuHeight = 250;
        const openUp = window.innerHeight - rect.bottom < menuHeight + 16;
        setOpenRowMenu((prev) =>
          prev
            ? {
                ...prev,
                top: openUp ? rect.top - 6 : rect.bottom + 6,
                right: Math.max(window.innerWidth - rect.right, 12),
                openUp,
              }
            : null
        );
      }
    };

    document.addEventListener('mousedown', handleInteraction);
    document.addEventListener('keydown', handleInteraction);
    window.addEventListener('scroll', handleInteraction, true);
    window.addEventListener('resize', handleInteraction);

    return () => {
      document.removeEventListener('mousedown', handleInteraction);
      document.removeEventListener('keydown', handleInteraction);
      window.removeEventListener('scroll', handleInteraction, true);
      window.removeEventListener('resize', handleInteraction);
    };
  }, [openRowMenu]);

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(field);
      setSortOrder(field === 'createdAt' || field === 'lastContacted' ? 'desc' : 'asc');
    }
    setPage(1);
  };

  const handleUpdateLead = async (id, updates) => {
    try {
      const existingLead = leads.find((l) => getEntityId(l) === id);
      const response = await superAdminAPI.updateLead(id, updates);
      const updatedLead = response.data.data || response.data;

      setLeads((prevLeads) =>
        prevLeads.map((lead) =>
          getEntityId(lead) === getEntityId(updatedLead) ? updatedLead : lead
        )
      );

      if (updates.status && existingLead && existingLead.status !== updates.status) {
        setSummary((prev) =>
          computeUpdatedSummary(prev, existingLead.status, updates.status)
        );
      }

      toast.success('Lead updated successfully');
    } catch (error) {
      console.error('Error updating lead:', error);
      toast.error('Failed to update lead');
    }
  };

  const handleBulkStatusChange = async (nextStatus) => {
    if (!nextStatus || selectedLeads.size === 0) return;
    const ids = Array.from(selectedLeads);
    try {
      setBulkUpdating(true);
      await Promise.all(ids.map((id) => superAdminAPI.updateLead(id, { status: nextStatus })));
      toast.success(`Updated ${ids.length} lead(s) to ${nextStatus}`);
      setSelectedLeads(new Set());
      fetchLeads();
    } catch (error) {
      console.error('Error bulk updating leads:', error);
      toast.error('Failed to update some leads');
    } finally {
      setBulkUpdating(false);
    }
  };

  const handleExport = async () => {
    try {
      const dateRange = getDateRange(dateFilter);
      const trimmedSearch = searchTerm.trim();
      const filters = {
        status: statusFilter !== 'all' ? statusFilter : undefined,
        landingPage: landingPageFilter !== 'all' ? landingPageFilter : undefined,
        startDate: dateRange.startDate,
        endDate: dateRange.endDate,
        search: trimmedSearch !== '' ? trimmedSearch : undefined,
      };

      const response = await superAdminAPI.exportLeads(filters);
      const exportData = response.data.data || [];
      if (!exportLeadsToCsv(exportData, 'all-leads')) {
        toast.error('No leads to export');
        return;
      }

      toast.success('Leads exported successfully');
    } catch (error) {
      console.error('Error exporting leads:', error);
      toast.error('Failed to export leads');
    }
  };

  const handleUploadLeads = async (e) => {
    const file = e?.target?.files?.[0];
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.csv')) {
      toast.error('Please select a .csv file');
      e.target.value = '';
      return;
    }
    try {
      setUploading(true);
      const response = await superAdminAPI.uploadLeads(file);
      const data = response.data || {};
      const updated = data.updated ?? 0;
      const failed = data.failed ?? 0;
      if (data.errors?.length) {
        data.errors.forEach((err) => toast.error(err));
      }
      toast.success(`Upload complete. Updated: ${updated}, Failed: ${failed}`);
      fetchLeads();
    } catch (error) {
      console.error('Error uploading leads:', error);
      const msg = error.response?.data?.message || error.message || 'Failed to upload leads';
      toast.error(msg);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleOpenRowMenu = (e, lead) => {
    const leadId = getEntityId(lead);
    if (openRowMenu && openRowMenu.id === leadId) {
      setOpenRowMenu(null);
      return;
    }
    const triggerEl = e.currentTarget;
    const rect = triggerEl.getBoundingClientRect();
    const menuHeight = 250;
    const openUp = window.innerHeight - rect.bottom < menuHeight + 16;
    setOpenRowMenu({
      id: leadId,
      lead,
      triggerEl,
      top: openUp ? rect.top - 6 : rect.bottom + 6,
      right: Math.max(window.innerWidth - rect.right, 12),
      openUp,
    });
  };

  const toggleLeadExpansion = (leadKey) => {
    setExpandedLeads((prev) => {
      const next = new Set(prev);
      if (next.has(leadKey)) next.delete(leadKey);
      else next.add(leadKey);
      return next;
    });
  };

  const allOnPageSelected =
    leads.length > 0 && leads.every((lead) => selectedLeads.has(getEntityId(lead)));

  const toggleSelectAllOnPage = () => {
    if (allOnPageSelected) {
      setSelectedLeads(new Set());
    } else {
      setSelectedLeads(new Set(leads.map((lead) => getEntityId(lead))));
    }
  };

  const toggleSelectLead = (leadKey) => {
    setSelectedLeads((prev) => {
      const next = new Set(prev);
      if (next.has(leadKey)) next.delete(leadKey);
      else next.add(leadKey);
      return next;
    });
  };

  const handleResetFilters = () => {
    setSearchTerm('');
    setStatusFilter('all');
    setLandingPageFilter('all');
    setDateFilter('all');
    setSortBy('createdAt');
    setSortOrder('desc');
    setPage(1);
  };

  const hasActiveFilters =
    searchTerm.trim() !== '' ||
    statusFilter !== 'all' ||
    landingPageFilter !== 'all' ||
    dateFilter !== 'all';

  const totalPages = Math.ceil(total / limit) || 1;

  // KPI metrics with fallback
  const kpiTotal = summary?.totalLeads ?? total;
  const kpiNew = summary?.newCount ?? leads.filter((l) => l.status === 'new').length;
  const kpiContacted =
    summary?.contactedCount ?? leads.filter((l) => l.status === 'contacted').length;
  const kpiQualified =
    summary?.qualifiedCount ?? leads.filter((l) => l.status === 'qualified').length;
  const kpiLost = summary?.lostCount ?? leads.filter((l) => l.status === 'lost').length;

  if (initialLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!Array.isArray(leads)) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-red-600">
          Error: Invalid data format received from server
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">All Leads</h1>
          <p className="mt-1 text-sm text-gray-500">
            View and manage all leads from all landing pages.
          </p>
          <p className="mt-1 text-xs text-gray-400">
            Page {page} of {totalPages} &middot; Showing {leads.length} of {total} leads.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv"
            className="hidden"
            onChange={handleUploadLeads}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 text-sm font-medium px-4 py-2.5 shadow-sm transition-colors disabled:opacity-50"
          >
            <Upload className="h-4 w-4 text-gray-500" />
            <span>{uploading ? 'Uploading...' : 'Upload Leads'}</span>
          </button>
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2.5 shadow-sm transition-colors"
          >
            <Download className="h-4 w-4" />
            <span>Export Leads</span>
          </button>
        </div>
      </div>

      {/* 5 KPI Cards (Total, New, Contacted, Qualified, Lost Leads) */}
      <LeadKpiCards
        totalLeads={kpiTotal}
        newLeads={kpiNew}
        contactedLeads={kpiContacted}
        qualifiedLeads={kpiQualified}
        lostLeads={kpiLost}
      />

      {/* Search & Filters Card */}
      <div className="bg-white rounded-xl border border-gray-200/90 shadow-sm p-3.5">
        <div className="flex flex-col lg:flex-row lg:items-center gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-gray-400" />
            </div>
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Search leads by name, email, or phone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-9 py-2 text-sm bg-gray-50/70 border border-gray-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            {(isFetching || searchTerm) && (
              <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                {isFetching ? (
                  <Loader2 className="h-4 w-4 text-blue-600 animate-spin" />
                ) : (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => {
                      setSearchTerm('');
                      searchInputRef.current?.focus();
                    }}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="hidden lg:block h-7 w-px bg-gray-200" />

          {/* Filter Selects */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Status Filter */}
            <div className="relative">
              <select
                aria-label="Filter by status"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                className="appearance-none pl-3.5 pr-9 py-2 text-sm bg-white border border-gray-200 rounded-lg text-gray-700 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent cursor-pointer"
              >
                <option value="all">All Statuses</option>
                <option value="new">New</option>
                <option value="contacted">Contacted</option>
                <option value="qualified">Qualified</option>
                <option value="converted">Converted</option>
                <option value="lost">Lost</option>
              </select>
              <ChevronDown className="h-4 w-4 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            {/* Landing Page Filter */}
            <div className="relative">
              <select
                aria-label="Filter by landing page"
                value={landingPageFilter}
                onChange={(e) => {
                  setLandingPageFilter(e.target.value);
                  setPage(1);
                }}
                className="appearance-none pl-3.5 pr-9 py-2 text-sm bg-white border border-gray-200 rounded-lg text-gray-700 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent cursor-pointer max-w-[200px]"
              >
                <option value="all">All Landing Pages</option>
                {activeLandingPages.map((lp) => {
                  const pid = getEntityId(lp);
                  return (
                    <option key={pid} value={pid}>
                      {lp.name}
                    </option>
                  );
                })}
              </select>
              <ChevronDown className="h-4 w-4 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            {/* Date Filter */}
            <div className="relative">
              <Calendar className="h-4 w-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                aria-label="Filter by date"
                value={dateFilter}
                onChange={(e) => {
                  setDateFilter(e.target.value);
                  setPage(1);
                }}
                className="appearance-none pl-9 pr-9 py-2 text-sm bg-white border border-gray-200 rounded-lg text-gray-700 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent cursor-pointer"
              >
                <option value="all">All Time</option>
                <option value="today">Today</option>
                <option value="week">This Week</option>
                <option value="month">This Month</option>
              </select>
              <ChevronDown className="h-4 w-4 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            {/* Reset Filters */}
            <button
              type="button"
              onClick={handleResetFilters}
              disabled={!hasActiveFilters}
              title="Reset filters"
              aria-label="Reset filters"
              className="h-9 w-9 inline-flex items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-600 hover:bg-gray-50 hover:text-blue-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Bulk Selection Bar */}
      {selectedLeads.size > 0 && (
        <div className="bg-blue-50 border border-blue-200/80 rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm font-medium text-blue-900">
            {selectedLeads.size} lead{selectedLeads.size > 1 ? 's' : ''} selected
          </div>
          <div className="flex items-center gap-2">
            <select
              aria-label="Bulk update status"
              defaultValue=""
              disabled={bulkUpdating}
              onChange={(e) => {
                const val = e.target.value;
                e.target.value = '';
                if (val) handleBulkStatusChange(val);
              }}
              className="px-3 py-1.5 text-xs font-medium bg-white border border-blue-200 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="" disabled>
                {bulkUpdating ? 'Updating...' : 'Change status to...'}
              </option>
              <option value="new">New</option>
              <option value="contacted">Contacted</option>
              <option value="qualified">Qualified</option>
              <option value="converted">Converted</option>
              <option value="lost">Lost</option>
            </select>
            <button
              type="button"
              onClick={() => setSelectedLeads(new Set())}
              className="px-3 py-1.5 text-xs font-medium text-blue-700 hover:bg-blue-100 rounded-lg transition-colors"
            >
              Clear
            </button>
          </div>
        </div>
      )}

      {/* Leads Table Card */}
      <div className="bg-white rounded-xl border border-gray-200/90 shadow-sm overflow-hidden">
        <div
          className={`overflow-x-auto transition-opacity duration-150 ${
            isFetching ? 'opacity-60' : 'opacity-100'
          }`}
        >
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50/80">
              <tr>
                <th className="pl-5 pr-2 py-3.5 w-10">
                  <input
                    type="checkbox"
                    aria-label="Select all leads on page"
                    checked={allOnPageSelected}
                    onChange={toggleSelectAllOnPage}
                    className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                  />
                </th>
                <SortableHeaderCell
                  label="Lead"
                  field="lead"
                  sortBy={sortBy}
                  sortOrder={sortOrder}
                  onSort={handleSort}
                />
                <SortableHeaderCell
                  label="Contact"
                  field="contact"
                  sortBy={sortBy}
                  sortOrder={sortOrder}
                  onSort={handleSort}
                />
                <SortableHeaderCell
                  label="Landing Page"
                  field="landingPage"
                  sortBy={sortBy}
                  sortOrder={sortOrder}
                  onSort={handleSort}
                />
                <SortableHeaderCell
                  label="Status"
                  field="status"
                  sortBy={sortBy}
                  sortOrder={sortOrder}
                  onSort={handleSort}
                />
                <th className="px-4 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Source
                </th>
                <SortableHeaderCell
                  label="Created"
                  field="createdAt"
                  sortBy={sortBy}
                  sortOrder={sortOrder}
                  onSort={handleSort}
                />
                <SortableHeaderCell
                  label="Last Contact"
                  field="lastContacted"
                  sortBy={sortBy}
                  sortOrder={sortOrder}
                  onSort={handleSort}
                />
                <th className="px-4 py-3.5 w-12" />
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {leads.map((lead, index) => {
                const leadKey = getEntityId(lead);
                const isExpanded = expandedLeads.has(leadKey);
                const isSelected = selectedLeads.has(leadKey);
                const avatarTone = LEAD_AVATAR_TONES[index % LEAD_AVATAR_TONES.length];
                const fullName = formatLeadFullName(lead);

                return (
                  <React.Fragment key={leadKey}>
                    <tr
                      className={`hover:bg-blue-50/30 transition-colors ${
                        isExpanded ? 'bg-blue-50/20' : ''
                      }`}
                    >
                      <td className="pl-5 pr-2 py-4 whitespace-nowrap">
                        <input
                          type="checkbox"
                          aria-label={`Select ${fullName}`}
                          checked={isSelected}
                          onChange={() => toggleSelectLead(leadKey)}
                          className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                        />
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <button
                            type="button"
                            onClick={() => toggleLeadExpansion(leadKey)}
                            aria-label={isExpanded ? 'Collapse lead details' : 'Expand lead details'}
                            className="mr-2 p-1 rounded text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
                          >
                            {isExpanded ? (
                              <ChevronDown className="h-4 w-4" />
                            ) : (
                              <ChevronRight className="h-4 w-4" />
                            )}
                          </button>
                          <div
                            className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-semibold mr-3 shrink-0 ${avatarTone}`}
                          >
                            {(lead.firstName || lead.lastName || lead.email || '?').charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <button
                              type="button"
                              onClick={() => toggleLeadExpansion(leadKey)}
                              className="text-sm font-semibold text-gray-900 hover:text-blue-600 text-left"
                            >
                              {fullName}
                            </button>
                            {lead.company && (
                              <div className="text-xs text-gray-500">{lead.company}</div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        {lead.email ? (
                          <>
                            <div className="text-sm text-gray-900">{lead.email}</div>
                            {lead.phone && (
                              <div className="text-xs text-gray-500 mt-0.5">{lead.phone}</div>
                            )}
                          </>
                        ) : lead.phone ? (
                          <div className="text-sm text-gray-900">{lead.phone}</div>
                        ) : (
                          <span className="text-xs text-gray-400 italic">No contact info</span>
                        )}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        {lead.landingPage ? (
                          <div className="flex items-center text-sm text-gray-700">
                            <Globe className="h-4 w-4 text-gray-400 mr-2 shrink-0" />
                            <span>{lead.landingPage.name}</span>
                          </div>
                        ) : (
                          <span className="text-sm text-gray-400 italic">Unknown</span>
                        )}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <LeadStatusBadge status={lead.status} />
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-600">
                        {lead.source || 'Direct'}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-600">
                        {new Date(lead.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500">
                        {lead.lastContacted
                          ? new Date(lead.lastContacted).toLocaleDateString()
                          : 'Never'}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-right">
                        <button
                          type="button"
                          data-lead-action-menu="true"
                          onClick={(e) => handleOpenRowMenu(e, lead)}
                          aria-label={`Actions for ${fullName}`}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
                        >
                          <MoreHorizontal className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>

                    {isExpanded && (
                      <tr>
                        <td colSpan={9} className="px-6 py-4 bg-white">
                          <LeadExpandedPanel
                            lead={lead}
                            leadKey={leadKey}
                            onUpdateLead={handleUpdateLead}
                          />
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Empty State */}
        {!isFetching && leads.length === 0 && (
          <div className="text-center py-12 px-4">
            <div className="mx-auto h-12 w-12 rounded-full bg-gray-100 text-gray-400 flex items-center justify-center mb-3">
              <FileText className="h-6 w-6" />
            </div>
            <h3 className="text-base font-semibold text-gray-900 mb-1">No leads found</h3>
            <p className="text-sm text-gray-500">
              {hasActiveFilters
                ? 'Try adjusting your filters or search terms.'
                : 'No leads have been collected yet.'}
            </p>
          </div>
        )}

        {/* Footer Pagination & Rows per page */}
        <LeadPaginationFooter
          shownCount={leads.length}
          total={total}
          page={page}
          limit={limit}
          totalPages={totalPages}
          paginationInfo={paginationInfo}
          isFetching={isFetching}
          onPrevPage={() => paginationInfo.prev && setPage(paginationInfo.prev.page)}
          onNextPage={() => paginationInfo.next && setPage(paginationInfo.next.page)}
          onPageSelect={(num) => setPage(num)}
          onLimitChange={(nextLimit) => {
            setLimit(nextLimit);
            setPage(1);
          }}
        />
      </div>

      {/* Floating Row Actions Menu */}
      {openRowMenu && (
        <div
          data-lead-action-menu="true"
          style={{
            position: 'fixed',
            top: openRowMenu.top,
            right: openRowMenu.right,
            transform: openRowMenu.openUp ? 'translateY(-100%)' : 'none',
          }}
          className="z-50 w-52 rounded-xl bg-white shadow-xl border border-gray-200 py-1.5 text-sm"
        >
          <button
            type="button"
            onClick={() => {
              const id = openRowMenu.id;
              setOpenRowMenu(null);
              toggleLeadExpansion(id);
            }}
            className="w-full px-3.5 py-2 text-left text-gray-700 hover:bg-gray-50 flex items-center gap-2.5"
          >
            <ChevronRight className="h-4 w-4 text-gray-400" />
            {expandedLeads.has(openRowMenu.id) ? 'Hide Details' : 'View Details'}
          </button>

          <button
            type="button"
            onClick={() => {
              const id = openRowMenu.id;
              setOpenRowMenu(null);
              handleUpdateLead(id, { lastContacted: new Date().toISOString() });
            }}
            className="w-full px-3.5 py-2 text-left text-gray-700 hover:bg-gray-50 flex items-center gap-2.5"
          >
            <Clock className="h-4 w-4 text-blue-600" />
            Set Last Contact Today
          </button>

          {openRowMenu.lead.status !== 'qualified' && (
            <button
              type="button"
              onClick={() => {
                const id = openRowMenu.id;
                setOpenRowMenu(null);
                handleUpdateLead(id, { status: 'qualified' });
              }}
              className="w-full px-3.5 py-2 text-left text-emerald-700 hover:bg-emerald-50 flex items-center gap-2.5"
            >
              <CheckCircle2 className="h-4 w-4" />
              Mark Qualified
            </button>
          )}

          {openRowMenu.lead.email && (
            <>
              <div className="my-1 border-t border-gray-100" />
              <button
                type="button"
                onClick={() => {
                  const email = openRowMenu.lead.email;
                  setOpenRowMenu(null);
                  navigator.clipboard
                    .writeText(email)
                    .then(() => toast.success('Email copied'))
                    .catch(() => toast.error('Failed to copy'));
                }}
                className="w-full px-3.5 py-2 text-left text-gray-700 hover:bg-gray-50 flex items-center gap-2.5"
              >
                <Copy className="h-4 w-4 text-gray-400" />
                Copy Email
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default AllLeads;
