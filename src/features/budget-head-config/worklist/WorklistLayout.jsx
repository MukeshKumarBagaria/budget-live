import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import {MdArrowOutward} from 'react-icons/md';
import {DataTable} from '../../../components/ui/DataTable';
import { Button } from '../../../components/ui/Button';
import Pagination from '../../../components/ui/Pagination/Pagination.jsx';
import PageTitle from '../../../components/ui/PageTitle/PageTitle.jsx';
import WorklistStats from './stats/WorklistStats.jsx';
import {
    STATUS_OPTIONS,
    WORKLIST_HEADS,
    fetchWorklistData,
    getPendingBreakdown,
    getPendingRows,
    resolveWorklistHead,
} from '../../../mocks/worklistData.js';

import './worklistlayout.css';
import { useCurrentUser } from '../../../hooks/useCurrentUser.js';
import WorklistFilters from './filters/WorklistFilters.jsx';
import { Box } from '@mui/material';
import CarouselTabs from '../../../components/ui/CarouselTabs/CarouselTabs.jsx';
// Update-flow status codes (8–12) should open the record in update mode
const UPDATE_FLOW_STATUSES = new Set([8, 9, 10, 11, 12]);

const parseApiDateTime = (value) => {
    if (!value) return null;
    const raw = String(value).trim();
    // Handle backend timestamps like 2026-04-24T14:04:57.222972
    const normalized = raw.replace(/\.(\d{3})\d+/, '.$1');
    const dt = new Date(normalized);
    return Number.isNaN(dt.getTime()) ? null : dt;
};

const getOpenPath = (head, role, rowId, statusCode) => {
    let basePath;
    if (role === 'verifier')      basePath = head.verifyPath;
    else if (role === 'approver') basePath = head.approvePath;
    else                          basePath = head.createPath;

    const isUpdate = UPDATE_FLOW_STATUSES.has(statusCode);
    return `${basePath}?id=${rowId}${isUpdate ? '&action=update' : ''}`;
};

const WorklistLayout = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { headType = 'demand-head' } = useParams();
    const { role, userId } = useCurrentUser();

    const basePath = location.pathname.startsWith('/search-update')
        ? '/search-update'
        : '/worklist';

    const activeHead = resolveWorklistHead(headType);

    const [rows, setRows] = useState([]);
    const [loading, setLoading] = useState(false);
    const [loadError, setLoadError] = useState('');

    const [filters, setFilters] = useState({
        search: '',
        fromDate: '',
        toDate: '',
        status: 'ALL',
    });
    const [pageSize, setPageSize] = useState(10);
    const [currentPage, setCurrentPage] = useState(1);

    // ── Fetch data when head or userId changes ────────────────────────────────
    const loadData = useCallback(async () => {
        setLoading(true);
        setLoadError('');
        try {
            const data = await fetchWorklistData(activeHead, userId);
            setRows(data);
        } catch (err) {
            setLoadError(err?.response?.data?.message || err?.message || 'Failed to load data.');
            setRows([]);
        } finally {
            setLoading(false);
        }
    }, [activeHead.id, userId]);

    useEffect(() => {
        loadData();
        setCurrentPage(1);
        setFilters({ search: '', fromDate: '', toDate: '', status: 'ALL' });
    }, [loadData]);

    // ── Filtering ─────────────────────────────────────────────────────────────
