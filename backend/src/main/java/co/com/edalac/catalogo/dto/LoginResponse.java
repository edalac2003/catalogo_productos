package co.com.edalac.catalogo.dto;

public record LoginResponse(
		String token,
		UsuarioSesion usuario
) {
}
