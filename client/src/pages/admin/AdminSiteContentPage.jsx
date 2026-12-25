import { useEffect, useState } from 'react';
import { Plus, Trash2, Save, Upload } from 'lucide-react';
import { adminApi } from '../../api/adminApi.js';
import { useLanguage } from '../../context/LanguageContext.jsx';
import LocalizedInput from '../../components/admin/LocalizedInput.jsx';
import RichTextField from '../../components/admin/RichTextField.jsx';
import SchemesManager from '../../components/admin/SchemesManager.jsx';
import ServicesManager from '../../components/admin/ServicesManager.jsx';
import StatusBanner from '../../components/common/StatusBanner.jsx';

const TABS = [
  { key: 'about', label: 'About & Figures' },
  { key: 'schemes', label: 'Schemes' },
  { key: 'services', label: 'Services' },
  { key: 'links', label: 'Helplines & Links' },
  { key: 'contact', label: 'Contact & Map' },
];

export default function AdminSiteContentPage() {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState('about');
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [banner, setBanner] = useState(null);

  useEffect(() => {
    adminApi
      .getSiteContent()
      .then((res) => {
        setForm(res.siteContent);
      })
      .catch((err) => setBanner({ type: 'error', message: err.message }))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form) return;
    setSaving(true);
    setBanner(null);
    try {
      const payload = {
        villageName: form.villageName,
        tagline: form.tagline,
        about: form.about,
        figures: (form.figures || []).map((f, idx) => ({ ...f, order: idx })),
        helplines: (form.helplines || []).map((h, idx) => ({ ...h, order: idx })),
        importantLinks: (form.importantLinks || []).map((l, idx) => ({ ...l, order: idx })),
        contact: form.contact,
      };
      const res = await adminApi.updateSiteContent(payload);
      setForm(res.siteContent);
      setBanner({ type: 'success', message: res.message });
    } catch (err) {
      const detail = err.errors?.length ? ` (${err.errors.map((x) => x.message).join(' ')})` : '';
      setBanner({ type: 'error', message: `${err.message}${detail}` });
    } finally {
      setSaving(false);
    }
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogo(true);
    setBanner(null);
    try {
      const res = await adminApi.uploadLogo(file);
      setForm(res.siteContent);
      setBanner({ type: 'success', message: res.message });
    } catch (err) {
      setBanner({ type: 'error', message: err.message });
    } finally {
      setUploadingLogo(false);
      e.target.value = '';
    }
  };

  const handleRemoveLogo = async () => {
    try {
      const res = await adminApi.removeLogo();
      setForm(res.siteContent);
      setBanner({ type: 'success', message: res.message });
    } catch (err) {
      setBanner({ type: 'error', message: err.message });
    }
  };

  if (loading || !form) {
    return (
      <div className="rounded-xl border border-gov-border bg-white p-8 text-center text-sm text-slate-600">
        {t('common.loading')}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <h2 className="text-2xl font-bold text-gov-indigo">{t('admin.siteContent')}</h2>

      <div className="flex flex-wrap gap-2 border-b border-gov-border pb-3">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => {
              setActiveTab(tab.key);
              setBanner(null);
            }}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
              activeTab === tab.key
                ? 'bg-gov-indigo text-white'
                : 'bg-white border border-gov-border text-slate-700 hover:bg-gov-surface'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'schemes' && <SchemesManager />}
      {activeTab === 'services' && <ServicesManager />}

      {activeTab !== 'schemes' && activeTab !== 'services' && (
        <form onSubmit={handleSave} className="space-y-6">
          <StatusBanner status={banner} onDismiss={() => setBanner(null)} />

          {activeTab === 'about' && (
            <div className="rounded-xl border border-gov-border bg-white p-6 space-y-5 shadow-sm">
              {/* Replaceable Logo */}
              <div className="flex flex-wrap items-center gap-4 pb-4 border-b border-slate-100">
                <div className="h-16 w-16 rounded-full border border-dashed border-gov-indigo/40 bg-gov-surface flex items-center justify-center overflow-hidden">
                  {form.logo?.url ? (
                    <img src={form.logo.url} alt="Logo" className="h-full w-full object-contain p-1" />
                  ) : (
                    <span className="text-[10px] font-bold text-gov-indigo">LOGO</span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-gov-indigo px-3 py-1.5 text-xs font-semibold text-white hover:bg-gov-indigoLight">
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    {uploadingLogo ? t('admin.uploading') : 'Upload Logo'}
                    <input type="file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" onChange={handleLogoUpload} className="hidden" />
                  </label>
                  {form.logo?.url && (
                    <button type="button" onClick={handleRemoveLogo} className="rounded-md border border-red-200 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50">
                      Remove Logo
                    </button>
                  )}
                </div>
              </div>

              <LocalizedInput label="Village / Panchayat Name" name="sc-name" value={form.villageName} onChange={(villageName) => setForm({ ...form, villageName })} required />
              <LocalizedInput label="Tagline (Taluka / District)" name="sc-tag" value={form.tagline} onChange={(tagline) => setForm({ ...form, tagline })} required={false} />
              <LocalizedInput label="Short Summary (Home Page)" name="sc-sum" value={form.about.shortSummary} onChange={(shortSummary) => setForm({ ...form, about: { ...form.about, shortSummary } })} multiline rows={3} required />
              <div className="space-y-3">
                <RichTextField id="sc-about-mr" label="About Full Text — Marathi (required)" value={form.about.fullBody.mr} onChange={(mr) => setForm((p) => ({ ...p, about: { ...p.about, fullBody: { ...p.about.fullBody, mr } } }))} required />
                <RichTextField id="sc-about-en" label="About Full Text — English (optional)" value={form.about.fullBody.en} onChange={(en) => setForm((p) => ({ ...p, about: { ...p.about, fullBody: { ...p.about.fullBody, en } } }))} />
              </div>

              <div className="pt-4 border-t border-slate-100 space-y-3">
                <div className="flex justify-between items-center">
                  <h3 className="text-sm font-semibold text-gov-indigo">Key Figures</h3>
                  <button
                    type="button"
                    onClick={() =>
                      setForm((p) => ({
                        ...p,
                        figures: [
                          ...(p.figures || []),
                          { key: `fig-${Date.now()}`, label: { mr: '', en: '' }, value: '', unit: { mr: '', en: '' } },
                        ],
                      }))
                    }
                    className="inline-flex items-center gap-1 text-xs font-semibold text-gov-indigo hover:underline"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add figure
                  </button>
                </div>
                {(form.figures || []).map((fig, idx) => (
                  <div key={fig.key || idx} className="rounded-lg border border-gov-border bg-gov-surface p-3 space-y-2">
                    <div className="flex justify-between items-center gap-2">
                      <input
                        type="text"
                        placeholder="Value (e.g. 2450 or [संख्या])"
                        required
                        value={fig.value}
                        onChange={(e) =>
                          setForm((p) => ({
                            ...p,
                            figures: p.figures.map((x, i) => (i === idx ? { ...x, value: e.target.value } : x)),
                          }))
                        }
                        className="rounded border border-slate-300 bg-white px-3 py-1.5 text-sm w-48"
                      />
                      <button type="button" onClick={() => setForm((p) => ({ ...p, figures: p.figures.filter((_, i) => i !== idx) }))} className="text-red-700 p-1 hover:bg-red-50 rounded"><Trash2 className="h-4 w-4" /></button>
                    </div>
                    <LocalizedInput
                      label="Label"
                      name={`fig-lbl-${idx}`}
                      value={fig.label}
                      onChange={(label) =>
                        setForm((p) => ({
                          ...p,
                          figures: p.figures.map((x, i) => (i === idx ? { ...x, label } : x)),
                        }))
                      }
                      required
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'links' && (
            <div className="rounded-xl border border-gov-border bg-white p-6 space-y-6 shadow-sm">
              {/* Helplines */}
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <h3 className="text-base font-semibold text-gov-indigo">{t('home.helplines')}</h3>
                  <button
                    type="button"
                    onClick={() =>
                      setForm((p) => ({
                        ...p,
                        helplines: [...(p.helplines || []), { label: { mr: '', en: '' }, number: '' }],
                      }))
                    }
                    className="inline-flex items-center gap-1 text-xs font-semibold text-gov-indigo hover:underline"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add helpline
                  </button>
                </div>
                {(form.helplines || []).map((h, idx) => (
                  <div key={idx} className="rounded-lg border border-gov-border bg-gov-surface p-3 space-y-2">
                    <LocalizedInput label={`Helpline #${idx + 1}`} name={`hl-${idx}`} value={h.label} onChange={(label) => setForm((p) => ({ ...p, helplines: p.helplines.map((x, i) => (i === idx ? { ...x, label } : x)) }))} required />
                    <div className="flex gap-2">
                      <input type="text" required placeholder="Number" value={h.number} onChange={(e) => setForm((p) => ({ ...p, helplines: p.helplines.map((x, i) => (i === idx ? { ...x, number: e.target.value } : x)) }))} className="flex-1 rounded border border-slate-300 bg-white px-3 py-1.5 text-sm" />
                      <button type="button" onClick={() => setForm((p) => ({ ...p, helplines: p.helplines.filter((_, i) => i !== idx) }))} className="rounded border border-red-200 bg-white p-2 text-red-700"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Important Links */}
              <div className="pt-4 border-t border-slate-200 space-y-3">
                <div className="flex justify-between items-center">
                  <h3 className="text-base font-semibold text-gov-indigo">{t('home.importantLinks')}</h3>
                  <button
                    type="button"
                    onClick={() =>
                      setForm((p) => ({
                        ...p,
                        importantLinks: [...(p.importantLinks || []), { label: { mr: '', en: '' }, url: '', group: 'important' }],
                      }))
                    }
                    className="inline-flex items-center gap-1 text-xs font-semibold text-gov-indigo hover:underline"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add link
                  </button>
                </div>
                {(form.importantLinks || []).map((l, idx) => (
                  <div key={idx} className="rounded-lg border border-gov-border bg-gov-surface p-3 space-y-2">
                    <LocalizedInput label={`Link #${idx + 1}`} name={`lnk-${idx}`} value={l.label} onChange={(label) => setForm((p) => ({ ...p, importantLinks: p.importantLinks.map((x, i) => (i === idx ? { ...x, label } : x)) }))} required />
                    <div className="flex gap-2">
                      <input type="url" required placeholder="https://..." value={l.url} onChange={(e) => setForm((p) => ({ ...p, importantLinks: p.importantLinks.map((x, i) => (i === idx ? { ...x, url: e.target.value } : x)) }))} className="flex-1 rounded border border-slate-300 bg-white px-3 py-1.5 text-sm" />
                      <button type="button" onClick={() => setForm((p) => ({ ...p, importantLinks: p.importantLinks.filter((_, i) => i !== idx) }))} className="rounded border border-red-200 bg-white p-2 text-red-700"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'contact' && (
            <div className="rounded-xl border border-gov-border bg-white p-6 space-y-4 shadow-sm">
              <LocalizedInput label="Office Address" name="ct-addr" value={form.contact.address} onChange={(address) => setForm({ ...form, contact: { ...form.contact, address } })} multiline rows={2} required />
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium mb-1">Phone</label>
                  <input type="text" value={form.contact.phone || ''} onChange={(e) => setForm({ ...form, contact: { ...form.contact, phone: e.target.value } })} className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Email</label>
                  <input type="text" value={form.contact.email || ''} onChange={(e) => setForm({ ...form, contact: { ...form.contact, email: e.target.value } })} className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
                </div>
              </div>
              <LocalizedInput label="Office Hours" name="ct-hrs" value={form.contact.officeHours} onChange={(officeHours) => setForm({ ...form, contact: { ...form.contact, officeHours } })} required />
              <div className="space-y-2">
                <label className="block text-sm font-medium">
                  Google Maps Embed URL (optional)
                </label>
                <input
                  type="text"
                  value={form.contact.mapEmbedUrl || ''}
                  onChange={(e) =>
                    setForm({ ...form, contact: { ...form.contact, mapEmbedUrl: e.target.value } })
                  }
                  placeholder="https://www.google.com/maps/embed?pb=..."
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
                <p className="text-xs text-slate-600">
                  Use the embed URL from Google Maps → Share → <strong>Embed a map</strong> (copy only the{' '}
                  <code>src=&quot;...&quot;</code> URL starting with{' '}
                  <code>https://www.google.com/maps/embed?</code>). Normal <code>/maps/place/</code> links are blocked in iframes.
                </p>
                {form.contact.mapEmbedUrl &&
                  !/^https:\/\/(?:www\.)?google\.com\/maps\/embed(?:\?|\/)/i.test(
                    form.contact.mapEmbedUrl.trim()
                  ) && (
                    <p className="text-xs font-medium text-amber-800 bg-amber-50 border border-amber-200 rounded px-2.5 py-1.5">
                      This is not a Google Maps embed URL, so the iframe will stay hidden until replaced with a <code>/maps/embed?</code> URL. It will still work as the fallback link below the map.
                    </p>
                  )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Google Maps Place Link — fallback &quot;Open in Google Maps&quot; (optional)
                </label>
                <input
                  type="text"
                  value={form.contact.mapUrl || ''}
                  onChange={(e) =>
                    setForm({ ...form, contact: { ...form.contact, mapUrl: e.target.value } })
                  }
                  placeholder="https://www.google.com/maps/place/..."
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-md bg-gov-green px-6 py-2.5 text-sm font-semibold text-white hover:bg-gov-greenDark disabled:opacity-60"
            >
              <Save className="h-4 w-4" aria-hidden="true" />
              {saving ? t('common.saving') : t('common.save')}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
