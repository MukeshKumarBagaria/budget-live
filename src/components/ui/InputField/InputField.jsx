import React, { useState, useRef, useEffect } from 'react';
import {
    TextField,
    FormControl,
    FormLabel,
    RadioGroup,
    FormControlLabel,
    Radio,
    InputAdornment,
    IconButton,
    styled,
    Box,
    Switch,
} from '@mui/material';
import {
    MdVisibility,
    MdVisibilityOff,
    MdEdit,
    MdSearch,
    MdClose,
    MdAdd,
    MdCheck
} from 'react-icons/md';
import './inputField.css';

/**
 * Input type configurations
 */
const INPUT_TYPES = {
    text: 'text',
    number: 'number',
    password: 'password',
    readonly: 'readonly',
    radio: 'radio',
    dropdown: 'dropdown',
    readonlyDropdown: 'readonlyDropdown',
    switch: 'switch',
    textarea: 'textarea',
    readonlyTextarea: 'readonlyTextarea',
    digit: 'digit',
};
const StyledTextField = styled(TextField,{
  shouldForwardProp: (prop) => prop !== 'inputType', // <-- filter out inputType
})(({ inputType }) => {
    const isReadonly = inputType === 'readonly' || inputType === 'readonlyTextarea';
    const isTextarea = inputType === 'textarea' || inputType === 'readonlyTextarea';
    return {
        width: '100%',
        '& .MuiOutlinedInput-root': {
            height: isTextarea ? 'auto' : 'var(--input-height)',
            padding: isTextarea ? 'var(--input-padding-y) var(--input-padding-x)' : undefined,
            borderRadius: 'var(--input-radius)',
            backgroundColor: isReadonly ? 'var(--input-bg-readonly)' : 'var(--input-bg-default)',
            fontFamily: 'var(--font-sans)',
            fontSize: 'var(--input-font-size)',
            fontWeight: 'var(--input-font-weight)',
            // color: 'var(--input-text-color)',
            transition: 'all 0.2s ease-in-out',
            paddingRight: isTextarea ? 'var(--input-padding-x)' : '0px',        

            // Default border
            '& fieldset': {
                borderWidth: 'var(--input-border-width)',
                borderColor: isReadonly ? 'var(--input-border-readonly)' : 'var(--input-border-default)',
            },
            '&:hover fieldset': {
                borderColor: isReadonly ? 'var(--input-border-readonly)' : 'var(--input-border-focus)',
            },
            '&.Mui-focused fieldset': {
                borderWidth: 'var(--input-border-width)',
                borderColor: isReadonly ? 'var(--input-border-readonly)' : 'var(--input-border-focus)',
            },

            // Error state — override MUI's default error styles
            '&.Mui-error': {
                backgroundColor: 'var(--input-bg-error)',
                '& fieldset': {
                    borderWidth: 'var(--input-border-width)',
                    borderColor: 'var(--input-border-error)',
                },
            },
            '&.Mui-error:hover fieldset': {
                borderColor: 'var(--input-border-error)',
            },
            '&.Mui-error.Mui-focused fieldset': {
                borderWidth: 'var(--input-border-width)',
                borderColor: 'var(--input-border-error)',
            },

            // Disabled state
            '&.Mui-disabled': {
                backgroundColor: isReadonly ? 'var(--input-bg-readonly)' : 'var(--input-bg-disabled)',
                '& fieldset': {
                    borderColor: isReadonly ? 'var(--input-border-readonly)' : 'var(--input-border-default)',
                },
            },
        },
        '& .MuiOutlinedInput-input': {
            padding: isTextarea ? '0px' : 'var(--input-padding-y) var(--input-padding-x)',
            color: 'var(--input-text-color)',
            resize: isTextarea && !isReadonly ? 'vertical !important' : 'none !important',
            boxSizing: 'border-box',
            // Override MUI disabled state text color for readonly fields
            '&.Mui-disabled': {
                color: isReadonly ? 'var(--input-text-color)' : 'inherit',
                opacity: isReadonly ? 1 : undefined,
                WebkitTextFillColor: isReadonly ? 'var(--input-text-color)' : undefined,
            },
        },
        '& .MuiInputAdornment-root': {
            marginRight: '12px',
        },
    };
});

/**
 * Styled Radio using CSS variables
 */
const StyledRadio = styled(Radio)(() => ({
    color: 'var(--radio-unchecked-color)',
    '&.Mui-checked': {
        color: 'var(--radio-checked-color)',
    },
    '& .MuiSvgIcon-root': {
        fontSize: '20px',
    },
}));

