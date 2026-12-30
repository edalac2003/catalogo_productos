package co.com.edalac.catalogo.dto;

import jakarta.validation.constraints.NotBlank;

public record LoginRequest(
		@NotBlank String usuario,
		@NotBlank String clave
) {
}
