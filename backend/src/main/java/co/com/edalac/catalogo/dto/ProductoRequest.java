package co.com.edalac.catalogo.dto;

import java.math.BigDecimal;
import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

public record ProductoRequest(
		@NotNull Long categoriaId,
		@NotBlank String codigo,
		@NotBlank String nombre,
		String descripcion,
		@NotNull BigDecimal precio,
		String presentacion,
		Integer volumenMl,
		String ingredientes,
		String alergenos,
		Boolean contieneAlcohol,
		String graduacionAlcoholica,
		String temperaturaServicio,
		Integer tiempoPreparacionMin,
		Integer porciones,
		String notasPreparacion,
		String observaciones,
		Boolean activo,
		@NotEmpty @Valid List<ImagenRequest> imagenes
) {
}