/**
 * InputField - Dynamic input component supporting multiple types
 * 
 * @param {string} type - Input type: 'text' | 'password' | 'readonly' | 'radio' | 'dropdown' | 'digit'
 * @param {string} label - Field label
 * @param {string} placeholder - Placeholder text
 * @param {any} value - Current value
 * @param {function} onChange - Change handler
 * @param {Array} options - Options for radio/dropdown [{value, label}]
 * @param {boolean} required - Show required asterisk
 * @param {boolean} disabled - Disable the field
 * @param {boolean} error - Show error state
 * @param {string} helperText - Helper/error text below field
 * @param {boolean} fullWidth - Take full container width
 * @param {boolean} editable - Show edit button (for readonly type)
 * @param {function} onEdit - Edit button handler
 * @param {string} subtext - Subtext below input
 * @param {object} sx - Additional styles
 * @param {number} digitLimit - Maximum number of digits allowed (for 'digit' type)
 */
const InputField = ({
    type = 'text',
    label,
    placeholder = '',
    value = '',
    onChange,
    options = [],
    required = false,
    disabled = false,
    error = false,
    helperText = '',
    fullWidth = false,
    editable = false,
    onEdit,
    subtext = '',
    sx = {},
    digitLimit,
    searchable = false,
    multiple = false,
    ...props
}) => {
    const [showPassword, setShowPassword] = useState(false);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const dropdownRef = useRef(null);

    // Close dropdown on click outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsDropdownOpen(false);
                setSearchQuery('');
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

const handleTogglePassword = () => {
        setShowPassword(!showPassword);
    };

    /**
     * Handle change for digit-only input
     * Filters out non-digit characters and limits the length
     */
    const handleDigitChange = (event) => {
        const inputValue = event.target.value;
        // Filter only digits (0-9)
        const filteredValue = inputValue.replace(/\D/g, '');
        
        // Apply digit limit if specified
        const limitedValue = digitLimit ? filteredValue.slice(0, digitLimit) : filteredValue;
        
        if (onChange) {
            onChange(limitedValue, event);
        }
    };

    const handleChange = (event) => {
        if (onChange) {
            onChange(event?.target ? event?.target?.value : event, event);
        }
    };

    /**
     * Render the label with optional required asterisk
     */
    const renderLabel = () => {
        if (!label) return null;
        return (
            <FormLabel className="input-field-label">
                {label}
                {required && <span className="input-field-required">*</span>}
            </FormLabel>
        );
    };

    /**
     * Render subtext/helper text
     */
    const renderSubtext = () => {
        const text = helperText || subtext;
        if (!text) return null;
        return (
            <span className={`input-field-subtext ${error ? 'input-field-subtext--error' : ''}`}>
                {text}
            </span>
        );
    };

/**
     * Render text, password, number, or digit input
     */
    const renderTextInput = () => {
        const isPassword = type === 'password';
        const isReadonly = type === 'readonly';
        const isNumber = type === 'number';
        const isDigit = type === 'digit';

        // Determine which onChange handler to use
        const handleInputChange = isDigit ? handleDigitChange : handleChange;

        return (
            <StyledTextField
                inputType={type}
                type={isPassword && !showPassword ? 'password' : isNumber ? 'number' : 'text'}
                placeholder={placeholder}
                value={value}
                onChange={handleInputChange}
                disabled={disabled || isReadonly}
                error={error}
                fullWidth={fullWidth}
                inputMode={isNumber ? 'decimal' : isDigit ? 'numeric' : undefined}
                inputProps={isDigit ? { maxLength: digitLimit } : undefined}
                InputProps={{
                    readOnly: isReadonly,
                    endAdornment: (
                        <InputAdornment position="end">
                            {isPassword && (
                                <IconButton
                                    onClick={handleTogglePassword}
                                    edge="end"
                                    className="input-field-icon-btn"
                                    tabIndex={-1}
                                >
                                    {showPassword ? (
                                        <MdVisibility className="input-field-icon" />
                                    ) : (
                                        <MdVisibilityOff className="input-field-icon" />
                                    )}
                                </IconButton>
                            )}
                            {isReadonly && editable && (
                                <button
                                    type="button"
                                    onClick={onEdit}
                                    className="input-field-edit-btn"
                                    tabIndex={-1}
                                >
                                    <span className="input-field-edit-icon-wrap">
                                        <MdEdit className="input-field-edit-icon" />
                                    </span>
                                    <span className="input-field-edit-text">Edit</span>
                                </button>
                            )}
                        </InputAdornment>
                    ),
                }}
                {...props}
            />
        );
    };

    /**
     * Render radio button group
     */
    const renderRadioGroup = () => {
        return (
            <RadioGroup
                value={value}
                onChange={handleChange}
                row
                className="input-field-radio-group"
            >
                {options.map((option) => (
                    <FormControlLabel
                        key={option.value}
                        value={option.value}
                        control={<StyledRadio disabled={disabled} />}
                        label={option.label}
                        className="input-field-radio-label"
                    />
                ))}
            </RadioGroup>
        );
    };

    /**
     * Render custom dropdown
     */
    const renderDropdown = () => {
        const isReadonlyDropdown = type === 'readonlyDropdown';
        
        const selectedOptions = multiple 
            ? options.filter((opt) => Array.isArray(value) && value.includes(opt.value))
            : options.filter((opt) => opt.value === value);
            
        const hasValue = multiple ? (Array.isArray(value) && value.length > 0) : !!value;
        const displayText = multiple
            ? selectedOptions.map(o => o.label).join(', ')
            : selectedOptions.length > 0 ? selectedOptions[0].label : '';

        const filteredOptions = isReadonlyDropdown ? options : options.filter(opt => 
            opt.label.toLowerCase().includes(searchQuery.toLowerCase())
        );

        // Determine trigger CSS class based on state
        let triggerClass = 'dropdown-trigger';
        if (disabled) {
            triggerClass += ' dropdown-trigger--disabled';
        } else if (isReadonlyDropdown) {
            triggerClass += ' dropdown-trigger--readonly';
        } else if (isDropdownOpen) {
            triggerClass += ' dropdown-trigger--open';
        } else {
            // Closed with or without selection -> standard closed grey style
            triggerClass += ' dropdown-trigger--closed';
        }

        const handleTriggerClick = (e) => {
            if (!disabled && !isReadonlyDropdown) {
                if (isDropdownOpen && e.target.tagName.toLowerCase() === 'input') {
                    return;
                }
                setIsDropdownOpen(!isDropdownOpen);
                if (!isDropdownOpen) {
                    setSearchQuery('');
                }
            }
        };

        const handleDropdownSelect = (optionValue) => {
            if (multiple) {
                let newValue;
                if (Array.isArray(value)) {
                    if (value.includes(optionValue)) {
                        newValue = value.filter(v => v !== optionValue);
                    } else {
                        newValue = [...value, optionValue];
                    }
                } else {
                    newValue = [optionValue];
                }
                if (onChange) onChange(newValue, optionValue);
            } else {
                if (onChange) onChange(optionValue);
                setIsDropdownOpen(false);
                setSearchQuery('');
            }
        };

        const showSearchIcon = !isReadonlyDropdown && (isDropdownOpen || !hasValue);

        return (
            <div className="dropdown-wrapper" ref={dropdownRef}>
                {/* Trigger */}
                <div
                    className={triggerClass}
                    onClick={handleTriggerClick}
                >
                    {showSearchIcon && (
                        <MdSearch className="dropdown-trigger__icon" size={20} />
                    )}
                    
                    {isDropdownOpen && !isReadonlyDropdown ? (
                        <input
                            type="text"
                            className="dropdown-trigger__input"
                            placeholder={placeholder || "Search..."}
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            autoFocus
                            onClick={(e) => e.stopPropagation()}
                        />
                    ) : (
                        <span className={`dropdown-trigger__text ${!hasValue ? 'dropdown-trigger__placeholder' : ''}`}>
                            {hasValue ? displayText : (placeholder || 'Search')}
                        </span>
                    )}

                    <div className="dropdown-trigger__actions">
                        {isDropdownOpen && searchQuery && !isReadonlyDropdown ? (
                            <MdClose 
                                className="dropdown-trigger__clear" 
                                size={20} 
                                onClick={(e) => { 
                                    e.stopPropagation(); 
                                    setSearchQuery(''); 
                                }} 
                            />
                        ) : (
                            <svg
                                className={`dropdown-trigger__arrow ${isDropdownOpen ? 'dropdown-trigger__arrow--open' : ''}`}
                                width="20"
                                height="20"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <path d="M6 9l6 6 6-6" />
                            </svg>
                        )}
                    </div>
                </div>

                {/* Dropdown menu */}
                {isDropdownOpen && !disabled && !isReadonlyDropdown && (
                    <div className="dropdown-menu">
                        <ul className="dropdown-menu__list">
                            {filteredOptions.length > 0 ? (
                                filteredOptions.map((option) => {
                                    const isSelected = multiple 
                                        ? Array.isArray(value) && value.includes(option.value)
                                        : value === option.value;
                                        
                                    return (
                                        <li
                                            key={option.value}
                                            className={`dropdown-menu__item ${isSelected ? 'dropdown-menu__item--selected' : ''} ${multiple ? 'dropdown-menu__item--multi' : ''}`}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleDropdownSelect(option.value);
                                            }}
                                        >
                                            <span className="dropdown-menu__item-label">{option.label}</span>
                                            {multiple && (
                                                <button 
                                                    type="button"
                                                    className={`dropdown-menu__add-btn ${isSelected ? 'dropdown-menu__add-btn--selected' : ''}`}
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleDropdownSelect(option.value);
                                                    }}
                                                >
                                                    {isSelected ? (
                                                        <>
                                                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="dropdown-menu__add-icon">
                                                                <circle cx="12" cy="12" r="10"></circle>
                                                                <path d="M9 12l2 2 4-4"></path>
                                                            </svg>
                                                            Added
                                                        </>
                                                    ) : (
                                                        <>
                                                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="dropdown-menu__add-icon">
                                                                <circle cx="12" cy="12" r="10"></circle>
                                                                <line x1="12" y1="8" x2="12" y2="16"></line>
                                                                <line x1="8" y1="12" x2="16" y2="12"></line>
                                                            </svg>
                                                            Add
                                                        </>
                                                    )}
                                                </button>
                                            )}
                                        </li>
                                    );
                                })
                            ) : (
                                <li className="dropdown-menu__no-results">No options found</li>
                            )}
                        </ul>
                    </div>
                )}
            </div>
        );
    };

    /**
     * Render switch toggle
     */
    const renderSwitch = () => {
        const isActive = value === 'active' || value === true;
        const isReadonlySwitch = disabled || type === 'readonly';

        // For readonly/disabled state, show the toggle (disabled) with Edit button
        if (isReadonlySwitch) {
            return (
                <div className="input-field-status-display">
                    <FormControlLabel
                        control={
                            <Switch
                                checked={isActive}
                                disabled
                                color="info"
                            />
                        }
                        label={isActive ? 'Active' : 'Inactive'}
                        className="input-field-switch-label"
                        sx={{ ml: 0 }}
                    />
                    {editable && (
                        <button
                            type="button"
                            onClick={onEdit}
                            className="input-field-edit-btn"
                            tabIndex={-1}
                            style={{ marginLeft: '12px' }}
                        >
                            <span className="input-field-edit-icon-wrap">
                                <MdEdit className="input-field-edit-icon" />
                            </span>
                            <span className="input-field-edit-text">Edit</span>
                        </button>
                    )}
                </div>
            );
        }

        return (
            <FormControlLabel
                control={
                    <Switch
                        checked={isActive}
                        onChange={(e) => handleChange(e.target.checked ? 'active' : 'inactive')}
                        color="info"
                    />
                }
                label={options && options[0] ? options[0].label : 'Active'}
                className="input-field-switch-label"
                sx={{ ml: 0 }}
            />
        );
    };

    /**
     * Render textarea (multiline text input)
     */
    const renderTextarea = () => {
        const isReadonly = type === 'readonlyTextarea';
        
        // Destructure sizing props to prevent exact `rows` from overriding min/max 
        // bounds natively when spreading ...props to the TextField.
        const { rows, minRows, maxRows, ...restProps } = props;

        // Use standard defaults, prioritize explicit minRows if given, fallback to rows, 
        // else 3. maxRows defaults to 10 unless specifically overridden.
        const resolvedMinRows = minRows || rows || 3;
        const resolvedMaxRows = maxRows || 10;

        return (
            <StyledTextField
                inputType={isReadonly ? 'readonlyTextarea' : 'textarea'}
                multiline
                minRows={resolvedMinRows}
                maxRows={resolvedMaxRows}
                placeholder={placeholder}
                value={value}
                onChange={handleChange}
                disabled={disabled || isReadonly}
                error={error}
                fullWidth={fullWidth}
                InputProps={{
                    readOnly: isReadonly,
                }}
                inputProps={{
                    style: { 
                        resize: isReadonly || disabled ? 'none' : 'vertical'
                    }
                }}
                className="input-field-textarea"
                {...restProps}
            />
        );
    };

/**
     * Render appropriate input based on type
     */
    const renderInput = () => {
        switch (type) {
            case INPUT_TYPES.radio:
                return renderRadioGroup();
            case INPUT_TYPES.dropdown:
            case INPUT_TYPES.readonlyDropdown:
                return renderDropdown();
            case INPUT_TYPES.switch:
                return renderSwitch();
            case INPUT_TYPES.textarea:
            case INPUT_TYPES.readonlyTextarea:
                return renderTextarea();
            case INPUT_TYPES.number:
            case INPUT_TYPES.password:
            case INPUT_TYPES.readonly:
            case INPUT_TYPES.text:
            case INPUT_TYPES.digit:
                return renderTextInput();
            default:
                return renderTextInput();
        }
    };

    const containerWidth = fullWidth ? '100%' : 'var(--input-width)';

    return (
        <Box
            className="input-field-container"
            sx={{ width: containerWidth, ...sx }}
        >
            {renderLabel()}
            <FormControl fullWidth={fullWidth} error={error} disabled={disabled}>
                {renderInput()}
            </FormControl>
            {renderSubtext()}
        </Box>
    );
};

export default InputField;
export { INPUT_TYPES };

