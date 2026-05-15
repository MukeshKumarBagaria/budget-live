import React, { useState } from 'react';
import Datepicker from 'react-tailwindcss-datepicker';
import { colors } from '../../../utils/theme/colors';
import './worklistDateRangePicker.css';

const WorklistDateRangePicker = ({ fromDate, toDate, onDateChange }) => {
    const [value, setValue] = useState({
        startDate: fromDate ? new Date(fromDate) : null,
        endDate: toDate ? new Date(toDate) : null,
    });

    const handleValueChange = (newValue) => {
        setValue(newValue);
        onDateChange({
            fromDate: newValue.startDate ? newValue.startDate.toISOString().split('T')[0] : '',
            toDate: newValue.endDate ? newValue.endDate.toISOString().split('T')[0] : '',
        });
    };

    return (
        <div className="worklist-date-range-picker" style={{ '--primary-color': colors.yellow[500], '--primary-dark': colors.yellow[600] }}>
            <Datepicker
                value={value}
                onChange={handleValueChange}
                separator="—"
                showShortcuts={false}
                primaryColor="yellow"
                containerClassName="worklist-datepicker-container"
                inputClassName="worklist-datepicker-input"
                toggleClassName="worklist-datepicker-toggle"
                placeholder="From Date — To Date"
            />
        </div>
    );
};

export default WorklistDateRangePicker;
