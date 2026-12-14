package com.vvrealestate.service;

import com.vvrealestate.dto.PublicDtos.*;
import com.vvrealestate.entity.Appointment;
import com.vvrealestate.entity.DomainEnums.AppointmentStatus;
import com.vvrealestate.entity.DomainEnums.PublicationStatus;
import com.vvrealestate.entity.Feedback;
import com.vvrealestate.exception.ApiException;
import com.vvrealestate.repository.AppointmentRepository;
import com.vvrealestate.repository.FeedbackRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class FeedbackService {

    private final AppointmentRepository appointmentRepository;
    private final FeedbackRepository feedbackRepository;

    public FeedbackService(AppointmentRepository appointmentRepository, FeedbackRepository feedbackRepository) {
        this.appointmentRepository = appointmentRepository;
        this.feedbackRepository = feedbackRepository;
    }

    @Transactional(readOnly = true)
    public FeedbackContextResponse getFeedbackContext(String token) {
        Appointment appointment = findByFeedbackToken(token);
        boolean alreadySubmitted = feedbackRepository.existsByAppointmentId(appointment.getId());
        boolean eligible = appointment.getStatus() == AppointmentStatus.COMPLETED && !alreadySubmitted;

        return new FeedbackContextResponse(
                appointment.getReferenceId(),
                appointment.getCustomer().getFullName(),
                appointment.getConsultationType(),
                appointment.getStartTime(),
                eligible,
                alreadySubmitted
        );
    }

    @Transactional
    public FeedbackSubmissionResponse submitFeedback(FeedbackSubmissionRequest req) {
        Appointment appointment = findByFeedbackToken(req.token());

        if (appointment.getStatus() != AppointmentStatus.COMPLETED) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "FEEDBACK_NOT_ELIGIBLE",
                    "Feedback can only be submitted after the consultation is completed");
        }

        if (feedbackRepository.existsByAppointmentId(appointment.getId())) {
            throw new ApiException(HttpStatus.CONFLICT, "FEEDBACK_ALREADY_SUBMITTED",
                    "Feedback has already been submitted for this consultation");
        }

        Feedback feedback = new Feedback();
        feedback.setAppointment(appointment);
        feedback.setCustomer(appointment.getCustomer());
        feedback.setRating(req.rating());
        feedback.setConsultationExperience(req.consultationExperience().trim());
        feedback.setComments(req.comments() != null && !req.comments().isBlank() ? req.comments().trim() : null);
        feedback.setRecommendation(req.recommendation());
        feedback.setPublicationConsent(req.publicationConsent());
        feedback.setPublicationStatus(PublicationStatus.PENDING);

        feedbackRepository.save(feedback);

        return new FeedbackSubmissionResponse(
                true,
                "Thank you for sharing your feedback with V.V Real Estate.",
                req.publicationConsent()
        );
    }

    private Appointment findByFeedbackToken(String token) {
        if (token == null || token.isBlank()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "MISSING_FEEDBACK_TOKEN", "A valid feedback link is required");
        }
        return appointmentRepository.findByFeedbackToken(token.trim())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "INVALID_FEEDBACK_LINK", "Feedback link is invalid or expired"));
    }
}
