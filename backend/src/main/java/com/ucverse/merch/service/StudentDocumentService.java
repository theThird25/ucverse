
package com.ucverse.merch.service;

import java.io.ByteArrayInputStream;
import java.io.IOException;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;

import java.util.Locale;
import java.util.UUID;

import javax.imageio.ImageIO;
import javax.imageio.ImageReader;
import javax.imageio.stream.ImageInputStream;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

@Service
public class StudentDocumentService {

    private static final long MAX_FILE_SIZE =
            5 * 1024 * 1024;

    private static final long MAX_IMAGE_PIXELS =
            20_000_000L;

    private final Path uploadRoot;

    public StudentDocumentService(

            @Value("${app.storage.upload-dir:../uploads}")
            String uploadDirectory

    ) {

        this.uploadRoot = Path.of(uploadDirectory)
                .toAbsolutePath()
                .normalize();

        try {

            Files.createDirectories(
                    uploadRoot.resolve(
                        "student-verifications"
                    )
            );

        } catch (IOException exception) {

            throw new IllegalStateException(
                    "Unable to initialise local storage.",
                    exception
            );
        }
    }

    public record StoredDocument(
            byte[] content,
            String contentType
    ) {}

    public String upload(

            String customerId,

            MultipartFile file

    ) {

        if (customerId == null ||
                !customerId.matches(
                    "^[a-zA-Z0-9_-]{1,128}$"
                )) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid customer ID."
            );
        }

        if (file == null || file.isEmpty()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Student ID image is required."
            );
        }

        if (file.getSize() > MAX_FILE_SIZE) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Maximum file size is 5 MB."
            );
        }

        byte[] bytes;

        String format;

        try {

            bytes = file.getBytes();

            if (bytes.length > MAX_FILE_SIZE) {

                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Maximum file size is 5 MB."
                );
            }

            format = validateImage(bytes);

        } catch (IOException exception) {

            throw invalidImage();
        }

        String extension =
                format.equals("png")
                        ? ".png"
                        : ".jpg";

        String filename =
                UUID.randomUUID() + extension;

        String relativePath =
                "student-verifications/"
                + customerId
                + "/"
                + filename;

        Path target = resolvePath(relativePath);

        try {

            Files.createDirectories(
                    target.getParent()
            );

            Files.write(
                    target,
                    bytes,
                    StandardOpenOption.CREATE_NEW,
                    StandardOpenOption.WRITE
            );

            return relativePath;

        } catch (IOException exception) {

            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Unable to save student ID.",
                    exception
            );
        }
    }

    public StoredDocument getDocument(
            String relativePath
    ) {

        Path target = resolvePath(relativePath);

        if (!Files.isRegularFile(target)) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Student ID document not found."
            );
        }

        try {

            if (Files.size(target) > MAX_FILE_SIZE) {

                throw new ResponseStatusException(
                        HttpStatus.INTERNAL_SERVER_ERROR,
                        "Invalid stored document size."
                );
            }

            byte[] content =
                    Files.readAllBytes(target);

            String contentType =
                    relativePath.endsWith(".png")
                            ? "image/png"
                            : "image/jpeg";

            return new StoredDocument(
                    content,
                    contentType
            );

        } catch (IOException exception) {

            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Unable to read student document.",
                    exception
            );
        }
    }

    public void deleteDocument(
            String relativePath
    ) {

        if (relativePath == null ||
                relativePath.isBlank()) {

            return;
        }

        Path target = resolvePath(relativePath);

        try {

            Files.deleteIfExists(target);

        } catch (IOException exception) {

            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Unable to delete student document.",
                    exception
            );
        }
    }

    private Path resolvePath(
            String relativePath
    ) {

        if (relativePath == null ||
                !relativePath.matches(
                    "^student-verifications/"
                    + "[a-zA-Z0-9_-]{1,128}/"
                    + "[a-f0-9-]{36}\\.(jpg|png)$"
                )) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Invalid student document reference."
            );
        }

        Path target = uploadRoot
                .resolve(relativePath)
                .normalize();

        Path allowedDirectory =
                uploadRoot.resolve(
                    "student-verifications"
                ).normalize();

        if (!target.startsWith(allowedDirectory)) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Invalid document path."
            );
        }

        return target;
    }

    private String validateImage(
            byte[] bytes
    ) throws IOException {

        try (

            ImageInputStream stream =
                    ImageIO.createImageInputStream(
                        new ByteArrayInputStream(bytes)
                    )

        ) {

            if (stream == null) {

                throw invalidImage();
            }

            var readers =
                    ImageIO.getImageReaders(stream);

            if (!readers.hasNext()) {

                throw invalidImage();
            }

            ImageReader reader = readers.next();

            try {

                reader.setInput(stream);

                String format =
                        reader.getFormatName()
                                .toLowerCase(
                                    Locale.ROOT
                                );

                if (!format.equals("jpeg") &&
                        !format.equals("png")) {

                    throw invalidImage();
                }

                long pixels =
                        (long) reader.getWidth(0)
                        * reader.getHeight(0);

                if (pixels <= 0 ||
                        pixels > MAX_IMAGE_PIXELS) {

                    throw invalidImage();
                }

                if (reader.read(0) == null) {

                    throw invalidImage();
                }

                return format;

            } finally {

                reader.dispose();
            }
        }
    }

    private ResponseStatusException invalidImage() {

        return new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Upload a valid JPEG or PNG image."
        );
    }
}
