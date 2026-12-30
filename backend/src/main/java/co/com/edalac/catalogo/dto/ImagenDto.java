package co.com.edalac.catalogo.dto;

public record ImagenDto(
		Long id,
		String ruta,
		String textoAlt,
		Boolean esPrincipal,
		Integer orden,
		Boolean activo
) {
}
