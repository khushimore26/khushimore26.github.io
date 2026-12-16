/**
 * Reader UI copy for the three page-turning books.
 *
 * The books share one reader: these strings follow the page language so a
 * Hindi page never falls back to English controls. `…En` values keep the
 * existing English wording for the English edition.
 */
export function readerCopy(options: {
  hintEn: string;
  unavailableEn: string;
  loadFailedEn: string;
}) {
  const hi = document.documentElement.lang === 'hi';

  return {
    hint: hi ? 'बाएँ-दाएँ तीर, स्वाइप या पेज स्लाइडर से पन्ने पलटें।' : options.hintEn,
    page: (page: number, total: number) =>
      hi ? `पेज ${page} / ${total}` : `Page ${page} of ${total}`,
    fullscreen: hi ? 'पूरी स्क्रीन' : 'Full screen',
    exitFullscreen: hi ? 'पूरी स्क्रीन से बाहर' : 'Exit full screen',
    enterFullscreen: hi ? 'पूरी स्क्रीन में खोलें' : 'Enter full screen',
    fullscreenUnavailable: hi
      ? 'इस ब्राउज़र में पूरी स्क्रीन उपलब्ध नहीं है। यहाँ पढ़ना जारी रख सकते हैं।'
      : `Full screen is unavailable in this browser. ${options.unavailableEn}`,
    loadFailed: hi
      ? 'पन्ने पलटने वाला पाठक लोड नहीं हो सका। पेज फिर से लोड करें।'
      : options.loadFailedEn,
  };
}
