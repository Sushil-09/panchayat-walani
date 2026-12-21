import { useLanguage } from '../../context/LanguageContext.jsx';

export default function LocalizedInput({
  label,
  name,
  value = { mr: '', en: '' },
  onChange,
  placeholderMr = '',
  placeholderEn = '',
  multiline = false,
  rows = 3,
  required = true,
  maxLength,
}) {
  const { t } = useLanguage();

  const handleField = (langKey, val) => {
    onChange({ ...value, [langKey]: val });
  };

  const InputTag = multiline ? 'textarea' : 'input';

  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-semibold text-slate-800">{label}</legend>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <div>
          <label
            htmlFor={`${name}-mr`}
            className="block text-xs font-medium text-gov-indigo mb-1"
          >
            {required ? t('common.marathiRequired') : 'मराठी'}
          </label>
          <InputTag
            id={`${name}-mr`}
            type={multiline ? undefined : 'text'}
            rows={multiline ? rows : undefined}
            required={required}
            maxLength={maxLength}
            value={value.mr || ''}
            onChange={(e) => handleField('mr', e.target.value)}
            placeholder={placeholderMr}
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-gov-indigo focus:ring-1 focus:ring-gov-indigo"
          />
        </div>
        <div>
          <label
            htmlFor={`${name}-en`}
            className="block text-xs font-medium text-slate-600 mb-1"
          >
            {t('common.englishOptional')}
          </label>
          <InputTag
            id={`${name}-en`}
            type={multiline ? undefined : 'text'}
            rows={multiline ? rows : undefined}
            maxLength={maxLength}
            value={value.en || ''}
            onChange={(e) => handleField('en', e.target.value)}
            placeholder={placeholderEn}
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-gov-indigo focus:ring-1 focus:ring-gov-indigo"
          />
        </div>
      </div>
    </fieldset>
  );
}
