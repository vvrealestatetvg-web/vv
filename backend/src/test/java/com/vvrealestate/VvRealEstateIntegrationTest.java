package com.vvrealestate;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.vvrealestate.util.TimeZoneConstants;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.*;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class VvRealEstateIntegrationTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;

    private LocalDate nextWeekday(int plusDays) {
        LocalDate d = LocalDate.now(TimeZoneConstants.IST).plusDays(plusDays);
        while (d.getDayOfWeek() == DayOfWeek.SUNDAY) {
            d = d.plusDays(1);
        }
        return d;
    }

    @Test
    void fullConsultationLifecycleAndSecurityWorkflow() throws Exception {
        // 1. Public business info returns confirmed data
        mockMvc.perform(get("/api/public/business-info"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.businessName").value("V.V Real Estate"))
                .andExpect(jsonPath("$.founderName").value("R. Krishnamoorthy"))
                .andExpect(jsonPath("$.establishedYear").value("2011"));

        // 2. Unauthorized admin endpoint is rejected
        mockMvc.perform(get("/api/admin/dashboard"))
                .andExpect(status().isUnauthorized());

        // 3. Submit enquiry + appointment
        LocalDate slotDate = nextWeekday(2);
        LocalDateTime slotTime = slotDate.atTime(10, 0);
        String slotIso = slotTime.format(DateTimeFormatter.ISO_LOCAL_DATE_TIME);

        String enquiryPayload = """
            {
              "enquiryType": "CONSULTATION",
              "transactionType": "BUY",
              "propertyType": "PLOT_LAND",
              "propertySubtype": "Residential Plot",
              "preferredLandArea": "1200",
              "landAreaUnit": "sq.ft",
              "budgetPreference": "₹10–20 lakhs",
              "locationIds": [1, 4],
              "fullName": "Arun Kumar",
              "mobileNumber": "+91 9876543210",
              "currentArea": "Thiruvalangadu",
              "preferredLanguage": "en",
              "consentGiven": true,
              "consultationType": "IN_PERSON",
              "appointmentStartTime": "%s"
            }
            """.formatted(slotIso);

        MvcResult createRes = mockMvc.perform(post("/api/public/enquiries")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(enquiryPayload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.enquiryReferenceId").exists())
                .andExpect(jsonPath("$.appointmentReferenceId").exists())
                .andExpect(jsonPath("$.managementToken").exists())
                .andExpect(jsonPath("$.status").value("PENDING"))
                .andReturn();

        JsonNode createdJson = objectMapper.readTree(createRes.getResponse().getContentAsString());
        String managementToken = createdJson.get("managementToken").asText();
        String appointmentRef = createdJson.get("appointmentReferenceId").asText();

        // 4. Duplicate slot booking must fail with 409 CONFLICT
        String duplicatePayload = """
            {
              "enquiryType": "CONSULTATION",
              "transactionType": "BUY",
              "propertyType": "HOME",
              "propertySubtype": "2 BHK",
              "budgetPreference": "₹30–50 lakhs",
              "locationIds": [1],
              "fullName": "Priya Devi",
              "mobileNumber": "9876501234",
              "currentArea": "Thiruvallur",
              "preferredLanguage": "ta",
              "consentGiven": true,
              "consultationType": "PHONE",
              "appointmentStartTime": "%s"
            }
            """.formatted(slotIso);

        mockMvc.perform(post("/api/public/enquiries")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(duplicatePayload))
                .andExpect(status().isConflict());

        // 5. Customer fetches own appointment via unguessable token
        mockMvc.perform(get("/api/public/appointment-management").param("token", managementToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.appointmentReferenceId").value(appointmentRef))
                .andExpect(jsonPath("$.status").value("PENDING"));

        // 6. Customer reschedules to 11:00 AM same day
        String newSlotIso = slotDate.atTime(11, 0).format(DateTimeFormatter.ISO_LOCAL_DATE_TIME);
        mockMvc.perform(post("/api/public/appointment-reschedule")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                            {"token":"%s","newStartTime":"%s","consultationType":"PHONE"}
                            """.formatted(managementToken, newSlotIso)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("RESCHEDULED"))
                .andExpect(jsonPath("$.consultationType").value("PHONE"));

        // 7. Admin login sets HttpOnly cookie
        MvcResult loginRes = mockMvc.perform(post("/api/admin/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                            {"username":"testadmin","password":"TestAdminPassword!2026"}
                            """))
                .andExpect(status().isOk())
                .andExpect(cookie().exists("VV_ADMIN_TOKEN"))
                .andReturn();

        Cookie adminCookie = loginRes.getResponse().getCookie("VV_ADMIN_TOKEN");
        assertThat(adminCookie).isNotNull();

        // 8. Admin lists appointments & marks our appointment COMPLETED -> generates feedback link
        MvcResult aptListRes = mockMvc.perform(get("/api/admin/appointments").cookie(adminCookie))
                .andExpect(status().isOk())
                .andReturn();
        JsonNode aptPage = objectMapper.readTree(aptListRes.getResponse().getContentAsString());
        long aptId = -1;
        for (JsonNode node : aptPage.get("content")) {
            if (appointmentRef.equals(node.get("referenceId").asText())) {
                aptId = node.get("id").asLong();
                break;
            }
        }
        assertThat(aptId).isPositive();

        MvcResult completedRes = mockMvc.perform(patch("/api/admin/appointments/" + aptId)
                        .cookie(adminCookie)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                            {"status":"COMPLETED","internalNotes":"Discussed requirements"}
                            """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("COMPLETED"))
                .andExpect(jsonPath("$.feedbackLink").exists())
                .andReturn();

        String feedbackLink = objectMapper.readTree(completedRes.getResponse().getContentAsString()).get("feedbackLink").asText();
        String feedbackToken = feedbackLink.substring(feedbackLink.indexOf("token=") + 6);

        // 9. Submit feedback once (succeeds), second attempt fails (409)
        String feedbackBody = """
            {
              "token": "%s",
              "rating": 5,
              "consultationExperience": "Very helpful and transparent guidance",
              "comments": "Explained local options and documentation clearly.",
              "recommendation": "YES",
              "publicationConsent": true
            }
            """.formatted(feedbackToken);

        mockMvc.perform(post("/api/public/feedback")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(feedbackBody))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true));

        mockMvc.perform(post("/api/public/feedback")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(feedbackBody))
                .andExpect(status().isConflict());

        // 10. Public testimonials stay empty until admin approves
        mockMvc.perform(get("/api/public/testimonials"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));

        MvcResult fbListRes = mockMvc.perform(get("/api/admin/feedback").cookie(adminCookie))
                .andExpect(status().isOk())
                .andReturn();
        long feedbackId = objectMapper.readTree(fbListRes.getResponse().getContentAsString()).get(0).get("id").asLong();

        mockMvc.perform(patch("/api/admin/feedback/" + feedbackId)
                        .cookie(adminCookie)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                            {"publicationStatus":"APPROVED"}
                            """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.publicationStatus").value("APPROVED"));

        mockMvc.perform(get("/api/public/testimonials"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].customerName").value("Arun Kumar"));
    }

    @Test
    void simultaneousBookingsPreventDuplicateSlot() throws Exception {
        LocalDate slotDate = nextWeekday(5);
        String slotIso = slotDate.atTime(12, 0).format(DateTimeFormatter.ISO_LOCAL_DATE_TIME);

        Callable<Integer> taskA = () -> submitQuickSlotBooking("Suresh R", "9840011223", slotIso);
        Callable<Integer> taskB = () -> submitQuickSlotBooking("Karthik V", "9840044556", slotIso);

        ExecutorService pool = Executors.newFixedThreadPool(2);
        try {
            List<Future<Integer>> futures = pool.invokeAll(List.of(taskA, taskB));
            List<Integer> statuses = new ArrayList<>();
            for (Future<Integer> f : futures) {
                statuses.add(f.get());
            }
            assertThat(statuses).containsExactlyInAnyOrder(201, 409);
        } finally {
            pool.shutdown();
        }
    }

    private int submitQuickSlotBooking(String name, String mobile, String slotIso) throws Exception {
        String payload = """
            {
              "enquiryType": "CONSULTATION",
              "transactionType": "BUY",
              "propertyType": "PLOT_LAND",
              "budgetPreference": "₹20–30 lakhs",
              "locationIds": [4],
              "fullName": "%s",
              "mobileNumber": "%s",
              "currentArea": "Arakkonam",
              "preferredLanguage": "en",
              "consentGiven": true,
              "consultationType": "IN_PERSON",
              "appointmentStartTime": "%s"
            }
            """.formatted(name, mobile, slotIso);

        return mockMvc.perform(post("/api/public/enquiries")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andReturn()
                .getResponse()
                .getStatus();
    }
}
