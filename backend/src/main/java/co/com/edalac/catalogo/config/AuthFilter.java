package co.com.edalac.catalogo.config;

import java.io.IOException;

import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import co.com.edalac.catalogo.dto.UsuarioSesion;
import co.com.edalac.catalogo.service.AuthService;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Component
public class AuthFilter extends OncePerRequestFilter {

	public static final String USUARIO_ATTR = "usuarioSesion";

	private final AuthService authService;

	public AuthFilter(AuthService authService) {
		this.authService = authService;
	}

	@Override
	protected boolean shouldNotFilter(HttpServletRequest request) {
		String path = request.getRequestURI();
		return "OPTIONS".equalsIgnoreCase(request.getMethod())
				|| path.equals("/api/auth/login")
				|| path.equals("/api/health");
	}

	@Override
	protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
			throws ServletException, IOException {
		String header = request.getHeader(HttpHeaders.AUTHORIZATION);
		String token = header != null && header.startsWith("Bearer ") ? header.substring(7) : null;
		UsuarioSesion usuario = authService.sesion(token).orElse(null);
		if (usuario == null) {
			response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
			response.setContentType(MediaType.APPLICATION_JSON_VALUE);
			response.getWriter().write("{\"mensaje\":\"Sesión no válida. Inicia sesión nuevamente.\"}");
			return;
		}
		request.setAttribute(USUARIO_ATTR, usuario);
		filterChain.doFilter(request, response);
	}
}