const filteredRows = useMemo(() => {
    return rows.filter((row) => {
        const matchesSearch =
            !filters.search ||
            row.displayName.toLowerCase().includes(filters.search.toLowerCase());

        const matchesStatus =
            filters.status === 'ALL' || String(row.statusCode) === String(filters.status);

        // Apply date filter only when both from/to are selected.
        const shouldApplyDateFilter = Boolean(filters.fromDate && filters.toDate);
        let matchesFromDate = true;
        let matchesToDate = true;

        if (shouldApplyDateFilter && row.createdAt) {
            const rowDate = parseApiDateTime(row.createdAt);
            if (!rowDate) return false;

            const fromDate = new Date(filters.fromDate);
            fromDate.setHours(0, 0, 0, 0); // start of day
            matchesFromDate = rowDate >= fromDate;

            const toDate = new Date(filters.toDate);
            toDate.setHours(23, 59, 59, 999); // end of day
            matchesToDate = rowDate <= toDate;
        }

        return matchesSearch && matchesStatus && matchesFromDate && matchesToDate;
    });
}, [filters, rows]);

    const totalPages = Math.max(1, Math.ceil(filteredRows.length / pageSize));
    const safePage = Math.min(currentPage, totalPages);

    const paginatedRows = useMemo(() => {
        const start = (safePage - 1) * pageSize;
        return filteredRows.slice(start, start + pageSize);
    }, [filteredRows, pageSize, safePage]);

    // ── Stats cards ───────────────────────────────────────────────────────────
    const statsCards = useMemo(() => {
        const pendingRows = getPendingRows(rows, role);
        const breakdown = getPendingBreakdown(rows, role);

        return [
            {
                label: `Total Requests for ${activeHead.label}`,
                value: rows.length,
                tone: 'total',
            },
            {
                label: `Approved Requests for ${activeHead.label}`,
                value: rows.filter((r) => r.statusCode === 4 || r.statusCode === 10).length,
                tone: 'approved',
            },
            {
                label: 'Pending Requests',
                value: pendingRows.length,
                tone: 'pending',
                breakdown: breakdown || null,
            },
            {
                label: 'Rejected Requests',
                value: rows.filter((r) => r.statusCode === 7).length,
                tone: 'rejected',
            },
        ];
    }, [rows, role, activeHead.label]);

    // ── Table columns ─────────────────────────────────────────────────────────
    const columns = useMemo(() => [
        {
            key: 'displayName',
            label: activeHead.label,
        },
        {
            key: 'statusCode',
            label: 'Status',
            render: (value, row) => (
                <span className={`worklist-page__status worklist-page__status--${row.statusTone}`}>
                    {row.statusLabel}
                </span>
            ),
        },
        {
            key: 'action',
            label: 'Action',
            render: (_, row) => (
                <Button
                    type="button"
                    variant="primary"
                    size="xs"
                    icon={MdArrowOutward}
                    iconPosition="end"
                    onClick={() =>
                        navigate(getOpenPath(activeHead, role, row.txnDtlId, row.statusCode), {
                            state: {
                                title: `View ${activeHead.label}`,
                                breadcrumbs: [
                                    { label: 'Worklist', path: `${basePath}/${activeHead.id}` },
                                    { label: activeHead.label, path: `${basePath}/${activeHead.id}` },
                                    { label: 'View', path: '' },
                                ],
                            },
                        })
                    }
                >
                    Open
                </Button>
            ),
        },
    ], [activeHead, navigate, role]);

    // ── Handlers ──────────────────────────────────────────────────────────────
    const handleHeadChange = (nextHeadId) => {
        navigate(`${basePath}/${nextHeadId}`);
    };

    const handleFilterChange = (field, value) => {
        setFilters((prev) => ({ ...prev, [field]: value }));
        setCurrentPage(1);
    };

    const handleClearFilters = () => {
        setFilters({ search: '', fromDate: '', toDate: '', status: 'ALL' });
        setCurrentPage(1);
    };

    return (
        <div className="worklist-page">
            
            <CarouselTabs
                items={WORKLIST_HEADS}
                activeId={activeHead.id}
                onChange={handleHeadChange}
            />

            <WorklistStats cards={statsCards} />
             <Box>

                <PageTitle title="Worklist" />
            <section className="worklist-page__section">

                <div className="worklist-page__panel">
                    <WorklistFilters
                        filters={filters}
                        statusOptions={STATUS_OPTIONS}
                        pageSize={pageSize}
                        isCreator={role === 'creator'}
                        createLabel={`Create New ${activeHead.noun}`}
                        onFilterChange={handleFilterChange}
                        onPageSizeChange={(value) => {
                            setPageSize(value);
                            setCurrentPage(1);
                        }}
                        onClear={handleClearFilters}
                        onCreate={() =>
                            navigate(activeHead.createPath, {
                                state: {
                                    title: `Create ${activeHead.label}`,
                                    breadcrumbs: [
                                        { label: 'Worklist', path: `${basePath}/${activeHead.id}` },
                                        { label: activeHead.label, path: `${basePath}/${activeHead.id}` },
                                        { label: 'Create', path: '' },
                                    ],
                                },
                            })
                        }
                    />

                    <div className="worklist-page__table-wrap">
                        {loadError && (
                            <div style={{
                                padding: '12px 16px',
                                marginBottom: '12px',
                                background: '#FFF2F2',
                                border: '1px solid #FFB3B3',
                                borderRadius: '8px',
                                color: '#7F1E24',
                                fontSize: '13px',
                            }}>
                                {loadError}
                            </div>
                        )}
                        {loading ? (
                            <div style={{
                                padding: '48px',
                                textAlign: 'center',
                                color: '#808080',
                                fontSize: '14px',
                            }}>
                                Loading...
                            </div>
                        ) : (
                            <DataTable
                                columns={columns}
                                data={paginatedRows}
                                emptyMessage={`No ${activeHead.label.toLowerCase()} records found.`}
                            />
                        )}
                    </div>
                </div>
            </section>
             </Box>

            <Pagination
                currentPage={safePage}
                totalPages={totalPages}
                onChange={setCurrentPage}
            />
        </div>
    );
};

export default WorklistLayout;