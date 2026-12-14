package com.ucverse.merch;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication(exclude = org.springframework.boot.security.autoconfigure.UserDetailsServiceAutoConfiguration.class)
public class MerchApplication {

	public static void main(String[] args) {
		SpringApplication.run(MerchApplication.class, args);
	}

}
