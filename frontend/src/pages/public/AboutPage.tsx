import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, CheckCircle2, Compass, Eye, Target } from 'lucide-react';
import { SeoHead } from '../../components/common/SeoHead';
import { useBusinessInfo } from '../../hooks/useBusinessInfo';

export const AboutPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { info } = useBusinessInfo();
  const isTa = i18n.language === 'ta';
  const [officePhotoState, setOfficePhotoState] = React.useState<'loading' | 'ready' | 'fallback'>('loading');

  const timeline = isTa
    ? [
        { year: '2011', title: 'தொடக்கம்', desc: 'மக்களுக்குப் பொருத்தமான சொத்துகளைத் தேட உதவும் எளிய நோக்கத்துடன் ஆர். கிருஷ்ணமூர்த்தி அவர்களால் நிறுவப்பட்டது.' },
        { year: 'வளர்ச்சி', title: 'விரிவாக்கம்', desc: 'நிலம், குடியிருப்பு மனைகள், வீடுகள், வாடகை மற்றும் குத்தகை சேவைகளாக விரிவுபடுத்தப்பட்டது.' },
        { year: 'சேவைகள்', title: 'ஆவணம் & மேம்பாடு', desc: 'மனைப்பிரிவு மேம்பாடு, சட்ட சரிபார்ப்பு உதவி மற்றும் பட்டா மாற்ற ஆவணப் பணிகள் சேர்க்கப்பட்டன.' },
        { year: 'இன்று', title: 'திருவாலங்காடு & சுற்றுவட்டாரம்', desc: '2011-ல் தொடங்கிய அதே அர்ப்பணிப்புடன் வாடிக்கையாளர்களுக்குப் பொறுப்பான வழிகாட்டுதல் வழங்கப்படுகிறது.' },
      ]
    : [
        {
          year: '2011',
          title: 'Foundation',
          desc: 'Established by R. Krishnamoorthy with a clear purpose: to make finding suitable properties easier and more transparent.',
        },
        {
          year: 'Growth',
          title: 'Comprehensive Property Support',
          desc: 'Expanded across residential plots, agricultural land, independent homes, rentals, and lease consultations.',
        },
        {
          year: 'Expansion',
          title: 'Layouts & Documentation',
          desc: 'Integrated layout development consultation, legal verification coordination, Patta transfer, and documentation support.',
        },
        {
          year: 'Today',
          title: 'Serving From Thiruvalangadu',
          desc: 'Continuing the same commitment since 2011 for families across Tiruvallur District and surrounding areas.',
        },
      ];

  const values = isTa
    ? ['நம்பிக்கை மற்றும் நேர்மை', 'வாடிக்கையாளர் திருப்தி', 'வெளிப்படைத்தன்மை', 'தொழில்முறை பொறுப்பு', 'தரத்திற்கான அர்ப்பணிப்பு']
    : ['Trust and integrity', 'Customer satisfaction', 'Transparency', 'Professional responsibility', 'Commitment to quality'];

  return (
    <div className="container-vv py-12 lg:py-20 space-y-16">
      <SeoHead
        title={t('nav.about')}
        description="Learn about V.V Real Estate, founded in 2011 by R. Krishnamoorthy in Thiruvalangadu, Tiruvallur District."
        canonicalPath="/about"
      />

      {/* Intro Header */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-7 space-y-5">
          <div className="inline-flex items-center gap-3 rounded-full bg-charcoal text-white px-5 py-2 text-xs font-bold uppercase tracking-widest">
            <span className="text-lime-electric">2011</span>
            <span>•</span>
            <span>{t('brand.established')}</span>
          </div>
          <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-bold text-charcoal leading-tight">
            {isTa ? 'உங்கள் சொத்து, எங்கள் பொறுப்பு.' : 'Your Property. Our Responsibility.'}
          </h1>
          <p className="text-bodytext text-base sm:text-lg leading-relaxed">
            {isTa
              ? 'ஆர். கிருஷ்ணமூர்த்தி அவர்களால் 2011-ல் நிறுவப்பட்ட வி.வி ரியல் எஸ்டேட், திருவாலங்காடு மற்றும் திருவள்ளூர் மாவட்ட மக்களுக்கு நம்பகமான சொத்து ஆலோசனை மற்றும் ஆவண உதவிகளை வழங்கி வருகிறது.'
              : 'Established in 2011 by R. Krishnamoorthy, V.V Real Estate began as a small real estate business with a simple vision — to help people find suitable properties and make their property journey easier.'}
          </p>
        </div>

        <div className="lg:col-span-5">
          <div className="card-vv bg-charcoal text-white p-8 space-y-4">
            <p className="text-xs font-bold uppercase tracking-widest text-lime-electric">
              {isTa ? 'நிறுவனர் அறிமுகம்' : 'Founder'}
            </p>
            <h2 className="font-heading text-3xl font-bold">{info.founderName}</h2>
            <p className="text-sm text-white/80 leading-relaxed">
              {isTa
                ? '2011 முதல் உள்ளூர் சொத்துச் சந்தை அனுபவத்துடன், ஒவ்வொரு குடும்பத்திற்கும் வெளிப்படையான மற்றும் தனிப்பட்ட ஆலோசனை வழங்குவதைத் தன் நோக்கமாகக் கொண்டு செயல்படுகிறார்.'
                : 'Leading V.V Real Estate since 2011 with grounded local knowledge, personal accountability, and long-term customer relationships in Tiruvallur District.'}
            </p>
            <div className="pt-2 border-t border-white/10 text-xs text-white/65">
              {isTa ? info.officeAddressTamil : info.officeAddress}
            </div>
          </div>
        </div>
      </div>

      {/* Our Story + Office Photo */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-6 rounded-card overflow-hidden border border-borderline shadow-md bg-white">
          <img
            src={officePhotoState === 'fallback' ? info.officePhotoUrl : '/images/office-day.webp'}
            alt={officePhotoState === 'fallback' ? 'Office illustration' : 'V.V Real Estate office in Thiruvalangadu (daylight, retouched image)'}
            className={officePhotoState === 'fallback' ? 'w-full h-80 sm:h-96 object-cover' : 'w-full h-auto aspect-[4/3] object-contain'}
            loading="lazy"
            decoding="async"
            onLoad={() => setOfficePhotoState(state => state === 'fallback' ? state : 'ready')}
            onError={() => setOfficePhotoState('fallback')}
          />
          {officePhotoState === 'ready' && (
            <p className="px-3 py-2 text-xs text-bodytext">{isTa ? 'திருத்தப்பட்ட அலுவலகப் படம்' : 'Retouched office image'}</p>
          )}
        </div>
        <div className="lg:col-span-6 space-y-4 text-bodytext leading-relaxed">
          <h2 className="font-heading text-3xl font-bold text-charcoal">
            {isTa ? 'எங்கள் கதை' : 'Our Story'}
          </h2>
          {isTa ? (
            <>
              <p>
                சிறிய முயற்சியாகத் தொடங்கப்பட்ட வி.வி ரியல் எஸ்டேட், அர்ப்பணிப்பு, தொடர் முயற்சி மற்றும் வாடிக்கையாளர் திருப்திக்கான உறுதியால் முழுமையான ரியல் எஸ்டேட் நிறுவனமாக வளர்ந்துள்ளது.
              </p>
              <p>
                சொத்து வாங்குவது என்பது ஒரு நிதிப் பரிவர்த்தனை மட்டுமல்ல; அது ஒரு தனிநபரின் எதிர்காலத்தையும் குடும்பத்தின் கனவுகளையும் வடிவமைக்கும் முக்கியமான முடிவு என நாங்கள் நம்புகிறோம்.
              </p>
              <p>
                இன்று திருவாலங்காட்டிலிருந்து செயல்படும் வி.வி ரியல் எஸ்டேட், 2011-ல் தொடங்கிய அதே பொறுப்புணர்வுடன் தொடர்ந்து சேவையாற்றி வருகிறது.
              </p>
            </>
          ) : (
            <>
              <p>
                What started as a modest initiative gradually developed into a comprehensive real estate business through dedication, consistent effort, and a commitment to customer satisfaction.
              </p>
              <p>
                From land and residential property transactions to layout development, legal verification, and property documentation, the company continues to provide personalized assistance at every stage of the property journey.
              </p>
              <p>
                At V.V Real Estate, we believe purchasing a property is more than a financial transaction. It is an important decision that shapes an individual's future and fulfils a family's aspirations. Today, operating from Thiruvalangadu, V.V Real Estate continues its journey with the same commitment that inspired its establishment in 2011.
              </p>
            </>
          )}
        </div>
      </div>

      {/* Journey Timeline */}
      <div className="space-y-6">
        <h2 className="font-heading text-3xl font-bold text-charcoal">
          {isTa ? 'எங்கள் பயணம்' : 'Our Journey Since 2011'}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {timeline.map((item) => (
            <div key={item.year} className="card-vv p-6 space-y-2">
              <span className="inline-block rounded-full bg-lime-electric text-charcoal px-3 py-1 text-xs font-bold">
                {item.year}
              </span>
              <h3 className="font-heading text-xl font-bold text-charcoal pt-1">{item.title}</h3>
              <p className="text-sm text-bodytext leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Mission & Vision */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card-vv p-8 space-y-3">
          <div className="w-11 h-11 rounded-2xl bg-charcoal text-lime-electric flex items-center justify-center">
            <Target className="w-5 h-5" />
          </div>
          <h2 className="font-heading text-2xl font-bold text-charcoal">
            {isTa ? 'எங்கள் நோக்கம் (Mission)' : 'Our Mission'}
          </h2>
          <p className="text-bodytext leading-relaxed">
            {isTa
              ? 'வாடிக்கையாளர்கள் சொத்து பரிவர்த்தனைகள் மற்றும் ஆவணப் பணிகளை நம்பிக்கையுடன் மேற்கொள்ள உதவும் வகையில் எளிமையான, நம்பகமான மற்றும் வெளிப்படையான ரியல் எஸ்டேட் சேவைகளை வழங்குவது.'
              : 'To provide accessible, reliable, and transparent real estate services while helping customers navigate property transactions and documentation with confidence.'}
          </p>
        </div>

        <div className="card-vv p-8 space-y-3">
          <div className="w-11 h-11 rounded-2xl bg-lime-electric text-charcoal flex items-center justify-center">
            <Eye className="w-5 h-5" />
          </div>
          <h2 className="font-heading text-2xl font-bold text-charcoal">
            {isTa ? 'எங்கள் தொலைநோக்கு (Vision)' : 'Our Vision'}
          </h2>
          <p className="text-bodytext leading-relaxed">
            {isTa
              ? 'தரமான உதவி, நீண்டகால வாடிக்கையாளர் உறவுகள் மற்றும் பொறுப்பான சொத்து மேம்பாட்டின் மூலம் நம்பகமான ரியல் எஸ்டேட் சேவை நிறுவனமாகத் திகழ்வது.'
              : 'To become a trusted real estate service provider by delivering quality assistance, developing meaningful customer relationships, and contributing to responsible property development.'}
          </p>
        </div>
      </div>

      {/* Core Values */}
      <div className="card-vv bg-white p-8 space-y-5">
        <div className="flex items-center gap-2.5">
          <Compass className="w-6 h-6 text-charcoal" />
          <h2 className="font-heading text-2xl font-bold text-charcoal">
            {isTa ? 'எங்கள் அடிப்படை மதிப்புகள்' : 'Core Values'}
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {values.map((v) => (
            <div key={v} className="rounded-2xl bg-platinum p-4 flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-charcoal shrink-0" />
              <span className="font-semibold text-sm text-charcoal">{v}</span>
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div className="rounded-card bg-charcoal text-white p-8 sm:p-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <h2 className="font-heading text-2xl sm:text-3xl font-bold">{t('home.ctaTitle')}</h2>
          <p className="text-white/75 text-sm mt-1">{t('home.ctaSubtitle')}</p>
        </div>
        <Link to="/services/real-estate" className="btn-lime shrink-0">
          <span>{t('home.bookConsultation')}</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
};
