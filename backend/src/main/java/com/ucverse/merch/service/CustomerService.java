
package com.ucverse.merch.service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import com.google.cloud.firestore.DocumentSnapshot;
import com.google.cloud.firestore.FieldValue;

import com.ucverse.merch.dto.*;
import com.ucverse.merch.error.ApiException;
import com.ucverse.merch.repository.CustomerRepository;
import com.ucverse.merch.security.AuthPrincipal;

@Service
public class CustomerService {

    private final CustomerRepository repository;
    private final PsgcService psgc;

    private final String studentIdPattern;

    public CustomerService(
            CustomerRepository repository,
            PsgcService psgc,
            @org.springframework.beans.factory.annotation.Value("${app.student-id-pattern:^[0-9]+(-[0-9]+)*$}") String studentIdPattern
    ) {
        this.repository = repository;
        this.psgc = psgc;
        this.studentIdPattern = studentIdPattern;
    }

    public CustomerProfileResponse createProfile(
            AuthPrincipal principal,
            CreateProfileRequest request
    ) {

        requireCustomer(principal);

        Map<String, Object> data = personalData(
                request.firstName(),
                request.middleName(),
                request.lastName(),
                request.contactNumber(),
                request.dateOfBirth(),
                request.gender(),
                request.genderDescription(),
                request.location()
        );

        data.put("email", principal.email());
        data.put("username", request.username().trim());

        data.put("customerType", "NON_UC");
        data.put("verificationStatus", "NOT_REQUESTED");

        data.put("orderCount", 0L);
        data.put("completedTotalCentavos", 0L);

        data.put(
                "privacyConsentAt",
                FieldValue.serverTimestamp()
        );

        data.put(
                "createdAt",
                FieldValue.serverTimestamp()
        );

        data.put(
                "updatedAt",
                FieldValue.serverTimestamp()
        );

        String studentNumber = request.studentNumber() == null ? null : request.studentNumber().trim();
        if (studentNumber != null && (studentNumber.isBlank() || !studentNumber.matches(studentIdPattern))) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "INVALID_STUDENT_ID", "Invalid student number format.");
        }
        repository.createIfAbsent(principal.uid(), data, studentNumber);

        return getProfile(principal);
    }

    public CustomerProfileResponse getProfile(
            AuthPrincipal principal
    ) {

        requireCustomer(principal);

        DocumentSnapshot document =
                requireProfile(principal.uid());

        return CustomerProfileResponse.from(
                document,
                principal.emailVerified()
        );
    }

    public CustomerProfileResponse updateProfile(
            AuthPrincipal principal,
            UpdateProfileRequest request
    ) {

        requireCustomer(principal);

        requireProfile(principal.uid());

        Map<String, Object> data = personalData(
                request.firstName(),
                request.middleName(),
                request.lastName(),
                request.contactNumber(),
                request.dateOfBirth(),
                request.gender(),
                request.genderDescription(),
                request.location()
        );

        data.put(
                "updatedAt",
                FieldValue.serverTimestamp()
        );

        repository.update(principal.uid(), data);

        return getProfile(principal);
    }

    public List<CustomerProfileResponse> getCustomers(
            AuthPrincipal principal,
            int limit
    ) {

        requireAdmin(principal);

        int safeLimit = Math.max(
                1,
                Math.min(limit, 100)
        );

        return repository.findAll(safeLimit)
                .stream()
                .map(document ->
                        CustomerProfileResponse.from(
                                document,
                                null
                        )
                )
                .toList();
    }

    public CustomerProfileResponse getCustomer(
            AuthPrincipal principal,
            String uid
    ) {

        requireAdmin(principal);

        return CustomerProfileResponse.from(
                requireProfile(uid),
                null
        );
    }

    private DocumentSnapshot requireProfile(String uid) {

        DocumentSnapshot document =
                repository.findById(uid);

        if (!document.exists()) {
            throw ApiException.profileNotFound();
        }

        return document;
    }

    private void requireCustomer(AuthPrincipal principal) {

        if (principal == null || principal.admin()) {

            throw new ApiException(
                    HttpStatus.FORBIDDEN,
                    "ACCESS_DENIED",
                    "Customer access is required."
            );
        }
    }

    private void requireAdmin(AuthPrincipal principal) {

        if (principal == null || !principal.admin()) {

            throw new ApiException(
                    HttpStatus.FORBIDDEN,
                    "ACCESS_DENIED",
                    "Administrator access is required."
            );
        }
    }

    private Map<String, Object> personalData(
            String firstName,
            String middleName,
            String lastName,
            String contactNumber,
            String dateOfBirth,
            String gender,
            String genderDescription,
            CreateProfileRequest.LocationRequest location
    ) {

        Map<String, Object> data = new HashMap<>();

        psgc.validateProfile(location);
        String first = firstName.trim();
        String middle = clean(middleName);
        String last = lastName.trim();

        String fullName = middle.isEmpty()
                ? first + " " + last
                : first + " " + middle + " " + last;

        data.put("firstName", first);
        data.put("middleName", middle);
        data.put("lastName", last);
        data.put("name", fullName);

        data.put("contactNumber", contactNumber.trim());
        data.put("dateOfBirth", clean(dateOfBirth));
        data.put("gender", clean(gender));
        data.put(
                "genderDescription",
                clean(genderDescription)
        );

        Map<String, Object> address = new HashMap<>();

        address.put("country", location.country());
        address.put("regionCode", location.regionCode());
        address.put("regionName", location.regionName());
        address.put(
                "provinceCode",
                clean(location.provinceCode())
        );
        address.put(
                "provinceName",
                clean(location.provinceName())
        );
        address.put("cityCode", location.cityCode());
        address.put("cityName", location.cityName());
        address.put("barangayCode", location.barangayCode());
        address.put("barangayName", location.barangayName());
        address.put("streetAddress", location.streetAddress());
        address.put("zipCode", location.zipCode());

        data.put("location", address);

        return data;
    }

    private String clean(String value) {
        return value == null ? "" : value.trim();
    }
}
