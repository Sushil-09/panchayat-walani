import { Link } from 'react-router-dom';
import { Phone, UserRound } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext.jsx';
import LazyImage from '../common/LazyImage.jsx';

export default function OfficeBearersSection({ members = [] }) {
  const { t, pickLocalized } = useLanguage();

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex items-center justify-between gap-4 mb-6 border-b-2 border-gov-indigo pb-2">
        <h2 className="text-xl sm:text-2xl font-bold text-gov-indigo">
          {t('home.officeBearers')}
        </h2>
        <Link
          to="/members"
          className="text-sm font-semibold text-gov-indigo hover:text-gov-saffron hover:underline shrink-0"
        >
          {t('common.viewAll')} →
        </Link>
      </div>

      {members.length === 0 ? (
        <div className="rounded-lg border border-dashed border-gov-border bg-gov-surface p-6 text-center text-sm text-slate-600 hc-surface">
          {t('home.noMembers')}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {members.slice(0, 8).map((member) => (
            <article
              key={member._id}
              className="rounded-xl border border-gov-border bg-white p-4 text-center shadow-sm hover:shadow-md transition hc-surface"
            >
              <div className="mx-auto h-28 w-28 overflow-hidden rounded-full border-2 border-gov-indigo/20 bg-gov-surface flex items-center justify-center">
                {member.photo?.url ? (
                  <LazyImage
                    src={member.photo.url}
                    alt={pickLocalized(member.name)}
                    width={240}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <UserRound className="h-12 w-12 text-gov-indigo/40" aria-hidden="true" />
                )}
              </div>
              <h3 className="mt-3 text-base font-bold text-gov-indigo">
                {pickLocalized(member.name)}
              </h3>
              <p className="mt-0.5 text-sm font-medium text-gov-saffron">
                {pickLocalized(member.post)}
              </p>
              {member.showPhone && member.phone && (
                <a
                  href={`tel:${member.phone}`}
                  className="mt-2 inline-flex items-center gap-1 text-xs text-slate-700 hover:text-gov-indigo hover:underline"
                >
                  <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                  {member.phone}
                </a>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
