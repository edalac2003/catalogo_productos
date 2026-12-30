package co.com.edalac.catalogo.dto;

public record CategoriaDto(
		Long id,
		String nombre,
		String descripcion,
		Integer orden,
		Boolean activo
) {
}
