package com.ucverse.merch.config;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import com.google.auth.oauth2.GoogleCredentials;
import com.google.cloud.firestore.Firestore;
import com.google.firebase.FirebaseApp;
import com.google.firebase.FirebaseOptions;
import com.google.firebase.auth.FirebaseAuth;
import com.google.firebase.cloud.FirestoreClient;

@Configuration
public class FirebaseConfig {

    @Bean(destroyMethod = "delete")
    public FirebaseApp firebaseApp(
            @Value("${app.firebase.project-id}") String projectId,
            @Value("${app.firebase.credentials-path}") String credentialsPath,
            org.springframework.core.env.Environment environment)
            throws IOException {

        String auth = System.getenv("FIREBASE_AUTH_EMULATOR_HOST");
        String store = System.getenv("FIRESTORE_EMULATOR_HOST");
        if (environment.matchesProfiles("emulator")) {
            if (!projectId.matches("demo-[a-z0-9-]{1,25}") || !projectId.equals(System.getenv("FIREBASE_PROJECT_ID"))
                    || !"127.0.0.1:9099".equals(auth) || !"127.0.0.1:8085".equals(store)) {
                throw new IllegalStateException("Use the isolated local test environment");
            }
            for (int port : new int[]{9099, 8085}) {
                try (var socket = new java.net.Socket()) {
                    socket.connect(new java.net.InetSocketAddress("127.0.0.1", port), 1500);
                }
            }
            // An inert local credential prevents application-default credential discovery.
            var local = GoogleCredentials.create(new com.google.auth.oauth2.AccessToken(
                    java.util.UUID.randomUUID().toString(), new java.util.Date(Long.MAX_VALUE)));
            return FirebaseApp.initializeApp(FirebaseOptions.builder().setProjectId(projectId)
                    .setCredentials(local).setFirestoreOptions(com.google.cloud.firestore.FirestoreOptions
                            .newBuilder().setProjectId(projectId).setEmulatorHost(store).build())
                    .build(), "emulator");
        }
        if (auth != null || store != null || projectId.startsWith("demo-"))
            throw new IllegalStateException("Emulator settings require the emulator profile");

        Path path = Path.of(credentialsPath);

        if (!Files.isReadable(path)) {
            throw new IllegalStateException(
                    "Firebase service account file not found at "
                            + path.toAbsolutePath());
        }

        try (InputStream in = Files.newInputStream(path)) {

            FirebaseOptions options = FirebaseOptions.builder()
                    .setCredentials(GoogleCredentials.fromStream(in))
                    .setProjectId(projectId)
                    .build();

            return FirebaseApp.getApps().isEmpty()
                    ? FirebaseApp.initializeApp(options)
                    : FirebaseApp.getInstance();
        }
    }

    @Bean
    public FirebaseAuth firebaseAuth(FirebaseApp app) {
        return FirebaseAuth.getInstance(app);
    }

    @Bean(destroyMethod = "")
    public Firestore firestore(FirebaseApp app) {
        return FirestoreClient.getFirestore(app);
    }
}