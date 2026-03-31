import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import * as Localization from 'expo-localization';
import AsyncStorage from '@react-native-async-storage/async-storage';

import en from './en.json';
import ta from './ta.json';

const resources = {
  en: { translation: en },
  ta: { translation: ta },
};

i18n
  .use(initReactI18next)
  .init({
    compatibilityJSON: 'v3',
    resources,
    lng: Localization.getLocales()[0].languageCode === 'ta' ? 'ta' : 'en',
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false, 
    },
  });

AsyncStorage.getItem('user_language').then((storedLang) => {
  if (storedLang) {
    i18n.changeLanguage(storedLang);
  }
}).catch(err => console.error('Error loading language', err));

export default i18n;
