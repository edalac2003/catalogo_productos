package co.com.edalac.catalogo.dto;

import jakarta.validation.constraints.NotBlank;

public record ImagenRequest(
		@NotBlank String ruta,
		String textoAlt,
		Boolean esPrincipal,
		Integer orden
) {
}
