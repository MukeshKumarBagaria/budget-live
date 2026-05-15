/**
 * Buttons.jsx — Pre-configured named exports for each variant
 * Drop-in convenience wrappers around Button.
 *
 * Usage:
 *   import { PrimaryButton, DraftButton } from './Buttons';
 *   <PrimaryButton>Submit</PrimaryButton>
 */

import React from 'react';
import { Stack } from '@mui/material';
import Button from './Button';

export const PrimaryButton   = ({ children = 'Submit',    ...p }) => <Button variant="primary"   {...p}>{children}</Button>;
export const SecondaryButton = ({ children = 'Secondary', ...p }) => <Button variant="secondary" {...p}>{children}</Button>;
export const ResetButton     = ({ children = 'Reset',     ...p }) => <Button variant="reset"     {...p}>{children}</Button>;
export const ReturnButton    = ({ children = 'Return',    ...p }) => <Button variant="return"    {...p}>{children}</Button>;
export const DraftButton     = ({ children = 'Save',      ...p }) => <Button variant="draft"     {...p}>{children}</Button>;
export const HoldButton      = ({ children = 'Hold',      ...p }) => <Button variant="hold"      {...p}>{children}</Button>;
export const CloseButton     = ({ children = 'Close',     ...p }) => <Button variant="close"     {...p}>{children}</Button>;
export const RejectButton    = ({ children = 'Reject',    ...p }) => <Button variant="reject"    {...p}>{children}</Button>;
export const DeleteButton    = ({ children = 'Delete',    ...p }) => <Button variant="delete"    {...p}>{children}</Button>;

// ── Backward-compat alias ──────────────────────────────────────────
/** @deprecated Use PrimaryButton instead */
export const SubmitButton    = ({ children = 'Submit',    ...p }) => <Button variant="primary"   {...p}>{children}</Button>;

/** Group wrapper */
export const ButtonGroup = ({ direction = 'row', spacing = 2, children, ...props }) => (
    <Stack direction={direction} spacing={spacing} alignItems="center" flexWrap="wrap" {...props}>
        {children}
    </Stack>
);

const Buttons = {
    Primary:   PrimaryButton,
    Secondary: SecondaryButton,
    Reset:     ResetButton,
    Return:    ReturnButton,
    Draft:     DraftButton,
    Hold:      HoldButton,
    Close:     CloseButton,
    Reject:    RejectButton,
    Delete:    DeleteButton,
    Group:     ButtonGroup,
    // alias
    Submit:    SubmitButton,
};

export default Buttons;
