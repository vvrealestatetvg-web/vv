import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, Compass, Layers, Map as MapIcon, Users } from 'lucide-react';
import { SeoHead } from '../../components/common/SeoHead';

export const LayoutDevelopmentPage: React.FC = () => {
  const { i18n } = useTranslation();
  const isTa = i18n.language === 'ta';

  const pillars = isTa
    ? [
        {
          icon: MapIcon,
          title: 'குடியிருப்பு மனைப்பிரிவு மேம்பாடு',
          desc: 'நிலத்தின் அணுகல், சாலை திட்டமிடல் மற்றும் குடியிருப்பு மனைப் பயன்பாட்டிற்கான ஆலோசனை.',
        },
        {
          icon: Users,
          title: 'நில உரிமையாளர் ஆலோசனை',
          desc: 'தனிப்பட்ட மற்றும் குடும்ப நில உரிமையாளர்களுக்குச் சிறந்த மேம்பாட்டு வாய்ப்புகளை மதிப்பிடுவதில் வழிகாட்டுதல்.',
        },
        {
          icon: Layers,
          title: 'திட்டமிடல் & ஒருங்கிணைப்பு',
          desc: 'அளவீடு, ஆவண சரிபார்ப்பு மற்றும் மேம்பாட்டுப் பணிகளின் படிப்படியான ஒருங்கிணைப்பு.',
        },
        {
          icon: Compass,
          title: 'வாடிக்கையாளர் ஆலோசனை',
          desc: 'நடைமுறை சாத்தியக்கூறுகள் மற்றும் கால அட்டவணை குறித்துத் தனிப்பட்ட ஆலோசனை.',
        },
      ]
    : [
        {
          icon: MapIcon,
          title: 'Residential Layout Development',
          desc: 'Structured advisory on residential plot planning, road access alignment, and neighborhood usability.',
        },
        {
          icon: Users,
          title: 'Landowner Consultation',
          desc: 'Private, straightforward discussions with landowners to evaluate development options suited to their land.',
        },
        {
          icon: Layers,
          title: 'Planning & Coordination',
          desc: 'Coordinated support across measurement review, layout structuring, and development workflow stages.',
        },
        {
          icon: Compass,
          title: 'Property Development Assistance',
          desc: 'Practical step-by-step guidance from initial feasibility discussions through customer readiness.',
        },
      ];

  const processSteps = isTa
    ? [
        'நில விவரங்கள் மற்றும் உரிமையாளர் இலக்குகளைப் பற்றிய தனிப்பட்ட ஆலோசனை.',
        'நிலப் பயன்பாடு, அணுகல் மற்றும் ஆவணத் தேவைகளின் ஆரம்ப மதிப்பாய்வு.',
        'மனைப்பிரிவு திட்டமிடல் மற்றும் மேம்பாட்டு நிலைகளின் ஒருங்கிணைப்பு.',
        'வாடிக்கையாளர் தேவைகளுக்கு ஏற்ப அடுத்தகட்ட ஆலோசனை மற்றும் வழிகாட்டுதல்.',
      ]
    : [
        'Private landowner consultation to understand land objectives and timelines.',
        'Preliminary review of site access, measurements, and documentation readiness.',
        'Layout structuring, planning coordination, and development stage guidance.',
        'Continued customer consultation and private enquiry handling.',
      ];

  return (
    <div className="container-vv py-12 lg:py-20 space-y-14">
      <SeoHead
        title={isTa ? 'மனைப்பிரிவு மேம்பாடு' : 'Layout Development'}
        description="Residential layout development consultation, landowner advisory, and planning coordination in Thiruvalangadu and Tiruvallur District."
        canonicalPath="/services/layout-development"
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 space-y-5">
          <span className="inline-block rounded-full bg-lime-electric text-charcoal px-4 py-1 text-xs font-bold uppercase tracking-wider">
            {isTa ? 'நிறுவன சேவை' : 'Business Service'}
          </span>
          <h1 className="font-heading text-3xl sm:text-5xl font-bold text-charcoal leading-tight">
            {isTa ? 'மனைப்பிரிவு மேம்பாடு & நில ஆலோசனை' : 'Residential Layout Development & Landowner Consultation'}
          </h1>
          <p className="text-bodytext text-base sm:text-lg leading-relaxed">
            {isTa
              ? 'நில உரிமையாளர்கள் மற்றும் சொத்து மேம்பாட்டாளர்களுக்குப் பொறுப்பான திட்டமிடல் மற்றும் ஒருங்கிணைப்பு ஆலோசனையை வி.வி ரியல் எஸ்டேட் வழங்குகிறது. ரகசியத்தன்மை காரணமாக தற்போதைய திட்ட வரைபடங்கள் பொதுவில் வெளியிடப்படாது.'
              : 'V.V Real Estate assists landowners and families with residential layout development planning, coordination, and consultation. To protect client confidentiality, specific layouts and plot availability are discussed strictly in private.'}
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link to="/services/real-estate?propertyType=PLOT_LAND" className="btn-lime">
              <span>{isTa ? 'சேவை விசாரணை தொடங்கவும்' : 'Start Layout Enquiry'}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link to="/contact" className="btn-outline-charcoal">
              {isTa ? 'அலுவலகத்தைத் தொடர்பு கொள்ள' : 'Contact Our Office'}
            </Link>
          </div>
        </div>
        <div className="lg:col-span-5">
          <div className="rounded-card overflow-hidden border border-borderline shadow-lg">
            <img
              src="/images/plot-land.jpg"
              alt="Representative residential land parcel"
              className="w-full h-72 sm:h-80 object-cover"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {pillars.map((p) => {
          const Icon = p.icon;
          return (
            <div key={p.title} className="card-vv p-7 space-y-3">
              <div className="w-11 h-11 rounded-2xl bg-platinum flex items-center justify-center text-charcoal">
                <Icon className="w-5 h-5" />
              </div>
              <h2 className="font-heading text-xl font-bold text-charcoal">{p.title}</h2>
              <p className="text-sm text-bodytext leading-relaxed">{p.desc}</p>
            </div>
          );
        })}
      </div>

      <div className="card-vv bg-charcoal text-white p-8 sm:p-10 space-y-6">
        <h2 className="font-heading text-2xl sm:text-3xl font-bold">
          {isTa ? 'மனைப்பிரிவு மேம்பாட்டு செயல்முறை' : 'Development Consultation Process'}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {processSteps.map((stepText, idx) => (
            <div key={idx} className="card-dark-vv p-5">
              <span className="font-heading text-xl font-bold text-lime-electric">0{idx + 1}</span>
              <p className="text-sm text-white/85 mt-2 leading-relaxed">{stepText}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
