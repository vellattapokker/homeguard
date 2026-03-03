import React from 'react';

const Button = ({
    children,
    className = '',
    variant = 'primary',
    size = 'md',
    isLoading = false,
    disabled = false,
    icon: Icon,
    ...props
}) => {
    const baseStyles = 'inline-flex items-center justify-center font-bold transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98] outline-none';

    const variants = {
        primary: 'bg-brand-blue hover:bg-brand-blue-600 text-white shadow-lg shadow-brand-blue/20',
        secondary: 'bg-white/5 hover:bg-white/10 text-white border border-white/10 backdrop-blur-sm',
        ghost: 'bg-transparent hover:bg-white/5 text-slate-400 hover:text-white',
        outline: 'bg-transparent border-2 border-brand-blue text-brand-blue hover:bg-brand-blue hover:text-white',
        danger: 'bg-rose-500 hover:bg-rose-600 text-white shadow-lg shadow-rose-500/20'
    };

    const sizes = {
        sm: 'px-4 h-9 text-xs rounded-lg',
        md: 'px-6 h-11 text-sm rounded-xl',
        lg: 'px-8 h-12 text-base rounded-2xl'
    };

    return (
        <button
            className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
            disabled={disabled || isLoading}
            {...props}
        >
            {isLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
                <>
                    {Icon && <Icon className={`w-4 h-4 mr-2 ${children ? '' : 'mr-0'}`} />}
                    {children}
                </>
            )}
        </button>
    );
};

export default Button;
