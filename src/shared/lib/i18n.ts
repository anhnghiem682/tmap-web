import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import vi from '../../assets/locales/vi.json';

/**
 * react-i18next initialization
 * - Default locale: vi
 * - Keys: dot-notation vd "auth.login.title"
 */

i18n.use(initReactI18next).init({
  lng: 'vi',
  fallbackLng: 'vi',
  resources: {
    vi: {
      translation: vi,
    },
  },
  interpolation: {
    escapeValue: false, // React handles XSS
  },
  returnNull: false,
});

export default i18n;
