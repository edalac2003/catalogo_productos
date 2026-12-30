package co.com.edalac.catalogo.controller;

import org.springframework.http.HttpHeaders;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import co.com.edalac.catalogo.dto.LoginRequest;
import co.com.edalac.catalogo.dto.LoginResponse;
import co.com.edalac.catalogo.dto.UsuarioSesion;
import co.com.edalac.catalogo.service.AuthService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api")
public class AuthController {

	private final AuthService authService;

	public AuthController(AuthService authService) {
		this.authService = authService;
	}

	@GetMapping("/health")
	public String health() {
		return "ok";
	}

	@PostMapping("/auth/login")
	public LoginResponse login(@Valid @RequestBody LoginRequest request) {
		return authService.login(request);
	}

	@PostMapping("/auth/logout")
	public void logout(@RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authorization) {
		String token = authorization != null && authorization.startsWith("Bearer ") ? authorization.substring(7) : null;
		authService.logout(token);
	}

	@GetMapping("/auth/me")
	public UsuarioSesion me(HttpServletRequest request) {
		return (UsuarioSesion) request.getAttribute("usuarioSesion");
	}
}
