import { Link } from 'react-router-dom';
import { useDocumentTitle } from '../lib/useDocumentTitle.js';
import SectionHead from '../components/SectionHead.jsx';
import { Icon } from '../components/icons.jsx';

const VALUES = [
  {
    title: 'اول فرم‌های نرم',
    body: 'لبه‌های گرد، نشیمن‌های عمیق‌تر و ارتفاع‌های کم‌تر. آسایش پیش از آنکه حس باشد، فرم است؛ پس هر طراحی از بدن انسان آغاز می‌شود.',
  },
  {
    title: 'متریال صادق',
    body: 'بوکله ایتالیایی، کتان شسته‌شده اروپایی، بلوط یکپارچه، سفال دست‌ساز. هرگز متریالی به کار نمی‌بریم که ادای چیز دیگری را در بیاورد.',
  },
  {
    title: 'ساخته‌شده برای تعمیر',
    body: 'رویه‌های جداشدنی، پایه‌های قابل تعویض و کارگاه‌هایی که می‌توانیم با آن‌ها تماس بگیریم. هر قطعه باید بتواند یک یا دو دهه از مد جلوتر بماند.',
  },
];

export default function About() {
  useDocumentTitle('درباره ما');

  return (
    <div className="container">
      <div className="page-head">
        <div className="page-head__inner">
          <div style={{ maxWidth: '46rem' }}>
            <div className="breadcrumbs">
              <Link to="/">خانه</Link>
              <span>/</span>
              <span>درباره ما</span>
            </div>
            <h1 className="display" style={{ fontSize: 'clamp(2.2rem, 4.6vw, 4rem)' }}>
              استودیویی کوچک
              <br />
              برای فضاهای داخلی امروزی
            </h1>
          </div>
          <p className="lede" style={{ maxWidth: '34ch' }}>
            AURA در سال 2018 در کپنهاگ با یک تعریف ساده شکل گرفت: قطعه‌های کمتر، ساخت بهتر، در رنگ‌هایی
            که آرام می‌مانند.
          </p>
        </div>
      </div>

      <section className="about-split">
        <div className="about-split__media">
          <img src="/images/lifestyle/scandi-sunlit.jpg" alt="نور خورشید که روی نشیمن اسکاندیناوی می‌تابد" />
        </div>
        <div className="stack-16">
          <span className="eyebrow">داستان ما</span>
          <h2 className="h2">مبلمانی که از دل اتاق‌ها می‌آید، نه از کاتالوگ‌ها</h2>
          <p className="lede">
            ما کار را به‌عنوان یک استودیوی معماری داخلی آغاز کردیم؛ چیدمان آپارتمان‌هایی که در آن‌ها هر
            سانتی‌متر اهمیت داشت. همان کار به ما آموخت یک صندلی باید چه کند: گفت‌وگو را نگه دارد، در گوشه‌ای
            جا شود، از پس یک خانواده بربیاید. پس وقتی طراحی مجموعه خودمان را آغاز کردیم، اول اتاق‌ها را
            کشیدیم و بعد محصول‌ها را.
          </p>
          <p className="lede">
            امروز با سه کارگاه خانوادگی در پرتغال، دانمارک و لیتوانی کار می‌کنیم. مجموعه‌ها عمداً کوتاه
            می‌مانند — هر بار دوازده قطعه — تا هر طرح به‌جای جایگزین‌شدن، پالایش شود.
          </p>
          <div className="about-stats">
            <div>
              <strong>2018</strong>
              <span>تأسیس استودیو</span>
            </div>
            <div>
              <strong>3</strong>
              <span>کارگاه‌های همکار</span>
            </div>
            <div>
              <strong>2 سال</strong>
              <span>گارانتی اسکلت</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section section--tight">
        <SectionHead
          eyebrow="باورداشت‌های ما"
          title="سه اصل آرام"
          description="همه‌چیز را همین‌ها تعیین می‌کنند — از عمق یک نشیمن تا وزن یک گلدان."
        />
        <div className="about-values">
          {VALUES.map((value) => (
            <div className="value-card" key={value.title}>
              <Icon.Leaf />
              <strong>{value.title}</strong>
              <p>{value.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section section--tight">
        <div className="promo">
          <div className="promo__copy">
            <span className="eyebrow">به دیدار ما بیایید</span>
            <h2 className="display" style={{ fontSize: 'clamp(1.8rem, 3.2vw, 2.8rem)' }}>
              قطعه‌ها را از نزدیک ببینید
            </h2>
            <p className="lede">
              شوروم ما در کپنهاگ با وقت قبلی، سه‌شنبه تا شنبه باز است. پلان خانه‌تان را بیاورید تا در چیدن
              اتاق کنارتان باشیم.
            </p>
            <Link to="/contact" className="btn btn--primary">
              رزرو بازدید <Icon.ArrowRight />
            </Link>
          </div>
          <div className="promo__media">
            <img src="/images/lifestyle/editorial-living.jpg" alt="فضای داخلی شوروم AURA" loading="lazy" />
          </div>
        </div>
      </section>
    </div>
  );
}
