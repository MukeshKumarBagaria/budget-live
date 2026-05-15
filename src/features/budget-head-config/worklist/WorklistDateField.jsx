import React, { useRef } from 'react';
import { MdCalendarMonth, MdOutlineKeyboardArrowDown } from 'react-icons/md';

const formatDate = (value) => {
    if (!value) {
        return '';
    }

    const [year, month, day] = value.split('-');

    if (!year || !month || !day) {
        return value;
    }

    return `${day}/${month}/${year}`;
};

const WorklistDateField = ({ value, placeholder, onChange }) => {
    const inputRef = useRef(null);

    const openPicker = (event) => {
        event.preventDefault();

        const inputElement = inputRef.current;

        if (!inputElement) {
            return;
        }

        inputElement.focus({ preventScroll: true });

        if (typeof inputElement.showPicker === 'function') {
            inputElement.showPicker();
            return;
        }

        inputElement.click();
    };

    return (
        <label
            className="worklist-date-field"
            onClick={openPicker}
            onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                    openPicker(event);
                }
            }}
            tabIndex={0}
            role="button"
        >
            <MdCalendarMonth className="worklist-date-field__icon" />
            <span className={`worklist-date-field__text ${value ? 'worklist-date-field__text--filled' : ''}`}>
                {value ? formatDate(value) : placeholder}
            </span>
            <input
                ref={inputRef}
                type="date"
                value={value}
                onChange={(event) => onChange(event.target.value)}
                aria-label={placeholder}
            />
            <MdOutlineKeyboardArrowDown className="worklist-date-field__chevron" />
        </label>
    );
};

export default WorklistDateField;
