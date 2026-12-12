package com.ucverse.merch.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.google.cloud.firestore.DocumentSnapshot;
import com.ucverse.merch.dto.VerificationRequest;
import com.ucverse.merch.dto.VerificationResponse;
import com.ucverse.merch.dto.VerificationReviewRequest;
import com.ucverse.merch.repository.VerificationRepository;
import com.ucverse.merch.security.AuthPrincipal;

@Service
public class VerificationService {

        private final VerificationRepository repository;
        private final String studentIdPattern;

        public VerificationService(
                        VerificationRepository repository,
                        @Value("${app.student-id-pattern:^[0-9-]+$}") String studentIdPattern) {
                this.repository = repository;
                this.studentIdPattern = studentIdPattern;
        }

        public VerificationResponse submit(
                        AuthPrincipal principal,
                        VerificationRequest request) {
                requireCustomer(principal);

                if (!principal.emailVerified()) {
                        throw new ResponseStatusException(
                                        HttpStatus.FORBIDDEN,
                                        "Verify your email before submitting.");
                }

                if (!request.studentNumber().trim()
                                .matches(studentIdPattern)) {
                        throw new ResponseStatusException(
                                        HttpStatus.BAD_REQUEST,
                                        "Invalid student number format.");
                }

                DocumentSnapshot customer = repository.findCustomer(principal.uid());

                if (!customer.exists()) {
                        throw new ResponseStatusException(
                                        HttpStatus.NOT_FOUND,
                                        "Customer profile not found.");
                }

                String status = customer.getString("verificationStatus");

                if ("PENDING".equals(status)
                                || "VERIFIED".equals(status)) {
                        throw new ResponseStatusException(
                                        HttpStatus.CONFLICT,
                                        "An active verification already exists.");
                }

                String requestId = repository.submit(
                                principal,
                                request,
                                "");

                return VerificationResponse.from(
                                repository.findById(requestId));
        }

        public VerificationResponse getMyVerification(
                        AuthPrincipal principal) {
                requireCustomer(principal);

                DocumentSnapshot customer = repository.findCustomer(principal.uid());

                if (!customer.exists()) {
                        throw new ResponseStatusException(
                                        HttpStatus.NOT_FOUND,
                                        "Customer profile not found.");
                }

                String requestId = customer.getString("verificationRequestId");

                if (requestId == null || requestId.isBlank()) {
                        return null;
                }

                DocumentSnapshot request = repository.findById(requestId);

                if (!request.exists()
                                || !principal.uid().equals(
                                                request.getString("customerId"))) {
                        throw new ResponseStatusException(
                                        HttpStatus.CONFLICT,
                                        "Invalid verification reference.");
                }

                return VerificationResponse.from(request);
        }

        public List<VerificationResponse> getRequests(
                        AuthPrincipal principal) {
                requireAdmin(principal);

                return repository.findAll()
                                .stream()
                                .map(VerificationResponse::from)
                                .toList();
        }

        public VerificationResponse review(
                        AuthPrincipal principal,
                        String requestId,
                        VerificationReviewRequest request) {
                requireAdmin(principal);

                if (requestId == null
                                || !requestId.matches(
                                                "^[a-zA-Z0-9_-]{1,100}$")) {
                        throw new ResponseStatusException(
                                        HttpStatus.BAD_REQUEST,
                                        "Invalid verification ID.");
                }

                return repository.review(
                                requestId,
                                request,
                                principal.uid());
        }

        public boolean canDeliver(
                        AuthPrincipal principal) {
                requireCustomer(principal);

                if (!principal.emailVerified()) {
                        return false;
                }

                DocumentSnapshot customer = repository.findCustomer(principal.uid());

                return customer.exists()
                                && "UC_STUDENT".equals(
                                                customer.getString("customerType"))
                                && "VERIFIED".equals(
                                                customer.getString("verificationStatus"));
        }

        private void requireCustomer(AuthPrincipal principal) {
                if (principal == null || principal.admin()) {
                        throw new ResponseStatusException(
                                        HttpStatus.FORBIDDEN,
                                        "Customer access required.");
                }
        }

        private void requireAdmin(AuthPrincipal principal) {
                if (principal == null || !principal.admin()) {
                        throw new ResponseStatusException(
                                        HttpStatus.FORBIDDEN,
                                        "Administrator access required.");
                }
        }
}