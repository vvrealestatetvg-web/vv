package com.vvrealestate.entity;

public final class DomainEnums {
    private DomainEnums() {}

    public enum EnquiryType {
        CONSULTATION, CONTACT, WHATSAPP_QUICK, LAYOUT_SERVICE, DOCUMENTATION_SERVICE
    }

    public enum TransactionType {
        BUY, SELL, RENT, LEASE, GENERAL
    }

    public enum PropertyType {
        PLOT_LAND, HOME, OTHER
    }

    public enum EnquiryStatus {
        NEW, CONTACTED, CONSULTATION_SCHEDULED, IN_PROGRESS, COMPLETED, CLOSED
    }

    public enum ConsultationType {
        IN_PERSON, PHONE
    }

    public enum AppointmentStatus {
        PENDING, CONFIRMED, RESCHEDULED, COMPLETED, CANCELLED, NO_SHOW
    }

    public enum RecommendationType {
        YES, MAYBE, NO
    }

    public enum PublicationStatus {
        PENDING, APPROVED, REJECTED, REMOVED
    }

    public enum FollowUpStatus {
        PENDING, DONE, CANCELLED
    }

    public enum ServiceCategory {
        BUSINESS, GOVERNMENT
    }
}
