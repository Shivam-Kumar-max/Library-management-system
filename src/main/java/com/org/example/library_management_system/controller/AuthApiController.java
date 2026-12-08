package com.org.example.library_management_system.controller;

import com.org.example.library_management_system.entity.AppUser;
import com.org.example.library_management_system.repository.AppUserRepository;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/auth")
public class AuthApiController {
    private final AppUserRepository users;
    private final PasswordEncoder passwords;
    private final AuthenticationManager authenticationManager;
    private final SecurityContextRepository contexts = new HttpSessionSecurityContextRepository();

    public AuthApiController(AppUserRepository users, PasswordEncoder passwords, AuthenticationManager authenticationManager) {
        this.users = users;
        this.passwords = passwords;
        this.authenticationManager = authenticationManager;
    }

    @GetMapping("/csrf")
    public CsrfToken csrf(CsrfToken token) { return token; }

    @GetMapping("/setup")
    public SetupView setup() { return new SetupView(users.count() == 0); }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public synchronized UserView register(@Valid @RequestBody RegisterRequest body, HttpServletRequest request, HttpServletResponse response) {
        if (users.count() > 0) throw new ResponseStatusException(HttpStatus.CONFLICT, "Account setup is already complete");
        String email = body.email().trim().toLowerCase();
        if (users.existsByEmail(email)) throw new ResponseStatusException(HttpStatus.CONFLICT, "An account with this email already exists");
        AppUser user = new AppUser();
        user.setName(body.name().trim());
        user.setEmail(email);
        user.setPassword(passwords.encode(body.password()));
        users.save(user);
        return authenticate(email, body.password(), request, response);
    }

    @PostMapping("/login")
    public UserView login(@Valid @RequestBody LoginRequest body, HttpServletRequest request, HttpServletResponse response) {
        return authenticate(body.email().trim().toLowerCase(), body.password(), request, response);
    }

    @GetMapping("/me")
    public UserView me(Authentication authentication) {
        var user = users.findByEmail(authentication.getName()).orElseThrow();
        return new UserView(user.getName(), user.getEmail());
    }

    @PostMapping("/logout")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void logout(HttpServletRequest request, HttpServletResponse response) {
        contexts.saveContext(SecurityContextHolder.createEmptyContext(), request, response);
        if (request.getSession(false) != null) request.getSession(false).invalidate();
        SecurityContextHolder.clearContext();
    }

    private UserView authenticate(String email, String password, HttpServletRequest request, HttpServletResponse response) {
        Authentication auth = authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(email, password));
        if (request.getSession(false) != null) request.changeSessionId();
        SecurityContext context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(auth);
        SecurityContextHolder.setContext(context);
        contexts.saveContext(context, request, response);
        var user = users.findByEmail(email).orElseThrow();
        return new UserView(user.getName(), user.getEmail());
    }

    public record RegisterRequest(@NotBlank @Size(max = 100) String name, @Email @NotBlank @Size(max = 190) String email, @NotBlank @Size(min = 10, max = 72) String password) { }
    public record LoginRequest(@Email @NotBlank String email, @NotBlank String password) { }
    public record UserView(String name, String email) { }
    public record SetupView(boolean registrationAvailable) { }
}
