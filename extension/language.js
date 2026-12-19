// Match browser dialects to the translations shipped with the extension.
// Never construct file paths or fetch anything based on a stored preference.
function resolveLanguage(preference, uiLanguage) {
  if (Object.hasOwn(catalog, preference)) return preference;
  const [language, ...parts] = String(uiLanguage || '').toLowerCase().split(/[-_]/);
  if (language === 'zh') {
    if (parts.includes('hans')) return 'zh-CN';
    return parts.some(p => ['tw','hk','mo','hant'].includes(p)) ? 'zh-TW' : 'zh-CN';
  }
  if (language === 'pt') return 'pt-BR';
  return Object.hasOwn(catalog, language) ? language : 'en';
}
