import React from 'react';
import './ActionBar.css';
import { Box } from '@mui/material';

/**
 * ActionBar — Reusable button container
 *
 * A card-like bar that holds buttons. Supports three
 * position modes so it works anywhere in your UI:
 *
 *   'inline'  — sits in normal document flow (inside a form, modal, panel, etc.)
 *   'sticky'  — sticks to the bottom of its nearest scroll container
 *   'fixed'   — sticks to the bottom of the viewport
 *
 * @param {React.ReactNode}                             children    — Button components
 * @param {'inline'|'sticky'|'fixed'}                  [position]  — default: 'sticky'
 * @param {'left'|'center'|'right'|'space-between'}    [align]     — default: 'right'
 * @param {boolean}                                     [showAccent]— yellow left bar, default: true
 * @param {string}                                      [className] — extra CSS class
 * @param {object}                                      [style]     — inline style overrides
 *
 * ── Usage examples ────────────────────────────────────────────────
 *
 * // 1. Sticky bottom of scroll container (form pages — default)
 * <ActionBar>
 *   <Button variant="reset">Reset</Button>
 *   <Button variant="return">Return</Button>
 *   <Button variant="primary">Verify</Button>
 * </ActionBar>
 *
 * // 2. Inline inside a modal or panel — no sticky behaviour
 * <ActionBar position="inline">
 *   <Button variant="close">Cancel</Button>
 *   <Button variant="primary">Save</Button>
 * </ActionBar>
 *
 * // 3. Fixed to the viewport bottom
 * <ActionBar position="fixed" align="right">
 *   <Button variant="primary">Submit</Button>
 * </ActionBar>
 *
 * // 4. Space-between — cancel left, submit right
 * <ActionBar align="space-between">
 *   <Button variant="close">Cancel</Button>
 *   <Button variant="primary">Approve</Button>
 * </ActionBar>
 *
 * // 5. No accent bar (cleaner look for inline use)
 * <ActionBar position="inline" showAccent={false}>
 *   <Button variant="primary">Done</Button>
 * </ActionBar>
 */
const ActionBar = ({
    children,
    position = 'sticky',
    align = 'right',
    className = '',
    style = {},
}) => {
    const classes = [
        'action-bar',
        `action-bar--${position}`,
        `action-bar--align-${align}`,
        className,
    ]
        .filter(Boolean)
        .join(' ');

    return (
        <Box className={classes} style={style}>

            <div className="action-bar__actions">{children}</div>
        </Box>
    );
};

export default ActionBar;
