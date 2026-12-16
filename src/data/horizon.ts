import type { HorizonArticle, HorizonAxis, HorizonData, HorizonObjection } from '../types/horizon'

import article01 from './horizon/article-01.json'
import article02 from './horizon/article-02.json'
import article03 from './horizon/article-03.json'
import article04 from './horizon/article-04.json'
import article05 from './horizon/article-05.json'
import article06 from './horizon/article-06.json'
import article07 from './horizon/article-07.json'
import article08 from './horizon/article-08.json'

const articles = [
  article01,
  article02,
  article03,
  article04,
  article05,
  article06,
  article07,
  article08,
] as HorizonArticle[]

const axes: HorizonAxis[] = [
  {
    id: 'civilization',
    order: 1,
    title: 'تمدن و جامعه‌سازی',
    description:
      'تمدن از نهادهای عادل و انسان‌های مسئول ساخته می‌شود. این محور می‌پرسد تمدن چگونه زاده می‌شود و جامعه مطلوب مهدوی چه ویژگی‌هایی دارد.',
  },
  {
    id: 'revolution',
    order: 2,
    title: 'انقلاب و تحول اجتماعی',
    description:
      'تغییر اجتماعی یک راه ندارد. این محور سه راه اصلاح، انقلاب و دگرگونی آرام را از هم جدا می‌کند و جای مردم را در هر یک نشان می‌دهد.',
  },
  {
    id: 'resistance',
    order: 3,
    title: 'دشمن‌شناسی و مقاومت در برابر سلطه',
    description:
      'سلطه امروز با بدهی و رسانه کار می‌کند، نه فقط با لشکر. این محور مکانیسم‌های سلطه را می‌شناسد و مرز میان دشمن‌شناسی و دشمن‌تراشی را روشن می‌کند.',
  },
  {
    id: 'expectation',
    order: 4,
    title: 'انتظار و مسئولیت انسان',
    description:
      'انتظار در نگاه مهدوی دعوت به سکون نیست؛ آماده‌سازی است. این محور نشان می‌دهد که مسئولیت اجتماعی و کار روزمره چگونه بخشی از انتظارند.',
  },
]

const objections: HorizonObjection[] = [
  {
    question: 'این نوشته‌ها سیاسی است و به مهدویت ربطی ندارد.',
    answer:
      'این بخش «تحلیلی و دیدگاهی» است و از پیام اجتماعی باور به امام زمان می‌گوید؛ عدالت و اداره جامعه بخشی از همان پیام است. امام علی علیه‌السلام خود کارگزار عادل برمی‌گزید و از مردم می‌خواست حق را بی‌طرفانه بگویند. داده‌های تاریخی این سایت در بخش‌های گاه‌شمار، نقشه و درس‌ها آمده است.',
  },
  {
    question: 'مگر انتظار به معنای نشستن و دعا کردن نیست؟',
    answer:
      'دعا کندر کار است، نه جانشین آن. در روایات، انتظار با پرهیزگاری و آماده‌سازی همراه آمده است. کسی که در حق‌خوری شریک است یا به گناه دیگران چشم می‌بندد، منتظر نیست؛ حتی اگر هر روز دعای فرج بخواند.',
  },
  {
    question: 'نقد سلطه و استعمار، مردم دیگر کشورها را دشمن می‌کند.',
    answer:
      'نقد ما به دولت‌ها، نظام‌ها و سیاست‌هایی است که سلطه می‌سازند، نه به ملت‌ها و ادیان. معیار ما عدالت است؛ قرآنی که دشمن‌شناسی را می‌آموزد، هم‌زمان هشدار می‌دهد که کینه‌توزی نسبت به یک گروه، شما را به بی‌عدالتی نکشاند.',
  },
  {
    question: 'این حرف‌ها آرمان‌خواهی است و در دنیای واقعی کار نمی‌کند.',
    answer:
      'آرمان بی‌عمل شعار است و عمل بی‌آرمان گیج. نمونه‌های این بخش از جنبش‌های واقعی تاریخی و کارهای کوچک روزمره گرفته شده‌اند؛ همان کارهایی که جامعه را از درون می‌سازند و در هیچ آمار رسمی ثبت نمی‌شوند.',
  },
]

export const horizonData: HorizonData = {
  label: 'بخش تحلیلی و دیدگاهی',
  title: 'افق مهدوی',
  subtitle: 'تمدن، عدالت و مسئولیت اجتماعی',
  thesis:
    'باور به امام زمان علیه‌السلام دعوت به چشم‌داشتِ صرف نیست؛ دعوتی است به ساختن جامعه‌ای عادل، آگاه و مسئول در همین امروز.',
  introduction:
    'این بخش، جدا از درس‌ها و گزارش‌های تاریخی سایت، یک نگاه تحلیلی و دیدگاهی است. هشت مقاله کوتاه در چهار محور نشان می‌دهند که انتظارِ راستین چگونه به تمدن‌سازی، عدالت، مقاومت آگاهانه و مسئولیت روزمره تبدیل می‌شود. خواندن این مقاله‌ها به ترتیب پیشنهاد می‌شود، اما هر یک جداگانه هم کامل است.',
  axes,
  objections,
  articles,
}

export const sortedHorizonArticles = [...articles].sort((a, b) => a.order - b.order)

export const horizonArticleById = new Map(articles.map((article) => [article.id, article]))

export const horizonAxisById = new Map(axes.map((axis) => [axis.id, axis]))

export function horizonArticlesForAxis(axisId: HorizonAxis['id']): HorizonArticle[] {
  return sortedHorizonArticles.filter((article) => article.axis === axisId)
}

export const horizonWordCount = articles.reduce(
  (total, article) =>
    total +
    [article.intro, ...article.sections.flatMap((section) => section.paragraphs), article.closing]
      .join(' ')
      .split(/\s+/)
      .filter(Boolean).length,
  0,
)
