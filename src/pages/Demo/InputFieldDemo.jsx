import React, { useState } from 'react';
import { Box, Typography, Paper } from '@mui/material';
import InputField from '../../components/ui/InputField/InputField';

/**
 * Demo page to showcase all InputField variants
 */
const InputFieldDemo = () => {
    const [textValue, setTextValue] = useState('');
    const [passwordValue, setPasswordValue] = useState('');
    const [numberValue, setNumberValue] = useState('');
    const [digitValue, setDigitValue] = useState('');
    const [radioValue, setRadioValue] = useState('yes');
    const [dropdownValue, setDropdownValue] = useState('');

    const radioOptions = [
        { value: 'yes', label: 'Yes' },
        { value: 'no', label: 'No' },
    ];

    const dropdownOptions = [
        { value: 'lab_a', label: 'Pathology Lab A' },
        { value: 'lab_b', label: 'Pathology Lab B' },
        { value: 'lab_c', label: 'Pathology Lab C' },
    ];

    return (
        <Box sx={{ p: 4, backgroundColor: '#f5f5f5', minHeight: '100vh' }}>
            <Typography variant="h4" sx={{ mb: 4, fontWeight: 600, color: '#132939' }}>
                InputField Component Demo
            </Typography>

            <Paper sx={{ p: 4, maxWidth: 600, display: 'flex', flexDirection: 'column', gap: 3 }}>
                {/* Text Input */}
                <InputField
                    type="text"
                    label="Employee Name"
                    placeholder="Enter your name"
                    value={textValue}
                    onChange={setTextValue}
                    required
                />

                {/* Password Input */}
                <InputField
                    type="password"
                    label="Password"
                    placeholder="Enter password"
                    value={passwordValue}
                    onChange={setPasswordValue}
                    required
                />

                {/* Number Input */}
                <InputField
                    type="number"
                    label="Amount"
                    placeholder="Enter amount"
                    value={numberValue}
                    onChange={setNumberValue}
                    required
                />

                {/* Digit Input - with limit */}
                <InputField
                    type="digit"
                    label="Code"
                    placeholder="Enter code"
                    value={digitValue}
                    onChange={setDigitValue}
                    digitLimit={3}
                    helperText="Enter 3 digits only"
                    required
                />

                {/* Readonly Input */}
                <InputField
                    type="readonly"
                    label="Employee Name"
                    value="Mukesh Kumar"
                />

                {/* Readonly with Edit button */}
                <InputField
                    type="readonly"
                    label="Department"
                    value="Engineering"
                    editable
                    onEdit={() => alert('Edit clicked!')}
                />

                {/* Radio Group */}
                <InputField
                    type="radio"
                    label="Hospital Within MP State?"
                    value={radioValue}
                    onChange={setRadioValue}
                    options={radioOptions}
                    required
                />

                {/* Dropdown - Default */}
                <InputField
                    type="dropdown"
                    label="Filed Against Medical Advance"
                    placeholder="Select option"
                    value={dropdownValue}
                    onChange={setDropdownValue}
                    options={[
                        { value: 'yes', label: 'Yes' },
                        { value: 'option1', label: 'Option 1' },
                        { value: 'option2', label: 'Option 2' },
                        { value: 'option3', label: 'Option 3' },
                        { value: 'option4', label: 'Option 4' },
                    ]}
                    required
                />

                {/* Dropdown - Readonly (Dark Blue BG) */}
                <InputField
                    type="readonlyDropdown"
                    label="Filed Against Medical Advance"
                    value="yes"
                    options={[
                        { value: 'yes', label: 'Yes' },
                        { value: 'no', label: 'No' },
                    ]}
                    required
                />

                {/* Dropdown - Disabled */}
                <InputField
                    type="dropdown"
                    label="Filed Against Medical Advance"
                    value="yes"
                    options={[
                        { value: 'yes', label: 'Yes' },
                        { value: 'no', label: 'No' },
                    ]}
                    disabled
                    required
                />

                {/* Text Area Input */}
                <InputField
                    type="textarea"
                    label="Description"
                    placeholder="Enter detailed description here..."
                    value=""
                    onChange={() => {}}
                    required
                />

                {/* Error State */}
                <InputField
                    type="text"
                    label="Email Address"
                    placeholder="Enter email"
                    value=""
                    error
                    helperText="This field is required"
                    required
                />

                {/* With Subtext */}
                <InputField
                    type="text"
                    label="Phone Number"
                    placeholder="Enter phone number"
                    subtext="Include country code"
                />
            </Paper>

            <Box sx={{ mt: 5, p: 4, backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #D9D9D9' }}>
                <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1B6498', textTransform: 'uppercase', mb: 2 }}>
                    Props Reference
                </Typography>
                <Box component="table" sx={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', '& th': { textAlign: 'left', p: 1, backgroundColor: '#1B6498', color: '#fff' }, '& td': { p: 1, borderBottom: '1px solid #D9D9D9' } }}>
                    <thead><tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
                    <tbody>
                        <tr><td><code>type</code></td><td>text|password|number|digit|radio|dropdown|readonly|readonlyDropdown|textarea</td><td>"text"</td><td>Changes the underlying input behavior natively.</td></tr>
                        <tr><td><code>label</code></td><td>string</td><td>—</td><td>Label presented above the input.</td></tr>
                        <tr><td><code>value</code></td><td>any</td><td>—</td><td>Current controlled active value.</td></tr>
                        <tr><td><code>onChange</code></td><td>function</td><td>—</td><td>Callback holding the resulting value on interaction.</td></tr>
                        <tr><td><code>error</code></td><td>boolean</td><td>false</td><td>Forces absolute error state (red boundary).</td></tr>
                        <tr><td><code>helperText</code></td><td>string</td><td>—</td><td>Injects a small error string below the input constraint box.</td></tr>
                        <tr><td><code>subtext</code></td><td>string</td><td>—</td><td>Provides an info string or hint directly beneath input lines.</td></tr>
                    </tbody>
                </Box>
            </Box>
        </Box>
    );
};

export default InputFieldDemo;
