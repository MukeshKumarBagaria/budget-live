import React, { useEffect, useCallback } from 'react';
import { Dialog, DialogContent } from '@mui/material';
import {
    MdOutlineCheckCircle,
    MdErrorOutline,
    MdWarningAmber,
    MdOutlineInfo,
    MdOutlineClose,
} from 'react-icons/md';
import { IoWarningOutline } from 'react-icons/io5';
import { Button } from '../Button';
import './Modal.css';

// ─── Type configurations — all outlined icons ──────────────────────────────────
const TYPE_CONFIG = {
    success: {
        Icon: MdOutlineCheckCircle,
        iconClass: 'modal__icon--success',
        ringClass: 'modal__icon-ring--success',
    },
    error: {
        Icon: MdErrorOutline,
        iconClass: 'modal__icon--error',
        ringClass: 'modal__icon-ring--error',
    },
    warning: {
        Icon: MdWarningAmber,
        iconClass: 'modal__icon--warning',
        ringClass: 'modal__icon-ring--warning',
    },
    info: {
        Icon: MdOutlineInfo,
        iconClass: 'modal__icon--info',
        ringClass: 'modal__icon-ring--info',
    },
    delete: {
        Icon: MdErrorOutline,
        iconClass: 'modal__icon--error',
        ringClass: 'modal__icon-ring--error',
    },
    confirm: {
        Icon: MdOutlineCheckCircle,
        iconClass: 'modal__icon--success',
        ringClass: 'modal__icon-ring--success',
    },
};

/**
 * Modal — Reusable confirmation / alert dialog
 *
 * @param {boolean}           open                   - Controls visibility
 * @param {function}          onClose                - Called when backdrop or × is clicked
 * @param {'success'|'error'|'warning'|'info'|'delete'|'confirm'} type
 * @param {string}            title                  - Bold heading
 * @param {string}            [description]          - Supporting text below the title
 * @param {React.ReactNode}   [children]             - Any custom body content
 * @param {Array}             [actions]              - [{ label, variant, onClick, icon?, iconPosition?, disabled?, size?, sx? }]
 * @param {boolean}           [showClose]            - Show × close button (default: true)
 * @param {'sm'|'md'|'lg'}    [size]                 - Preset dialog width (default: 'md')
 * @param {string}            [maxWidth]             - Custom CSS max-width, overrides size preset e.g. "520px"
 * @param {boolean}           [disableBackdropClose] - Prevent closing on backdrop / Escape key
 */
const Modal = ({
    open,
    onClose,
    type = 'confirm',
    title,
    description,
    children,
    actions = [],
    footer,
    customHeader,
    bodySx,
    showClose = true,
    showDivider = true,
    size = 'md',
    maxWidth: maxWidthProp,
    disableBackdropClose = false,
}) => {
    const isBasic = type === 'basic';
    const config = isBasic ? null : (TYPE_CONFIG[type] || TYPE_CONFIG.confirm);
    const { Icon, iconClass, ringClass } = config || {};

    // Close on Escape key
    const handleKeyDown = useCallback((e) => {
        if (e.key === 'Escape' && !disableBackdropClose) onClose?.();
    }, [onClose, disableBackdropClose]);

    useEffect(() => {
        if (open) document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [open, handleKeyDown]);

    const handleBackdropClick = () => {
        if (!disableBackdropClose) onClose?.();
    };

    const sizeMap = { sm: '360px', md: '540px', lg: '680px' };
    const resolvedMaxWidth = maxWidthProp || sizeMap[size] || sizeMap.md;

    const hasFooter = actions.length > 0 || Boolean(footer);
    const hasBody   = Boolean(children);

    return (
        <Dialog
            open={open}
            onClose={disableBackdropClose ? undefined : onClose}
            maxWidth={false}
            PaperProps={{
                className: 'modal__paper',
                style: { maxWidth: resolvedMaxWidth, width: '100%' },
                elevation: 0,
            }}
            BackdropProps={{
                className: 'modal__backdrop',
                onClick: handleBackdropClick,
            }}
            sx={{
                '& .MuiDialog-container': { alignItems: 'center' },
            }}
        >
            <DialogContent className="modal__content" sx={{ padding: 0 }}>
                {/* ── Header ── */}
                {customHeader !== undefined ? customHeader : (
                    <div className="modal__header">
                        <div className="modal__header-left">
                            {/* Outlined icon with animated ring */}
                            {!isBasic && config && (
                                <div className={`modal__icon-ring ${ringClass}`}>
                                    <div className={`modal__icon ${iconClass}`}>
                                        <Icon />
                                    </div>
                                </div>
                            )}

                            {/* Title + optional description */}
                            <div className="modal__title-group">
                                <h2 className="modal__title">{title}</h2>
                                {description && (
                                    <div className="modal__description">{description}</div>
                                )}
                            </div>
                        </div>

                        {/* Close × button */}
                        {showClose && (
                            <button
                                type="button"
                                className="modal__close"
                                onClick={onClose}
                                aria-label="Close modal"
                            >
                                <MdOutlineClose />
                            </button>
                        )}
                    </div>
                )}

                {/* ── Body — any children passed by consumer ── */}
                {hasBody && (
                    <div className="modal__body" style={bodySx}>
                        {children}
                    </div>
                )}

                {/* ── Divider with horizontal margin ── */}
                {hasFooter && showDivider && <div className="modal__divider" />}

                {/* ── Footer actions ── */}
                {hasFooter && (
                    <div className={`modal__footer ${showDivider ? 'modal__footer--with-divider' : ''}`}>
                        {footer ? footer : actions.map((action, i) => (
                            <Button
                                key={i}
                                variant={action.variant || 'secondary'}
                                icon={action.icon}
                                showIcon={action.showIcon !== false && Boolean(action.icon)}
                                iconPosition={action.iconPosition || 'start'}
                                onClick={action.onClick}
                                disabled={action.disabled}
                                size={action.size || 'medium'}
                                sx={action.sx}
                            >
                                {action.label}
                            </Button>
                        ))}
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
};

export default Modal;