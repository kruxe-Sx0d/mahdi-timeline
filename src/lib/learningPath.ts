/**
 * The recommended reading order shown on the home page and the learning hub.
 * Each entry links to one lesson of the seven-step course and to the articles
 * that go deeper. The titles must stay in sync with `src/data/steps.json`
 * (`npm test` checks this).
 */
export interface LearningStep {
  stepId: string
  title: string
  description: string
  articleIds: string[]
}

export const learningPath: LearningStep[] = [
  {
    stepId: 'world-after-prophet',
    title: 'جهان پس از پیامبر',
    description:
      'چرا جامعه مسلمانان از سال نخست بر سر رهبری اختلاف کرد و شیعه چگونه از این اختلاف زاده شد.',
    articleIds: ['mahdi-in-islamic-thought', 'imamat-in-imamiyya'],
  },
  {
    stepId: 'shia-community',
    title: 'شکل‌گیری جامعه شیعی',
    description:
      'از کربلا و جنبش‌های علوی تا امام به‌عنوان مرجع دانش دینی و انشعاب‌های زیدی و اسماعیلی.',
    articleIds: ['cities-of-shia', 'mahdi-in-islamic-thought'],
  },
  {
    stepId: 'abbasid-pressure',
    title: 'عباسیان و امامان در تنگنا',
    description:
      'خلافت عباسی، سامرا، نظارت سیاسی و شبکه وکالتی که جامعه شیعه را در نبود دسترسی مستقیم اداره کرد.',
    articleIds: ['abbasid-caliphate', 'samarra-city'],
  },
  {
    stepId: 'askari-succession',
    title: 'امام حسن عسکری و پرسش جانشینی',
    description:
      'سال ۲۶۰ قمری، اختلاف گزارش‌ها درباره تولد فرزند امام و بحران جامعه امامیه بر سر جانشینی.',
    articleIds: ['twelfth-imam', 'succession-crisis-article'],
  },
  {
    stepId: 'minor-occultation-start',
    title: 'آغاز غیبت صغری',
    description:
      'چهار نایب خاص، توقیعات و سازمانی که پیوند جامعه با امام غایب را حفظ کرد.',
    articleIds: ['sughra-kubra', 'four-deputies-intro', 'tawqiat-intro'],
  },
  {
    stepId: 'deputyship-institutions',
    title: 'نهاد نیابت',
    description:
      'توقیعات، گردش وجوه، مکاتبه با قم و معیارهای جامعه برای تشخیص مدعیان نیابت.',
    articleIds: ['wikala-network-article', 'safara-historiography'],
  },
  {
    stepId: 'major-occultation',
    title: 'گذار به غیبت کبری',
    description:
      'از پایان نیابت خاص تا کلام صدوق، مفید و طوسی و شکل‌گیری انتظار و مرجعیت علمی.',
    articleIds: ['why-ghayba-doctrine', 'occultation-theology', 'intizar'],
  },
]
