package com.ucverse.merch.service;

import com.ucverse.merch.repository.HostedRepository;
import com.ucverse.merch.security.AuthPrincipal;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

@Service
public class HostedService {
    private final HostedRepository repository;
    private final PayMongoClient client;

    public HostedService(HostedRepository repository, PayMongoClient client) {
        this.repository = repository;
        this.client = client;
    }

    public record Result(String status, String checkoutUrl) {
        @Override public String toString() { return "Checkout status " + status; }
    }

    public Result process(AuthPrincipal user, String id, boolean create) {
        client.requireEnabled();
        if (user == null || user.admin() || !user.emailVerified() || !id.matches("[a-zA-Z0-9_-]{1,100}"))
            throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        return processOrder(user.uid(), id, create);
    }

    public Result adminCheck(AuthPrincipal user, String id) {
        if (user == null || !user.admin() || !id.matches("[a-zA-Z0-9_-]{1,100}"))
            throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        return processOrder(repository.owner(id), id, false);
    }

    public Result adminRecover(AuthPrincipal user, String id, String proposedSession) {
        if (user == null || !user.admin() || !id.matches("[a-zA-Z0-9_-]{1,100}"))
            throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        return recover(repository.owner(id), id, proposedSession);
    }

    Result recover(String uid, String id, String proposedSession) {
        client.requireEnabled();
        var attempt = repository.transact(id, uid, false, null, null);
        if ("PAID".equals(attempt.status())) return new Result("PAID", null);
        if (attempt.session() != null) {
            if (!attempt.session().equals(proposedSession)) throw new ResponseStatusException(HttpStatus.CONFLICT);
            return processOrder(uid, id, false);
        }
        if (!"VERIFYING".equals(attempt.status()) || attempt.token() == null)
            return new Result(attempt.status(), null);
        var evidence = client.recover(proposedSession, attempt.reference(), attempt.amount(), attempt.token());
        if (evidence.paidId() == null && !java.util.Set.of("PENDING", "DECLINED").contains(evidence.status()))
            return new Result("VERIFYING", null);
        return new Result(repository.transact(id, uid, false, attempt, evidence).status(), null);
    }

    Result processOrder(String uid, String id, boolean create) {
        client.requireEnabled();
        var attempt = repository.transact(id, uid, create, null, null);
        if (!"CREATING".equals(attempt.status()) && !"CHECKING".equals(attempt.status()))
            return new Result(attempt.status(), null);
        if (attempt.session() == null && (!create || !"CREATING".equals(attempt.status())))
            return new Result("VERIFYING", null);
        PayMongoClient.Session session;
        try {
            session = client.fetch(attempt.session(), attempt.reference(), attempt.amount(), attempt.token());
        } catch (HostedDiagnostics.Failure failure) {
            repository.recordFailure(id, attempt, failure);
            return new Result(attempt.session() == null ? failure.customerStatus() : "VERIFYING", null);
        } catch (ResponseStatusException unavailable) {
            return new Result("VERIFYING", null);
        }
        var result = repository.transact(id, uid, create, attempt, session);
        boolean open = create && java.util.Set.of("PENDING", "DECLINED").contains(result.status());
        if (open && session.url().isEmpty())
            return new Result("VERIFYING", null);
        return new Result(result.status(), open ? session.url() : null);
    }
}
