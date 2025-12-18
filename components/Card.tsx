
import React from 'react';
import { CardProps } from '../types';
import { COLORS } from '../constants';

const Card: React.FC<CardProps> = ({ 
  title, 
  subtitle, 
  icon, 
  color, 
  children, 
  footerAction, 
  onAction 
}) => {
  return (
    <div className={`relative overflow-hidden rounded-3xl border ${COLORS[color]} p-6 transition-all duration-300 hover:scale-[1.02] card-stack-shadow mb-6`}>
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-xl font-bold text-slate-800 leading-tight">{title}</h3>
          {subtitle && <p className="text-sm text-slate-500 mt-1 font-medium">{subtitle}</p>}
        </div>
        {icon && (
          <div className="p-3 rounded-2xl bg-white/50 backdrop-blur-sm shadow-sm text-slate-700">
            {icon}
          </div>
        )}
      </div>
      
      <div className="text-slate-600 leading-relaxed font-light mb-4">
        {children}
      </div>

      {footerAction && (
        <button 
          onClick={onAction}
          className="w-full mt-2 py-3 px-4 rounded-xl bg-white/60 hover:bg-white/90 border border-slate-100 text-slate-700 text-sm font-semibold transition-colors flex items-center justify-center gap-2 group"
        >
          {footerAction}
          <svg className="w-4 h-4 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      )}
    </div>
  );
};

export default Card;
