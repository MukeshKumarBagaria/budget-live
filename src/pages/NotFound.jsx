import React from 'react';
import { useNavigate } from 'react-router-dom';
import { MdErrorOutline, MdHome, MdArrowBack } from 'react-icons/md';
import Button from '../components/ui/Button/Button';

const NotFound = () => {
    const navigate = useNavigate();

    return (
        <div className="flex-1 w-full flex flex-col items-center justify-center min-h-[80vh] p-4 bg-transparent">
            {/* The background relies on the MainLayout wrapper, which is likely a light grey/white */}
            <div className="bg-white p-8 md:p-12 rounded-2xl shadow-card flex flex-col items-center max-w-lg w-full text-center border border-gray-100 relative overflow-hidden">
                
                {/* Decorative background blurs using project's theme colors */}
                <div className="absolute -top-12.5 -right-12.5 w-40 h-40 bg-blue-50 rounded-full mix-blend-multiply opacity-70 z-0 blur-2xl"></div>
                <div className="absolute -bottom-12.5 -left-12.5 w-40 h-40 bg-yellow-50 rounded-full mix-blend-multiply opacity-70 z-0 blur-2xl"></div>

                {/* Error Icon */}
                <div className="z-10 bg-red-50 p-4 rounded-full mb-6 border border-red-100">
                    <MdErrorOutline className="text-red-500 text-5xl md:text-6xl" />
                </div>
                
                <h1 className="text-7xl md:text-8xl font-black text-primary mb-2 drop-shadow-sm z-10">404</h1>
                <h2 className="text-2xl font-bold text-gray-800 mb-4 z-10">Page Not Found</h2>
                <p className="text-gray-500 mb-10 max-w-sm z-10 text-sm md:text-base leading-relaxed">
                    Oops! The page you are looking for might have been removed, had its name changed, or is temporarily unavailable.
                </p>

                {/* Navigation Actions */}
                <div className="flex flex-col sm:flex-row gap-4 w-full justify-center z-10">
                    <Button 
                        variant="return" 
                        icon={MdArrowBack}
                        onClick={() => navigate(-1)}
                        fullWidth
                    >
                        Go Back
                    </Button>
                    <Button 
                        variant="primary" 
                        icon={MdHome}
                        onClick={() => navigate('/worklist/demand-head')}
                        fullWidth
                    >
                        Go to Home
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default NotFound;
