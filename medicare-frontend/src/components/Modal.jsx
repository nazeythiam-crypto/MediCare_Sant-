import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

export default function Modal({ isOpen, onClose, title, children, maxWidth = 'max-w-md' }) {
  const { t } = useTranslation();

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-[#2f2415]/40 backdrop-blur-[2px] flex items-center justify-center z-50 p-4 no-print" onClick={onClose}>
      <div 
        className={`bg-[#fffdf9] rounded-2xl shadow-xl p-6 md:p-8 w-full ${maxWidth} animate-in zoom-in-95 duration-300 max-h-[90vh] overflow-y-auto border border-[#eadfcd]`}
        onClick={e => e.stopPropagation()}
      >
        <div className="medicare-accent-line w-28 mb-5" />
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl md:text-2xl font-semibold text-slate-900">{title}</h2>
          <button 
            type="button"
            onClick={onClose} 
            className="px-3 py-2 bg-[#f3ecdf] rounded-lg text-sm font-medium text-slate-700 hover:bg-[#ecdfca] transition-colors"
          >
            {t('common.close', 'Fermer')}
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
