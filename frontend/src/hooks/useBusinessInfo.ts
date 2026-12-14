import { useEffect, useState } from 'react';
import { publicApi } from '../services/api';
import type { BusinessInfo } from '../types';

export const DEFAULT_BUSINESS_INFO: BusinessInfo = {
  businessName: 'V.V Real Estate',
  founderName: 'R. Krishnamoorthy',
  establishedYear: '2011',
  officeAddress: 'Near Sub Registrar Office, Thiruvalangadu, Tiruvallur District, Tamil Nadu, India',
  officeAddressTamil: 'சார்பதிவாளர் அலுவலகம் அருகில், திருவாலங்காடு, திருவள்ளூர் மாவட்டம், தமிழ்நாடு, இந்தியா',
  contactNumber: '+91 9791598189',
  whatsappNumber: '+91 9791598189',
  whatsappEnabled: true,
  googleMapsUrl: 'https://share.google/XxUYCZZ2AcPjRrqM6',
  taglineEn: 'Your Property. Our Responsibility.',
  taglineTa: 'உங்கள் சொத்து, எங்கள் பொறுப்பு.',
  workingHoursMonSat: '9:00 AM – 6:00 PM',
  workingHoursSun: '9:00 AM – 1:00 PM',
  appointmentDurationMinutes: 30,
  officePhotoUrl: '/images/office-photo.jpg',
  workingHours: [],
};

export function useBusinessInfo() {
  const [info, setInfo] = useState<BusinessInfo>(DEFAULT_BUSINESS_INFO);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    publicApi
      .getBusinessInfo()
      .then((data) => {
        if (active) setInfo(data);
      })
      .catch(() => {
        // Fallback to confirmed static defaults if API is temporarily unreachable
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return { info, loading };
}
