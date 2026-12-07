/** The recommended reading order shown on the home page and the learning hub. */
export interface LearningStep {
  title: string
  description: string
  articleIds: string[]
}

export const learningPath: LearningStep[] = [
  {
    title: 'مهدویت چیست؟',
    description: 'با معنای واژه، ریشه‌های تاریخی و تفاوت باورهای اسلامی درباره منجی آشنا شوید.',
    articleIds: ['mahdiyyat-chist', 'mahdi-in-islamic-thought'],
  },
  {
    title: 'امامت و معنای غیبت',
    description: 'جایگاه امام در تشیع و اینکه پنهان‌شدن امام چه پرسشی ایجاد می‌کند.',
    articleIds: ['imamat-in-imamiyya', 'ghayba-meaning'],
  },
  {
    title: 'زمینه تاریخی',
    description: 'خلافت عباسی، سامرا و جامعه شیعه در سده سوم قمری.',
    articleIds: ['abbasid-caliphate', 'samarra-city'],
  },
  {
    title: 'امام یازدهم و تولد امام دوازدهم',
    description: 'از امامت حسن عسکری تا روایت تولد فرزندش و بحران سال ۲۶۰.',
    articleIds: ['twelfth-imam', 'succession-crisis-article'],
  },
  {
    title: 'غیبت صغری و چهار نایب',
    description: 'چگونه جامعه شیعه در نبود حضور آشکار امام اداره شد.',
    articleIds: ['sughra-kubra', 'four-deputies-intro', 'tawqiat-intro'],
  },
  {
    title: 'غیبت کبری و کلام امامیه',
    description: 'از پایان نیابت خاص تا نظام کلامی مفید، مرتضی و طوسی.',
    articleIds: ['why-ghayba-doctrine', 'occultation-theology'],
  },
  {
    title: 'پژوهش انتقادی',
    description: 'برای خوانندگان پیشرفته: روایت چهار نایب در ترازوی پژوهش معاصر.',
    articleIds: ['safara-historiography'],
  },
]
