import React from 'react';
import { Button, Pagination as MuiPagination, PaginationItem } from '@mui/material';
import { MdChevronLeft, MdChevronRight } from 'react-icons/md';
import './Pagination.css';

const Pagination = ({ currentPage, totalPages, onChange }) => {
    return (
        <div className="app-pagination">
            <Button
                type="button"
                variant="outlined"
                className="app-pagination__nav"
                onClick={() => onChange(Math.max(1, currentPage - 1))}
                disabled={currentPage <= 1}
                startIcon={<MdChevronLeft />}
            >
                Previous
            </Button>

            <MuiPagination
                className="app-pagination__pages"
                page={currentPage}
                count={totalPages}
                onChange={(_, page) => onChange(page)}
                siblingCount={1}
                boundaryCount={2}
                shape="rounded"
                hidePrevButton
                hideNextButton
                renderItem={(item) => (
                    <PaginationItem
                        {...item}
                        className="app-pagination__page"
                    />
                )}
            />

            <Button
                type="button"
                variant="outlined"
                className="app-pagination__nav"
                onClick={() => onChange(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage >= totalPages}
                endIcon={<MdChevronRight />}
            >
                Next
            </Button>
        </div>
    );
};

export default Pagination;
