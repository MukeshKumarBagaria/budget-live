/**
 * AttachURLTab.jsx
 *
 * FIX #7 — Two bugs fixed:
 *
 * BUG A — Validation fires on button click even though URL is filled:
 *   Root cause: `touched` was set to true in handleAttach AND also
 *   cleared when the user types (`if (touched) setTouched(false)`).
 *   But `onBlur` also set touched=true, so after blurring the field
 *   and typing a URL and clicking Attach, the sequence was:
 *     blur → touched=true → type → touched=false → click → touched=true
 *   ... and the render saw touched=true with the URL already filled,
 *   but the error check ran before the state update settled, showing
 *   the error briefly. Also: clearing touched on every keystroke meant
 *   typing fast could suppress real errors.
 *
 *   Fix: replace the touched/showError pattern with a single `urlError`
 *   string. Error is only set when the field is blurred empty OR when
 *   Attach is clicked with an empty URL. Error clears the moment any
 *   non-empty value is typed. Clicking Attach with a valid URL never
 *   sets the error.
 *
 * BUG B — Alignment: Display Name field not aligning with URL field
 *   when the error subtext appears under URL.
 *   Fix: always render the error placeholder div (min-height:20px)
 *   under BOTH fields so both field columns have the same total height.
 *   The button wrapper gets a matching margin-bottom so it stays
 *   aligned to the input baselines regardless of error state.
 */

import React, { useState } from 'react';
import { MdHeight, MdOutlineLink } from 'react-icons/md';
import Button from '../../../../components/ui/Button/Button';
import { FiPlus } from "react-icons/fi";
import { minHeight } from '@mui/system';

const AttachURLTab = ({ docUrl, setDocUrl, displayName, setDisplayName, onAdd }) => {
    const [urlError, setUrlError] = useState('');

    const handleUrlChange = (e) => {
        setDocUrl(e.target.value);
        // Clear error as soon as user starts typing something
        if (e.target.value.trim()) setUrlError('');
    };

    const handleUrlBlur = () => {
        if (!docUrl.trim()) setUrlError('Document URL is required.');
    };

    const handleAttach = () => {
        const trimmed = docUrl.trim();
        if (!trimmed) {
            setUrlError('Document URL is required.');
            return;
        }
        setUrlError('');
        onAdd();          // hook clears docUrl + displayName after adding
    };

    return (
        <div className="url-tab">
            {/* Hint banner */}
            <div className="url-tab__hint">
                <MdOutlineLink className="url-tab__hint-icon" />
                <span>
                    Paste a public document URL (Google Docs, Dropbox, OneDrive, etc.)
                    to attach it as a reference link.
                </span>
            </div>

            {/* Fields row */}
            <div className="url-tab__fields">
                {/* Document URL */}
                <div className="url-tab__field">
                    <label className="url-tab__label">
                        Document URL
                        <span className="url-tab__required">*</span>
                    </label>
                    <input
                        type="url"
                        className={`url-tab__input ${urlError ? 'url-tab__input--error' : ''}`}
                        placeholder="https://example.com/document.pdf"
                        value={docUrl}
                        onChange={handleUrlChange}
                        onBlur={handleUrlBlur}
                        aria-label="Document URL"
                        aria-required="true"
                        aria-invalid={Boolean(urlError)}
                    />
                    {/* FIX #7B: always render — keeps field height constant */}
                    <span className="url-tab__error-reserve">
                        {urlError || ''}
                    </span>
                </div>

                {/* Display Name */}
                <div className="url-tab__field">
                    <label className="url-tab__label">Display Name (optional)</label>
                    <input
                        type="text"
                        className="url-tab__input"
                        placeholder="e.g. Sanction Order"
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        aria-label="Display name"
                    />
                    {/* FIX #7B: matching reserve so this column is same height as URL column */}
                    <span className="url-tab__error-reserve" aria-hidden="true" />
                </div>

                {/* Attach button */}
                {/* FIX #7B: margin-bottom matches the error-reserve height so
                    the button input-bottom aligns with the two field input-bottoms */}
                <div className="url-tab__btn-wrap mb-0.75">
                    <Button
                        variant="primary"
                        size="sm"
                        icon={FiPlus}
                        onClick={handleAttach}
                        sx={{ whiteSpace: 'nowrap' , minHeight: '40px' }}
                    >
                         Attach URL
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default AttachURLTab;
