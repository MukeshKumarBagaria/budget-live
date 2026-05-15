/**
 * EmptyStateAction.jsx
 * ─────────────────────────────────────────────────────────────────
 * Displays an empty state message with a "Create New" button
 * when search results are empty.
 *
 * Props:
 *   - searchTerm (string): The search term that returned no results
 *   - headLabel (string): The label of the head type (e.g., "Demand Number")
 *   - onCreateNew (function): Callback when "Create New" button is clicked
 */

import React from 'react';
import { MdAddCircleOutline } from 'react-icons/md';
import { Button } from '../../../components/ui/Button';
import './emptyStateAction.css';

const EmptyStateAction = ({ searchTerm, headLabel, onCreateNew }) => {
    return (
        <div className="empty-state-action">
            <div className="empty-state-action__content">
                <div className="empty-state-action__icon">
                    <MdAddCircleOutline />
                </div>
                <h2 className="empty-state-action__title">No Results Found</h2>
                <p className="empty-state-action__message">
                    {searchTerm ? (
                        `No ${headLabel ? headLabel.toLowerCase() : 'records'} found matching your search.`
                    ) : (
                        `No ${headLabel ? headLabel.toLowerCase() : 'records'} found with the selected filters.`
                    )}
                </p>
                <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    icon={MdAddCircleOutline}
                    iconPosition="start"
                    onClick={onCreateNew}
                >
                    Create New
                </Button>
            </div>
        </div>
    );
};

export default EmptyStateAction;
