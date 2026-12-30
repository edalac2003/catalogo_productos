package co.com.edalac.catalogo.dto;

import java.math.BigDecimal;
import java.util.List;

public record ProductoDto(
		Long id,
		Long categoriaId,
		String categoriaNombre,
		String codigo,
		String nombre,
		String descripcion,
		BigDecimal precio,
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
		List<ImagenDto> imagenes
) {
}
