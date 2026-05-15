import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
    OutlinedInput, 
    IconButton, 
    InputAdornment,
    RadioGroup,
    FormControlLabel,
    Radio
} from '@mui/material';
import { 
    MdVisibility, 
    MdVisibilityOff, 
    MdOutlinePersonOutline, 
    MdLockOutline,
    MdLogin,
    MdRefresh,
    MdOpenInNew,
    MdKeyboardArrowRight,
    MdKeyboard
} from 'react-icons/md';
import Button from '../components/ui/Button/Button';
import logo from '../assets/logo.png'

const CAPTCHA_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

const createCaptcha = (length = 6) => {
    let value = '';
    for (let i = 0; i < length; i += 1) {
        value += CAPTCHA_ALPHABET[Math.floor(Math.random() * CAPTCHA_ALPHABET.length)];
    }
    return value;
};
const MOCK_USERS = {
    'creator': { id: 'creator', name: 'Creator User', role: 98 },
    'verifier': { id: 'verifier', name: 'Verifier User', role: 99 },
    'approver': { id: 'approver', name: 'Approver User', role: 100 },
};

const ROLES = [
    { id: 'employee', label: 'Employee', initial: 'E', color: 'bg-green-400' },
    { id: 'vendor', label: 'Vendor', initial: 'V', color: 'bg-yellow-500' },
    { id: 'ag', label: 'Accountant General', initial: 'AG', color: 'bg-red-500' },
    { id: 'bank', label: 'Bank', initial: 'B', color: 'bg-purple-600' },
    { id: 'pensioner', label: 'Pensioner', initial: 'P', color: 'bg-blue-400' },
    { id: 'nabard', label: 'NABARD', initial: 'N', color: 'bg-cyan-400' },
    { id: 'lic', label: 'LIC', initial: 'L', color: 'bg-blue-600' },
    { id: 'gic', label: 'GIC', initial: 'G', color: 'bg-orange-500' },
    { id: 'beneficiary', label: 'Beneficiary', initial: 'B', color: 'bg-green-500' },
];

