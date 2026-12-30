package co.com.edalac.catalogo.service;

import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import co.com.edalac.catalogo.dto.LoginRequest;
import co.com.edalac.catalogo.dto.LoginResponse;
import co.com.edalac.catalogo.dto.UsuarioSesion;

@Service
public class AuthService {

	private final JdbcTemplate jdbc;
	private final HashService hashService;
	private final Map<String, UsuarioSesion> sesiones = new ConcurrentHashMap<>();

	public AuthService(JdbcTemplate jdbc, HashService hashService) {
		this.jdbc = jdbc;
		this.hashService = hashService;
	}

	public LoginResponse login(LoginRequest request) {
		String hash = hashService.sha256(request.clave());
		UsuarioSesion usuario = jdbc.query("""
				SELECT u.id, u.usuario, u.nombre_completo, r.codigo AS rol
				FROM usuario u
				INNER JOIN rol r ON r.id = u.rol_id
				WHERE u.usuario = ? AND u.clave_hash = ? AND u.activo = 1
				""", rs -> rs.next()
				? new UsuarioSesion(
						rs.getLong("id"),
						rs.getString("usuario"),
						rs.getString("nombre_completo"),
						rs.getString("rol"))
				: null, request.usuario(), hash);

		if (usuario == null) {
			throw new IllegalArgumentException("Usuario o contraseña incorrectos.");
		}

		String token = UUID.randomUUID().toString();
		sesiones.put(token, usuario);
		return new LoginResponse(token, usuario);
	}

	public Optional<UsuarioSesion> sesion(String token) {
		if (token == null || token.isBlank()) {
			return Optional.empty();
		}
		return Optional.ofNullable(sesiones.get(token));
	}

	public void logout(String token) {
		if (token != null) {
			sesiones.remove(token);
		}
	}
}
