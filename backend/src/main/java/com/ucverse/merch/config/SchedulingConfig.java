package com.ucverse.merch.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.scheduling.annotation.EnableScheduling;

@Configuration
// Catalog smoke checks must never start the Firestore expiration job.
@Profile("!catalog-smoke")
@EnableScheduling
public class SchedulingConfig {

}