export type TransactionType = 'BUY' | 'SELL' | 'RENT' | 'LEASE' | 'GENERAL';
export type PropertyType = 'PLOT_LAND' | 'HOME' | 'OTHER';
export type EnquiryType = 'CONSULTATION' | 'CONTACT' | 'WHATSAPP_QUICK' | 'LAYOUT_SERVICE' | 'DOCUMENTATION_SERVICE';
export type EnquiryStatus = 'NEW' | 'CONTACTED' | 'CONSULTATION_SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED' | 'CLOSED';
export type ConsultationType = 'IN_PERSON' | 'PHONE';
export type AppointmentStatus = 'PENDING' | 'CONFIRMED' | 'RESCHEDULED' | 'COMPLETED' | 'CANCELLED' | 'NO_SHOW';
export type RecommendationType = 'YES' | 'MAYBE' | 'NO';
export type PublicationStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'REMOVED';
export type FollowUpStatus = 'PENDING' | 'DONE' | 'CANCELLED';
export type ServiceCategory = 'BUSINESS' | 'GOVERNMENT';

export interface BusinessHoursItem {
  dayOfWeek: number;
  openingTime: string;
  closingTime: string;
  active: boolean;
}

export interface BusinessInfo {
  businessName: string;
  founderName: string;
  establishedYear: string;
  officeAddress: string;
  officeAddressTamil: string;
  contactNumber: string;
  whatsappNumber: string;
  whatsappEnabled: boolean;
  googleMapsUrl: string;
  taglineEn: string;
  taglineTa: string;
  workingHoursMonSat: string;
  workingHoursSun: string;
  appointmentDurationMinutes: number;
  officePhotoUrl: string;
  workingHours: BusinessHoursItem[];
}

export interface ServiceItem {
  id: number;
  slug: string;
  serviceName: string;
  tamilName: string;
  description: string;
  tamilDescription: string;
  category: ServiceCategory;
  externalUrl: string | null;
}

export interface LocationItem {
  id: number;
  locationName: string;
  tamilName: string;
}

export interface BudgetOption {
  id: number;
  transactionType: TransactionType;
  minimumAmount: number | null;
  maximumAmount: number | null;
  label: string;
  tamilLabel: string;
}

export interface SlotItem {
  startTime: string;
  endTime: string;
  label: string;
  available: boolean;
  reason: string | null;
}

export interface AvailableSlotsResponse {
  date: string;
  timezone: string;
  durationMinutes: number;
  open: boolean;
  slots: SlotItem[];
}

export interface TestimonialItem {
  id: number;
  customerName: string;
  locality: string;
  rating: number;
  consultationExperience: string;
  comments: string | null;
  recommendation: RecommendationType;
  createdAt: string;
}

export interface EnquirySubmissionResponse {
  enquiryReferenceId: string;
  appointmentReferenceId: string | null;
  managementToken: string | null;
  status: string;
  consultationType: ConsultationType | null;
  appointmentStartTime: string | null;
  appointmentEndTime: string | null;
  message: string;
}

export interface AppointmentManagementData {
  appointmentReferenceId: string;
  enquiryReferenceId: string;
  customerName: string;
  currentArea: string;
  transactionType: TransactionType;
  propertyType: PropertyType;
  propertySubtype: string | null;
  budgetPreference: string | null;
  preferredLocations: string[];
  customLocation: string | null;
  consultationType: ConsultationType;
  startTime: string;
  endTime: string;
  status: AppointmentStatus;
  feedbackEligible: boolean;
  feedbackSubmitted: boolean;
  feedbackToken: string | null;
  businessContact: Record<string, string>;
}

export interface FeedbackContext {
  appointmentReferenceId: string;
  customerName: string;
  consultationType: ConsultationType;
  appointmentTime: string;
  eligible: boolean;
  alreadySubmitted: boolean;
}

export interface AdminUser {
  id: number;
  username: string;
  role: string;
}

export interface ChartPoint {
  label: string;
  count: number;
}

export interface DashboardStats {
  totalEnquiries: number;
  newEnquiries: number;
  pendingAppointments: number;
  confirmedAppointments: number;
  todaysAppointments: number;
  completedConsultations: number;
  phoneConsultations: number;
  inPersonConsultations: number;
  averageRating: number | null;
  totalFeedbackCount: number;
  monthlyEnquiries: ChartPoint[];
  propertyTypeDistribution: ChartPoint[];
  locationPreferences: ChartPoint[];
  budgetDistribution: ChartPoint[];
  consultationOutcomes: ChartPoint[];
}

export interface CustomerSummary {
  id: number;
  fullName: string;
  mobileNumber: string;
  email: string | null;
  currentArea: string;
  preferredLanguage: string;
  consentTimestamp: string;
  createdAt: string;
  enquiryCount: number;
  appointmentCount: number;
}

export interface FollowUpItem {
  id: number;
  enquiryId: number;
  enquiryReferenceId: string;
  customerName: string;
  mobileNumber: string;
  followUpDate: string;
  notes: string | null;
  status: FollowUpStatus;
  createdAt: string;
}

export interface EnquiryDetail {
  id: number;
  referenceId: string;
  customerId: number;
  customerName: string;
  mobileNumber: string;
  email: string | null;
  currentArea: string;
  preferredLanguage: string;
  enquiryType: EnquiryType;
  transactionType: TransactionType;
  propertyType: PropertyType;
  propertySubtype: string | null;
  preferredLandArea: string | null;
  landAreaUnit: string | null;
  budgetMin: number | null;
  budgetMax: number | null;
  budgetPreference: string | null;
  leaseDuration: string | null;
  preferredLocations: string[];
  customLocation: string | null;
  additionalRequirements: string | null;
  internalNotes: string | null;
  status: EnquiryStatus;
  createdAt: string;
  updatedAt: string;
  followUps: FollowUpItem[];
}

export interface AppointmentDetail {
  id: number;
  referenceId: string;
  enquiryReferenceId: string;
  customerId: number;
  customerName: string;
  mobileNumber: string;
  currentArea: string;
  preferredLanguage: string;
  transactionType: TransactionType;
  propertyType: PropertyType;
  budgetPreference: string | null;
  consultationType: ConsultationType;
  startTime: string;
  endTime: string;
  status: AppointmentStatus;
  internalNotes: string | null;
  managementLink: string;
  feedbackLink: string | null;
  feedbackSubmitted: boolean;
  createdAt: string;
}

export interface BlockedSlot {
  id: number;
  startTime: string;
  endTime: string;
  reason: string | null;
}

export interface AdminFeedbackItem {
  id: number;
  appointmentId: number;
  appointmentReferenceId: string;
  customerName: string;
  currentArea: string;
  rating: number;
  consultationExperience: string | null;
  comments: string | null;
  recommendation: RecommendationType;
  publicationConsent: boolean;
  publicationStatus: PublicationStatus;
  createdAt: string;
}

export interface AdminSettingsData {
  settings: Record<string, string>;
  workingHours: BusinessHoursItem[];
  locations: Array<{ id?: number; locationName: string; tamilName: string; displayOrder: number; active: boolean }>;
  budgetOptions: Array<{
    id?: number;
    transactionType: TransactionType;
    minimumAmount: number | null;
    maximumAmount: number | null;
    label: string;
    tamilLabel: string;
    displayOrder: number;
    active: boolean;
  }>;
  services: Array<{
    id?: number;
    slug: string;
    serviceName: string;
    tamilName: string;
    description: string;
    tamilDescription: string;
    category: ServiceCategory;
    externalUrl: string | null;
    displayOrder: number;
    active: boolean;
  }>;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}
