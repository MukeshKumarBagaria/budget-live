import React, { useState } from 'react';
import { Box, Typography, Divider } from '@mui/material';
import Modal from '../../components/ui/Modal/Modal';
import Button from '../../components/ui/Button/Button';
import { MdDelete, MdCheckCircleOutline, MdArrowBack, MdOutlineLink } from 'react-icons/md';

// ─── Small helpers ────────────────────────────────────────────────
const Section = ({ title, children }) => (
    <Box sx={{ mb: 5 }}>
        <Typography
            sx={{
                fontSize: '11px',
                fontWeight: 700,
                color: '#1B6498',
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                mb: 2,
            }}
        >
            {title}
        </Typography>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
            {children}
        </Box>
    </Box>
);

const TriggerCard = ({ label, description, onClick, tone = 'default' }) => {
    const tones = {
        success: { border: '#7AE052', bg: '#F6FDF6', text: '#2C6C13' },
        error: { border: '#F0A8AC', bg: '#FDF6F6', text: '#B8141D' },
        warning: { border: '#FFE799', bg: '#FDFDF6', text: '#8A6D0F' },
        info: { border: '#A3D3F5', bg: '#F6FAFD', text: '#1D81C9' },
        delete: { border: '#F0A8AC', bg: '#FDF6F6', text: '#B8141D' },
        default: { border: '#D9D9D9', bg: '#ffffff', text: '#132939' },
    };
    const t = tones[tone] || tones.default;
    return (
        <button
            type="button"
            onClick={onClick}
            style={{
                minWidth: 200,
                padding: '16px 20px',
                border: `1.5px solid ${t.border}`,
                borderRadius: 12,
                background: t.bg,
                cursor: 'pointer',
                textAlign: 'left',
                transition: 'box-shadow 0.15s ease, transform 0.15s ease',
                fontFamily: 'inherit',
            }}
            onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 6px 20px rgba(0,0,0,0.1)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
            onMouseLeave={e => { e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.transform = 'none'; }}
        >
            <div style={{ fontSize: 13, fontWeight: 700, color: t.text, marginBottom: 4 }}>{label}</div>
            <div style={{ fontSize: 12, color: '#808080', lineHeight: 1.5 }}>{description}</div>
        </button>
    );
};

