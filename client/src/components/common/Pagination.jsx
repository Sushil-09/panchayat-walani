import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext.jsx';

export default function Pagination({ page, totalPages, onPageChange }) {
  const { t } = useLanguage();
  if (!totalPages || totalPages <= 1) return null;

  return (
    <nav className="flex items-center justify-between gap-4 pt-4" aria-label="Pagination">
      <button
        type="button"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
        className="inline-flex items-center gap-1 rounded-md border border-gov-border bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-gov-surface disabled:opacity-50"
      >
        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        {t('common.previous')}
      </button>
      <span className="text-sm text-slate-600">
        {page} / {totalPages}
      </span>
      <button
        type="button"
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
        className="inline-flex items-center gap-1 rounded-md border border-gov-border bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-gov-surface disabled:opacity-50"
      >
        {t('common.next')}
        <ChevronRight className="h-4 w-4" aria-hidden="true" />
      </button>
    </nav>
  );
}
