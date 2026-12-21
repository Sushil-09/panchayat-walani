import { useEffect, useState } from 'react';
import { Phone, UserRound } from 'lucide-react';
import { publicApi } from '../../api/publicApi.js';
import { useLanguage } from '../../context/LanguageContext.jsx';
import LazyImage from '../../components/common/LazyImage.jsx';

const LEADERSHIP_GROUPS = new Set(['sarpanch', 'upa-sarpanch', 'gram-sevak']);

function MemberCard({ member, t, pickLocalized }) {
  return (
    <article className="rounded-xl border border-gov-border bg-white p-5 text-center shadow-sm hc-surface">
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
      <h3 className="mt-3 text-lg font-bold text-gov-indigo">{pickLocalized(member.name)}</h3>
      <p className="text-sm font-semibold text-gov-saffron">{pickLocalized(member.post)}</p>
      {member.ward && pickLocalized(member.ward) && (
        <p className="mt-1 text-xs text-slate-600">
          {t('pages.ward')}: {pickLocalized(member.ward)}
        </p>
      )}
      {member.showPhone && member.phone && (
        <a
          href={`tel:${member.phone}`}
          className="mt-2 inline-flex items-center gap-1.5 text-sm text-gov-indigo hover:underline"
        >
          <Phone className="h-4 w-4" aria-hidden="true" />
          {member.phone}
        </a>
      )}
    </article>
  );
}

export default function MembersPage() {
  const { t, pickLocalized } = useLanguage();
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    publicApi
      .listOfficeBearers()
      .then((res) => setMembers(res.items || []))
      .finally(() => setLoading(false));
  }, []);

  const leaders = members.filter((m) => LEADERSHIP_GROUPS.has(m.roleGroup));
  const others = members.filter((m) => !LEADERSHIP_GROUPS.has(m.roleGroup));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="border-b-2 border-gov-indigo pb-3">
        <h2 className="text-2xl sm:text-3xl font-bold text-gov-indigo">{t('nav.members')}</h2>
      </div>

      {loading ? (
        <p className="py-12 text-center text-sm text-slate-600">{t('common.loading')}</p>
      ) : members.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gov-border bg-gov-surface p-8 text-center text-sm text-slate-600 hc-surface">
          {t('home.noMembers')}
        </div>
      ) : (
        <>
          {leaders.length > 0 && (
            <section className="space-y-4">
              <h3 className="text-xl font-bold text-gov-indigo border-l-4 border-gov-saffron pl-3">
                {t('pages.leadership')}
              </h3>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {leaders.map((m) => (
                  <MemberCard key={m._id} member={m} t={t} pickLocalized={pickLocalized} />
                ))}
              </div>
            </section>
          )}

          {others.length > 0 && (
            <section className="space-y-4">
              <h3 className="text-xl font-bold text-gov-indigo border-l-4 border-gov-green pl-3">
                {t('pages.membersAndStaff')}
              </h3>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {others.map((m) => (
                  <MemberCard key={m._id} member={m} t={t} pickLocalized={pickLocalized} />
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
