package co.com.edalac.catalogo.dto;

public record UsuarioSesion(
		Long id,
		String usuario,
		String nombreCompleto,
		String rol
) {
	public boolean esAdministrador() {
		return "ADMINISTRADOR".equals(rol);
	}
}
