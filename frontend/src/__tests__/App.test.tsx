import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Navbar } from '../components/layout/Navbar';
import { FloatingEnquiryWidget } from '../features/floating-widget/FloatingEnquiryWidget';
import { ConsultationWizard } from '../features/wizard/ConsultationWizard';
import i18n from '../locales/i18n';
import { publicApi } from '../services/api';

vi.mock('../services/api', async () => {
  const actual = await vi.importActual<typeof import('../services/api')>('../services/api');
  return {
    ...actual,
    publicApi: {
      ...actual.publicApi,
      getBusinessInfo: vi.fn().mockResolvedValue({
        businessName: 'V.V Real Estate',
        founderName: 'R. Krishnamoorthy',
        establishedYear: '2011',
        officeAddress: 'Near Sub Registrar Office, Thiruvalangadu, Tiruvallur District, Tamil Nadu, India',
        officeAddressTamil: 'சார்பதிவாளர் அலுவலகம் அருகில், திருவாலங்காடு',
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
      }),
      getLocations: vi.fn().mockResolvedValue([
        { id: 1, locationName: 'Thiruvallur and surroundings', tamilName: 'திருவள்ளூர்' },
        { id: 4, locationName: 'Thiruvalangadu', tamilName: 'திருவாலங்காடு' },
        { id: 8, locationName: 'Other nearby locations', tamilName: 'பிற அருகிலுள்ள இடங்கள்' },
      ]),
      getBudgetOptions: vi.fn().mockResolvedValue([
        { id: 1, transactionType: 'BUY', minimumAmount: 500000, maximumAmount: 1000000, label: '₹5–10 lakhs', tamilLabel: '₹5–10 லட்சம்' },
      ]),
      getAvailableSlots: vi.fn().mockResolvedValue({
        date: '2026-12-20',
        timezone: 'Asia/Kolkata',
        durationMinutes: 30,
        open: true,
        slots: [{ startTime: '2026-12-20T10:00:00', endTime: '2026-12-20T10:30:00', label: '10:00 AM', available: true, reason: null }],
      }),
    },
  };
});

describe('V.V Real Estate UI Components', () => {
  beforeEach(() => {
    i18n.changeLanguage('en');
  });

  it('renders Navbar with Services dropdown distinguishing Business and Government services and switches to Tamil', () => {
    render(
      <MemoryRouter>
        <Navbar />
      </MemoryRouter>
    );

    expect(screen.getByText('V.V Real Estate')).toBeInTheDocument();
    const servicesBtn = screen.getByRole('button', { name: /services/i });
    fireEvent.click(servicesBtn);

    expect(screen.getByText('Business Services')).toBeInTheDocument();
    expect(screen.getByText('Government Property Services')).toBeInTheDocument();
    expect(screen.getByText('View Patta / Chitta')).toBeInTheDocument();

    const langBtn = screen.getByRole('button', { name: /switch language between english and tamil/i });
    fireEvent.click(langBtn);
    expect(screen.getByText('முகப்பு')).toBeInTheDocument();
  });

  it('expands FloatingEnquiryWidget showing Call Us tel link and Chat With Us option', async () => {
    render(
      <MemoryRouter>
        <FloatingEnquiryWidget />
      </MemoryRouter>
    );

    const toggleBtn = screen.getByRole('button', { name: /enquiry/i });
    fireEvent.click(toggleBtn);

    const callLink = await screen.findByRole('link', { name: /call us/i });
    expect(callLink).toHaveAttribute('href', 'tel:+919791598189');
    expect(screen.getByText('Chat With Us')).toBeInTheDocument();
    expect(screen.getByText('Book Consultation')).toBeInTheDocument();
  });

  it('navigates ConsultationWizard steps with conditional Plot/Home fields and validation', async () => {
    render(
      <MemoryRouter initialEntries={['/services/real-estate']}>
        <ConsultationWizard />
      </MemoryRouter>
    );

    // Clicking Continue on Step 1 without selection shows validation error
    fireEvent.click(screen.getByRole('button', { name: /continue/i }));
    expect(screen.getByRole('alert')).toBeInTheDocument();

    // Select Buy -> Continue -> Step 2
    fireEvent.click(screen.getByText('Buy'));
    fireEvent.click(screen.getByRole('button', { name: /continue/i }));

    expect(screen.getByText(/what type of property are you looking for/i)).toBeInTheDocument();

    // Select Plot / Land -> shows land area & unit fields
    fireEvent.click(screen.getByText('Plot / Land'));
    expect(screen.getByText(/preferred land area/i)).toBeInTheDocument();

    // Switch to Home -> shows BHK options
    fireEvent.click(screen.getByText('Home'));
    expect(screen.getByText(/2 BHK/i)).toBeInTheDocument();

    // Proceed to Step 3 (Locations)
    fireEvent.click(screen.getByRole('button', { name: /continue/i }));
    await waitFor(() => {
      expect(screen.getByText('Thiruvalangadu')).toBeInTheDocument();
    });

    // Select Other nearby locations -> shows custom location input
    fireEvent.click(screen.getByText('Other nearby locations'));
    expect(screen.getByPlaceholderText(/enter town, village/i)).toBeInTheDocument();
    expect(publicApi.getLocations).toHaveBeenCalled();
  });
});