const Login = () => {
    const navigate = useNavigate();
    const [userId, setUserId] = useState('');
    const [password, setPassword] = useState('');
    const [captcha, setCaptcha] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [language, setLanguage] = useState('en');
    const [fontSize, setFontSize] = useState('A');
    const [selectedRole, setSelectedRole] = useState('employee');
    const [captchaType, setCaptchaType] = useState('text');
    const [generatedCaptcha, setGeneratedCaptcha] = useState('');

    useEffect(() => {
        setGeneratedCaptcha(createCaptcha(6));
    }, []);

    const refreshCaptcha = () => {
        setGeneratedCaptcha(createCaptcha(6));
    };

    const handleLogin = (e) => {
        e.preventDefault();
        setError('');

        if (!userId || !password) {
            setError('Please enter both User ID and Password.');
            return;
        }

        if (captcha.trim().toUpperCase() !== generatedCaptcha) {
            setError('Invalid Captcha. Please try again.');
            setCaptcha('');
            document.getElementById('captcha-input')?.focus();
            refreshCaptcha();
            return;
        }

        const user = MOCK_USERS[userId.toLowerCase()];
        
        if (user) {
            const userData = { ...user, token: 'mock-jwt-token-123', type: selectedRole };
            localStorage.setItem('user', JSON.stringify(userData));
            navigate('/worklist/demand-head');
        } else {
            const defaultUser = { id: userId, name: userId, role: 98, token: 'mock-jwt-token-123', type: selectedRole };
            localStorage.setItem('user', JSON.stringify(defaultUser));
            navigate('/worklist/demand-head');
        }
    };

    const handleAutoLogin = (e) => {
        e.preventDefault();
        setUserId('creator');
        setPassword('password');
        setError('');
        // The user still needs to enter captcha as per requirements
    };

    const activeRoleData = ROLES.find(r => r.id === selectedRole) || ROLES[0];

    return (
        <div className="min-h-screen flex flex-col bg-slate-50 font-sans">
            {/* Header Area */}
            <header 
                className="w-full flex justify-between items-center px-4 md:px-8 py-6 shadow-lg relative overflow-hidden"
                style={{
                    // backgroundImage: "url('/header-bg.png')",
                    // backgroundSize: 'cover',
                    // backgroundPosition: 'center',
                    background: 'linear-gradient(135deg, #055FA0 0%, #0A7BC0 20%, #1B8DD9 40%, #147AB8 60%, #0D5A9E 80%, #055FA0 100%)',
                    backgroundSize: '400% 400%',
                    position: 'relative',
                    boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.15), 0 8px 16px rgba(0,0,0,0.2)',
                }}
            >
                {/* Base Gradient Overlay */}
                <div 
                    style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        background: `
                            radial-gradient(ellipse at 15% 30%, rgba(255,255,255,0.12) 0%, transparent 40%),
                            radial-gradient(ellipse at 85% 70%, rgba(255,255,255,0.08) 0%, transparent 45%),
                            radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0.05) 0%, transparent 50%)
                        `,
                        pointerEvents: 'none',
                    }}
                />
                
                {/* Decorative Pattern Overlay */}
                <div 
                    style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        background: `
                            repeating-linear-gradient(
                                90deg,
                                transparent,
                                transparent 1px,
                                rgba(255,255,255,0.02) 1px,
                                rgba(255,255,255,0.02) 2px
                            ),
                            repeating-linear-gradient(
                                0deg,
                                transparent,
                                transparent 1px,
                                rgba(255,255,255,0.015) 1px,
                                rgba(255,255,255,0.015) 2px
                            )
                        `,
                        pointerEvents: 'none',
                    }}
                />
                
                {/* Accent Border Top */}
                <div 
                    style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        height: '2px',
                        background: 'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.3) 50%, rgba(255,255,255,0) 100%)',
                        pointerEvents: 'none',
                    }}
                />

                <div style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', gap: '2rem' }}>
                <div className="flex items-center gap-4">
                    <img src={logo} alt="IFMIS Logo" className="w-14 h-14 object-contain drop-shadow-lg" />
                    <div className="text-white flex gap- flex-col justify-center">
                        <h1 className="text-lg md:text-xl mb-2 font-bold tracking-wide leading-tight drop-shadow-md">
                            Integrated Financial Management Information System
                        </h1>
                        <p className="text-sm md:text-md font-medium leading-tight drop-shadow-sm">
                            वित्त विभाग | FINANCE DEPARTMENT
                        </p>
                        <p className="text-xs tracking-wide">
                            GOVERNMENT OF MADHYA PRADESH
                        </p>
                    </div>
                </div>

                <div className="hidden md:flex flex-row items-center gap-8 text-white">
                    <div className="flex items-center gap-4">
                        <span className="text-sm font-medium">Language selected</span>
                        <div className="flex bg-transparent border border-white rounded overflow-hidden text-sm">
                            <button 
                                className={`px-3 py-1 ${language === 'en' ? 'bg-white text-primary font-bold' : 'text-white hover:bg-white/20'}`}
                                onClick={() => setLanguage('en')}
                            >
                                English
                            </button>
                            <button 
                                className={`px-3 py-1 border-l border-white ${language === 'hi' ? 'bg-white text-primary font-bold' : 'text-white hover:bg-white/20'}`}
                                onClick={() => setLanguage('hi')}
                            >
                                हिन्दी
                            </button>
                        </div>
                    </div>
                    
                    <div className="flex items-center gap-4">
                        <span className="text-sm font-medium">Change Font Size</span>
                        <div className="flex items-center gap-3">
                            <button onClick={() => setFontSize('A-')} className={`font-medium ${fontSize === 'A-' ? 'font-bold underline text-yellow-200' : 'hover:text-yellow-200'}`}>A-</button>
                            <button onClick={() => setFontSize('A')} className={`font-medium text-lg ${fontSize === 'A' ? 'font-bold underline text-yellow-200' : 'hover:text-yellow-200'}`}>A</button>
                            <button onClick={() => setFontSize('A+')} className={`font-medium text-xl ${fontSize === 'A+' ? 'font-bold underline text-yellow-200' : 'hover:text-yellow-200'}`}>A+</button>
                        </div>
                    </div>
                </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="flex-1 flex items-center justify-center p-4">
                <div className="w-full max-w-137.5 my-8">
                    
                    {/* Centered Login Form */}
                    <div className="flex flex-col rounded-xl overflow-hidden shadow-card border border-gray-100 bg-white">
                        
                        {/* Blue Header */}
                        <div className="bg-[#1D70B8] py-4 px-6 text-center">
                            <h2 className="text-white text-xl font-bold">एकीकृत वित्तीय प्रबंधन सूचना प्रणाली - एन जी</h2>
                        </div>

                        {/* Form Body */}
                        <div className="p-6 md:p-8 flex flex-col relative">
                            <form onSubmit={handleLogin} className="flex flex-col gap-5">
                                
                                {/* User ID Input */}
                                <div className="flex flex-col gap-1">
                                    <label className="flex items-center gap-2 text-sm font-bold text-gray-700">
                                        <MdOutlinePersonOutline className="text-lg" />
                                        User ID
                                    </label>
                                    <OutlinedInput 
                                        placeholder="Enter your user ID"
                                        size="small"
                                        fullWidth
                                        value={userId}
                                        onChange={(e) => setUserId(e.target.value)}
                                        sx={{ 
                                            backgroundColor: 'white',
                                            '& input': { fontSize: '14px', py: '10px' },
                                            '& fieldset': { borderColor: '#ccc' }
                                        }}
                                    />
                                </div>

                                {/* Password Input */}
                                <div className="flex flex-col gap-1">
                                    <div className="flex justify-between items-center">
                                        <label className="flex items-center gap-2 text-sm font-bold text-gray-700">
                                            <MdLockOutline className="text-lg" />
                                            Password
                                        </label>
                                        <a href="#" className="text-sm text-primary font-semibold hover:underline">Forgot Password?</a>
                                    </div>
                                    <OutlinedInput 
                                        type={showPassword ? 'text' : 'password'}
                                        placeholder="Enter your password"
                                        size="small"
                                        fullWidth
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        endAdornment={
                                            <InputAdornment position="end">
                                                <IconButton
                                                    onClick={() => setShowPassword(!showPassword)}
                                                    edge="end"
                                                    size="small"
                                                >
                                                    {showPassword ? <MdVisibilityOff fontSize="small" /> : <MdVisibility fontSize="small" />}
                                                </IconButton>
                                            </InputAdornment>
                                        }
                                        sx={{ 
                                            backgroundColor: 'white',
                                            '& input': { fontSize: '14px', py: '10px' },
                                            '& fieldset': { borderColor: '#ccc' }
                                        }}
                                    />
                                </div>

                                {/* Captcha Section */}
                                <div className="flex flex-col gap-3">
                                    <RadioGroup 
                                        row 
                                        value={captchaType} 
                                        onChange={(e) => setCaptchaType(e.target.value)}
                                        className="gap-4"
                                    >
                                        <FormControlLabel 
                                            value="text" 
                                            control={<Radio size="small" sx={{color: 'var(--color-primary)', '&.Mui-checked': { color: 'var(--color-primary)' }}}/>} 
                                            label={<span className="text-sm font-bold text-primary">Text Captcha</span>} 
                                        />
                                        <FormControlLabel 
                                            value="audio" 
                                            control={<Radio size="small" sx={{color: 'var(--color-primary)', '&.Mui-checked': { color: 'var(--color-primary)' }}}/>} 
                                            label={<span className="text-sm font-bold text-primary">Audio Captcha</span>} 
                                        />
                                    </RadioGroup>

                                    <div className="flex items-stretch gap-4">
                                        <div className="flex h-12 flex-1">
                                            <div className="flex-1 bg-yellow-50 rounded-l border border-r-0 border-yellow-200 flex justify-center items-center overflow-hidden h-full">
                                                <div
                                                    className="font-mono font-bold tracking-[0.3em] text-[#1B6498] text-lg select-none px-3"
                                                    aria-label="captcha-value"
                                                >
                                                    {generatedCaptcha}
                                                </div>
                                            </div>
                                            <button 
                                                type="button" 
                                                className="w-12 h-12 bg-[#1B6498] text-white rounded-r flex items-center justify-center hover:bg-blue-800 transition-colors"
                                                onClick={refreshCaptcha}
                                            >
                                                <MdRefresh size={24} />
                                            </button>
                                        </div>
                                        <OutlinedInput 
                                            id="captcha-input"
                                            placeholder="Enter captcha here"
                                            size="small"
                                            className="flex-1 h-12"
                                            value={captcha}
                                            onChange={(e) => setCaptcha(e.target.value)}
                                            sx={{ 
                                                backgroundColor: 'white',
                                                '& input': { fontSize: '14px', textAlign: 'center' },
                                                '& fieldset': { borderColor: '#ccc' }
                                            }}
                                        />
                                    </div>
                                </div>

                                {error && (
                                    <div className="text-error text-sm text-center font-bold bg-red-50 p-2 rounded border border-red-200">
                                        {error}
                                    </div>
                                )}

                                <div className="mt-2">
                                    {/* Used Button with primary variant but added icon props */}
                                    <Button 
                                        variant="primary" 
                                        fullWidth 
                                        size="large"
                                        icon={MdLogin}
                                        iconPosition="end"
                                        onClick={handleLogin}
                                        sx={{ 
                                            backgroundColor: '#1E649B', 
                                            fontWeight: 'bold', 
                                            fontSize: '16px',
                                            py: '12px'
                                        }}
                                    >
                                        Login
                                    </Button>
                                </div>
                            </form>

                            {/* Bottom Buttons Row */}
                            <div className="mt-6 flex flex-wrap gap-2 justify-center">
                                <button className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-primary border border-blue-200 rounded font-bold text-xs hover:bg-blue-100 transition-colors">
                                    Register account <MdOpenInNew />
                                </button>
                                <button className="flex items-center gap-1.5 px-3 py-1.5 bg-green-100 text-green-700 border border-green-200 rounded font-bold text-xs hover:bg-green-200 transition-colors">
                                    Login Instructions <MdKeyboardArrowRight size={16} />
                                </button>
                                <button className="flex items-center gap-1.5 px-3 py-1.5 bg-yellow-100 text-yellow-700 border border-yellow-200 rounded font-bold text-xs hover:bg-yellow-200 transition-colors">
                                    <MdKeyboard /> Virtual keyboard
                                </button>
                            </div>

                        </div>
                    </div>
                </div>
            </main>

            {/* Footer Area */}
            <footer className="w-full flex justify-between items-center px-4 md:px-8 py-3 bg-transparent mt-auto pb-4">
                <button 
                    onClick={handleAutoLogin}
                    className="text-sm text-primary font-semibold hover:underline bg-transparent border-none cursor-pointer p-0"
                >
                    Automatic Login
                </button>
                <span className="text-sm font-semibold text-red-600">
                    Help-Desk Number: 1800419824
                </span>
            </footer>
        </div>
    );
};

export default Login;
