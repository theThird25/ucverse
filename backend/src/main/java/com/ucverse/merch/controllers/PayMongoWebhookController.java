package com.ucverse.merch.controllers;

import com.ucverse.merch.service.PayMongoWebhook;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/payments/paymongo")
public class PayMongoWebhookController {
    private final PayMongoWebhook webhook;
    public PayMongoWebhookController(PayMongoWebhook webhook) { this.webhook = webhook; }

    @ResponseStatus(org.springframework.http.HttpStatus.NO_CONTENT)
    @PostMapping("/webhook")
    public void receive(@RequestHeader("Paymongo-Signature") String signature, @RequestBody byte[] body) {
        webhook.accept(signature, body);
    }
}
