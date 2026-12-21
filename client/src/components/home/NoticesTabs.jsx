import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Pin } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { formatDate, isWithinSevenDays } from '../../utils/date.js';

const TAB_KEYS = ['general', 'tender', 'recruitment'];

export default function NoticesTabs({ noticesByCategory = {} }) {
  const { t, lang, pickLocalized } = useLanguage();
  const [activeTab, setActiveTab] = useState('general');

  const items = noticesByCategory[activeTab] || [];

  const handleKeyDown = (e, idx) => {
    if (e.key === 'ArrowRight') {
      setActiveTab(TAB_KEYS[(idx + 1) % TAB_KEYS.length]);
    } else if (e.key === 'ArrowLeft') {
      setActiveTab(TAB_KEYS[(idx - 1 + TAB_KEYS.length) % TAB_KEYS.length]);
    }
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-5 border-b-2 border-gov-indigo pb-2">
        <h2 className="text-xl sm:text-2xl font-bold text-gov-indigo">
          {t('home.noticesHeading')}
        </h2>
        <Link
          to={`/notices?category=${activeTab}`}
          className="text-sm font-semibold text-gov-indigo hover:text-gov-saffron hover:underline"
        >
          {t('common.viewAll')} →
        </Link>
      </div>

      <div className="rounded-xl border border-gov-border bg-white shadow-sm overflow-hidden hc-surface">
        {/* Accessible tabs */}
        <div
          role="tablist"
          aria-label={t('home.noticesHeading')}
          className="flex border-b border-gov-border bg-gov-surface overflow-x-auto"
        >
          {TAB_KEYS.map((key, idx) => {
            const isSelected = activeTab === key;
            return (
              <button
                key={key}
                id={`tab-${key}`}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-controls={`panel-${key}`}
                onClick={() => setActiveTab(key)}
                onKeyDown={(e) => handleKeyDown(e, idx)}
                className={`px-5 py-3 text-sm font-semibold whitespace-nowrap border-b-2 transition ${
                  isSelected
                    ? 'border-gov-saffron bg-white text-gov-indigo'
                    : 'border-transparent text-slate-600 hover:text-gov-indigo hover:bg-white/60'
                }`}
              >
                {t(`notices.${key}`)}
              </button>
            );
          })}
        </div>

        {/* Active panel */}
        <div
          id={`panel-${activeTab}`}
          role="tabpanel"
          aria-labelledby={`tab-${activeTab}`}
          className="divide-y divide-slate-100"
        >
          {items.length === 0 ? (
            <p className="p-8 text-center text-sm text-slate-600">{t('notices.empty')}</p>
          ) : (
            items.map((notice) => {
              const isNew = Boolean(notice.isNewNotice) || isWithinSevenDays(notice.publishDate);
              return (
                <div
                  key={notice._id}
                  className="flex flex-col gap-2 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between hover:bg-slate-50/80"
                >
                  <div className="flex items-start gap-2 min-w-0">
                    {notice.isPinned && (
                      <Pin className="h-4 w-4 shrink-0 text-gov-saffron mt-1" aria-hidden="true" />
                    )}
                    <div className="min-w-0">
                      <Link
                        to={`/notices/${notice._id}`}
                        className="text-sm sm:text-base font-medium text-gov-indigo hover:underline"
                      >
                        {pickLocalized(notice.title)}
                      </Link>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span>{formatDate(notice.publishDate, lang)}</span>
                        {isNew && (
                          <span className="rounded-full bg-red-600 px-2 py-0.5 text-[10px] font-bold text-white">
                            {t('common.newBadge')}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  {notice.attachment?.url && (
                    <a
                      href={notice.attachment.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded border border-gov-border px-2.5 py-1 text-xs font-medium text-gov-indigo hover:bg-gov-surface shrink-0 self-start sm:self-center"
                    >
                      <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                      PDF
                    </a>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
}
