
package com.ucverse.merch.dto;

import com.google.cloud.firestore.DocumentSnapshot;

public record CategoryResponse(

        String id,
        String name,
        String description,
        boolean isActive

) {

    public static CategoryResponse from(
            DocumentSnapshot document
    ) {

        return new CategoryResponse(
                document.getId(),
                document.getString("name"),
                document.getString("description"),
                Boolean.TRUE.equals(
                        document.getBoolean("isActive")
                )
        );
    }
}