// ─── Reusable attachment pill (consumer-defined, not part of Modal) ──
const AttachmentPill = ({ fileName, fileSize }) => (
    <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        padding: '12px 16px',
        borderRadius: 8,
        border: '1.5px dashed #71BDF4',
        background: '#F6FAFD',
    }}>
        <MdOutlineLink style={{ fontSize: 18, color: '#1B6498', flexShrink: 0 }} />
        <span style={{ fontSize: 13, fontWeight: 600, color: '#1A4666', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {fileName}
        </span>
        {fileSize && (
            <span style={{ fontSize: 12, fontWeight: 500, color: '#808080', flexShrink: 0 }}>
                {fileSize}
            </span>
        )}
    </div>
);

// ─── Demo Page ─────────────────────────────────────────────────────
const ModalDemo = () => {
    const [open, setOpen] = useState(null);
    const show = (key) => setOpen(key);
    const close = () => setOpen(null);

    return (
        <Box sx={{ maxWidth: 900, mx: 'auto', px: { xs: 2, md: 4 }, py: 5, fontFamily: 'var(--font-sans, "Noto Sans", sans-serif)' }}>

            <Box sx={{ mb: 5 }}>
                <Typography sx={{ fontSize: 22, fontWeight: 700, color: '#132939', mb: 0.5 }}>
                    Modal — Component Demo
                </Typography>
                <Typography sx={{ fontSize: 14, color: '#808080', lineHeight: 1.6 }}>
                    Flexible, accessible dialog. Children are passed freely — the modal doesn't impose any structure on the body.
                </Typography>
            </Box>

            <Divider sx={{ mb: 5 }} />

            {/* 1 · CONFIRMATION VARIANTS */}
            <Section title="1 · Confirmation Modals">
                <TriggerCard tone="success" label="Confirm (success)" description="Standard confirm with Cancel + Confirm" onClick={() => show('confirm-success')} />
                <TriggerCard tone="error" label="Confirm (error)" description="Destructive action warning" onClick={() => show('confirm-error')} />
                <TriggerCard tone="warning" label="Confirm (warning)" description="Warning before an irreversible step" onClick={() => show('confirm-warning')} />
                <TriggerCard tone="info" label="Confirm (info)" description="Neutral info-style confirmation" onClick={() => show('confirm-info')} />
            </Section>

            {/* 2 · RESULT MODALS */}
            <Section title="2 · Result / Status Modals">
                <TriggerCard tone="success" label="Success Result" description="Single OK — operation succeeded" onClick={() => show('result-success')} />
                <TriggerCard tone="error" label="Failure Result" description="Single OK — operation failed" onClick={() => show('result-error')} />
            </Section>

            {/* 3 · CUSTOM CHILDREN BODY */}
            <Section title="3 · Custom Children (body slot)">
                <TriggerCard
                    tone="delete"
                    label="Delete Attachment"
                    description="AttachmentPill rendered as children — modal doesn't know about files"
                    onClick={() => show('delete-attachment')}
                />
                <TriggerCard
                    tone="warning"
                    label="Rich body content"
                    description="Custom JSX: warning box + item list inside the body"
                    onClick={() => show('rich-body')}
                />
            </Section>

            {/* 4 · SIZES + CUSTOM maxWidth */}
            <Section title="4 · Size Presets &amp; Custom maxWidth">
                <TriggerCard label="Small (sm — 360px)" description="size='sm' preset" onClick={() => show('size-sm')} />
                <TriggerCard label="Medium (md — 480px)" description="size='md' default" onClick={() => show('size-md')} />
                <TriggerCard label="Large (lg — 600px)" description="size='lg' preset" onClick={() => show('size-lg')} />
                <TriggerCard label="Custom (maxWidth=520px)" description="maxWidth='520px' override" onClick={() => show('size-custom')} />
            </Section>

            {/* 5 · EDGE CASES */}
            <Section title="5 · Edge Cases">
                <TriggerCard label="No close button" description="showClose={false}" onClick={() => show('no-close')} />
                <TriggerCard label="Disabled backdrop" description="disableBackdropClose — must pick action" onClick={() => show('no-backdrop')} />
                <TriggerCard label="Long title + text" description="Tests wrapping and overflow" onClick={() => show('long-text')} />
                <TriggerCard label="No actions (info only)" description="No footer — just close × to dismiss" onClick={() => show('no-actions')} />
            </Section>

            {/* 6 · BASIC / CUSTOM FOOTERS */}
            <Section title="6 · Basic Modals & Custom Footers">
                <TriggerCard label="OTP Pop-up (Basic Variant)" description="Custom footer + basic type (no icon ring) + no divider." onClick={() => show('otp-modal')} />
            </Section>

            {/* ════════ MODAL INSTANCES ════════ */}

            {/* 1 — Confirmations */}
            <Modal open={open === 'confirm-success'} onClose={close} type="confirm" title="Confirm Demand Creation"
                description="Please review the details before creating the demand."
                actions={[{ label: 'Cancel', variant: 'reset', onClick: close }, { label: 'Confirm', variant: 'primary', onClick: close }]}
            />
            <Modal open={open === 'confirm-error'} onClose={close} type="error" title="Are you sure you want to proceed?"
                description="This action will permanently delete the selected record and cannot be undone."
                actions={[{ label: 'Cancel', variant: 'reset', onClick: close }, { label: 'Confirm', variant: 'primary', onClick: close }]}
            />
            <Modal open={open === 'confirm-warning'} onClose={close} type="warning" title="Are you sure you want to save this Demand Master?"
                description="Once saved, this record will be submitted for verification."
                actions={[{ label: 'Cancel', variant: 'reset', onClick: close }, { label: 'Confirm', variant: 'primary', onClick: close }]}
            />
            <Modal open={open === 'confirm-info'} onClose={close} type="info" title="Submit to Verifier"
                description="This record will be forwarded to the verifier for review. Are you sure?"
                actions={[{ label: 'Cancel', variant: 'reset', onClick: close }, { label: 'Confirm', variant: 'primary', onClick: close }]}
            />

            {/* 2 — Results */}
            <Modal open={open === 'result-success'} onClose={close} type="success" title="Successfully Created Demand Master"
                actions={[{ label: 'OK', variant: 'primary', onClick: close }]}
            />
            <Modal open={open === 'result-error'} onClose={close} type="error" title="Failed to create Demand Master"
                description="The server returned an error. Please try again or contact support."
                actions={[{ label: 'OK', variant: 'primary', onClick: close }]}
            />

            {/* 3a — Delete with attachment pill as children */}
            <Modal open={open === 'delete-attachment'} onClose={close} type="delete"
                title="Delete Attachment"
                description="This file will be permanently removed. This action cannot be undone."
                actions={[
                    { label: 'Cancel', variant: 'reset', onClick: close },
                    { label: 'Delete', variant: 'delete', icon: MdDelete, onClick: close },
                ]}
            >
                <AttachmentPill fileName="admin_pdf_2026" fileSize="1.2 MB" />
            </Modal>

            {/* 3b — Rich custom body */}
            <Modal open={open === 'rich-body'} onClose={close} type="warning" size="lg"
                title="Unsaved Changes Detected"
                description="You have unsaved changes in this form. Choose how to proceed."
                actions={[
                    { label: 'Discard', variant: 'close', onClick: close },
                    { label: 'Return', variant: 'return', icon: MdArrowBack, onClick: close },
                    { label: 'Save & Continue', variant: 'primary', icon: MdCheckCircleOutline, onClick: close },
                ]}
            >
                <Box sx={{ p: 2, background: '#FFFBF0', borderRadius: '8px', border: '1px solid #FFE799', fontSize: 13, color: '#664E00', lineHeight: 1.7 }}>
                    <strong>3 fields modified:</strong>
                    <ul style={{ margin: '6px 0 0 18px', padding: 0 }}>
                        <li>Nomenclature (English)</li>
                        <li>Active Status → Inactive</li>
                        <li>Book Number → 12</li>
                    </ul>
                </Box>
            </Modal>

            {/* 4 — Sizes */}
            <Modal open={open === 'size-sm'} onClose={close} type="info" size="sm" title="Small Modal (360px)"
                description="Compact preset — best for simple yes/no confirmations."
                actions={[{ label: 'Cancel', variant: 'reset', onClick: close }, { label: 'OK', variant: 'primary', onClick: close }]}
            />
            <Modal open={open === 'size-md'} onClose={close} type="confirm" size="md" title="Medium Modal (540px — default)"
                description="The default preset — suitable for most confirmation dialogs."
                actions={[{ label: 'Cancel', variant: 'reset', onClick: close }, { label: 'Confirm', variant: 'primary', onClick: close }]}
            />
            <Modal open={open === 'size-lg'} onClose={close} type="warning" size="lg" title="Large Modal (680px)"
                description="Wider preset — use when the body needs more breathing room."
                actions={[{ label: 'Cancel', variant: 'reset', onClick: close }, { label: 'Confirm', variant: 'primary', onClick: close }]}
            />
            <Modal open={open === 'size-custom'} onClose={close} type="info" maxWidth="520px" title="Custom maxWidth (520px)"
                description="Pass maxWidth='520px' to override the size preset entirely. Useful for one-off dialogs."
                actions={[{ label: 'Cancel', variant: 'reset', onClick: close }, { label: 'OK', variant: 'primary', onClick: close }]}
            />

            {/* 5 — Edge cases */}
            <Modal open={open === 'no-close'} onClose={close} showClose={false} type="confirm"
                title="Session Expiring Soon"
                description="Your session will expire in 2 minutes. Please choose an action."
                actions={[{ label: 'Log Out', variant: 'close', onClick: close }, { label: 'Stay Logged In', variant: 'primary', onClick: close }]}
            />
            <Modal open={open === 'no-backdrop'} onClose={close} disableBackdropClose type="warning"
                title="Action Required"
                description="You must confirm or cancel before continuing. Clicking outside will not close this modal."
                actions={[{ label: 'Cancel', variant: 'reset', onClick: close }, { label: 'Confirm', variant: 'primary', onClick: close }]}
            />
            <Modal open={open === 'long-text'} onClose={close} type="info" maxWidth="890px"
                title="This is a very long modal title that tests how the heading wraps across multiple lines in narrower viewports"
                description="This description is intentionally verbose. It explains the context of the modal action in detail to verify that multi-line text renders cleanly without overflow or clipping."
                actions={[{ label: 'Cancel', variant: 'reset', onClick: close }, { label: 'Understood', variant: 'primary', onClick: close }]}
            />
            <Modal open={open === 'no-actions'} onClose={close} type="info"
                title="Record Locked"
                description="This record has been approved and is locked for further edits. Close this dialog to return to the worklist."
            />

            {/* 6 — Basic / Custom Footer */}
            <Modal open={open === 'otp-modal'} onClose={close} type="basic" showDivider={false} title="Enter OTP"
                description={
                    <>
                        Please enter the 6 digit code sent to:
                        <ul style={{ margin: '8px 0 0 16px', padding: 0, lineHeight: 1.5 }}>
                            <li>*******789</li>
                            <li>ad******@gmail.com</li>
                        </ul>
                    </>
                }
                maxWidth="544px"
                footer={
                    <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
                        <span style={{ fontSize: '13px', color: '#808080' }}>
                            You can resend OTP in: <strong style={{ color: '#262626' }}>30 seconds</strong>
                        </span>
                        <Button variant="secondary" sx={{ minWidth: '120px' }} disabled>Resend OTP</Button>
                    </div>
                }
            >
                <div style={{ display: 'flex', gap: '24px', marginTop: '10px' }}>
                    {[1, 2, 3, 4, '', ''].map((val, i) => (
                        <input
                            key={i}
                            value={val}
                            readOnly
                            style={{
                                width: '46px',
                                height: '46px',
                                border: `1.5px solid ${val ? '#71BDF4' : '#808080'}`,
                                borderRadius: '6px',
                                textAlign: 'center',
                                fontSize: '16px',
                                fontWeight: '600',
                                color: '#1A4666',
                                boxSizing: 'border-box',
                                background: '#fff'
                            }}
                        />
                    ))}
                </div>
            </Modal>

            <Box sx={{ mt: 5, p: 4, backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #D9D9D9' }}>
                <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1B6498', textTransform: 'uppercase', mb: 2 }}>
                    Props Reference
                </Typography>
                <Box component="table" sx={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', '& th': { textAlign: 'left', p: 1, backgroundColor: '#1B6498', color: '#fff' }, '& td': { p: 1, borderBottom: '1px solid #D9D9D9' } }}>
                    <thead><tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
                    <tbody>
                        <tr><td><code>open</code></td><td>boolean</td><td>false</td><td>Toggle actual visibility bounds.</td></tr>
                        <tr><td><code>title</code></td><td>string</td><td>—</td><td>Headline for the dialog boundary.</td></tr>
                        <tr><td><code>description</code></td><td>string|ReactNode</td><td>—</td><td>Body/Subtext of the layout dialog.</td></tr>
                        <tr><td><code>type</code></td><td>confirm|error|warning|info|success|delete|basic</td><td>"basic"</td><td>Injects pre-configured iconography and border accents.</td></tr>
                        <tr><td><code>actions</code></td><td>Array[]</td><td>[]</td><td>{`An array formatting standard actions [{ label:"Save", variant:"primary" }].`}</td></tr>
                        <tr><td><code>showClose</code></td><td>boolean</td><td>true</td><td>Render native `X` bounding close properties.</td></tr>
                        <tr><td><code>customHeader</code></td><td>ReactNode</td><td>—</td><td>Allows absolute custom override for header blocks.</td></tr>
                        <tr><td><code>footer</code></td><td>ReactNode</td><td>—</td><td>Allows absolute custom override for the layout footer blocks.</td></tr>
                    </tbody>
                </Box>
            </Box>
        </Box>
    );
};

export default ModalDemo;