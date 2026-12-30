package co.com.edalac.catalogo.repository;

import java.sql.PreparedStatement;
import java.sql.Statement;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import co.com.edalac.catalogo.dto.CategoriaDto;
import co.com.edalac.catalogo.dto.ImagenDto;
import co.com.edalac.catalogo.dto.ImagenRequest;
import co.com.edalac.catalogo.dto.ProductoDto;
import co.com.edalac.catalogo.dto.ProductoRequest;

@Repository
public class CatalogoRepository {

	private final JdbcTemplate jdbc;

	public CatalogoRepository(JdbcTemplate jdbc) {
		this.jdbc = jdbc;
	}

	public List<CategoriaDto> categoriasActivas() {
		return jdbc.query("""
				SELECT id, nombre, descripcion, orden, activo
				FROM categoria
				WHERE activo = 1
				ORDER BY orden, nombre
				""", (rs, rowNum) -> new CategoriaDto(
				rs.getLong("id"),
				rs.getString("nombre"),
				rs.getString("descripcion"),
				rs.getInt("orden"),
				rs.getBoolean("activo")));
	}

	public List<ProductoDto> productos(boolean incluirInactivos) {
		String sql = """
				SELECT p.*, c.nombre AS categoria_nombre
				FROM producto p
				INNER JOIN categoria c ON c.id = p.categoria_id
				WHERE c.activo = 1
				""" + (incluirInactivos ? "" : " AND p.activo = 1 ") + """
				ORDER BY c.orden, p.nombre
				""";
		List<ProductoDto> productos = jdbc.query(sql, (rs, rowNum) -> mapProducto(rs, List.of()));
		return attachImagenes(productos);
	}

	public Optional<ProductoDto> productoPorId(Long id) {
		List<ProductoDto> productos = jdbc.query("""
				SELECT p.*, c.nombre AS categoria_nombre
				FROM producto p
				INNER JOIN categoria c ON c.id = p.categoria_id
				WHERE p.id = ?
				""", (rs, rowNum) -> mapProducto(rs, List.of()), id);
		if (productos.isEmpty()) {
			return Optional.empty();
		}
		return Optional.of(attachImagenes(productos).get(0));
	}

	@Transactional
	public ProductoDto crear(ProductoRequest request) {
		KeyHolder keyHolder = new GeneratedKeyHolder();
		jdbc.update(connection -> {
			PreparedStatement ps = connection.prepareStatement("""
					INSERT INTO producto (
					  categoria_id, codigo, nombre, descripcion, precio, presentacion, volumen_ml,
					  ingredientes, alergenos, contiene_alcohol, graduacion_alcoholica, temperatura_servicio,
					  tiempo_preparacion_min, porciones, notas_preparacion, observaciones, activo
					) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
					""", Statement.RETURN_GENERATED_KEYS);
			bindProducto(ps, request);
			return ps;
		}, keyHolder);
		Long id = keyHolder.getKey().longValue();
		reemplazarImagenes(id, request.imagenes());
		return productoPorId(id).orElseThrow();
	}

	@Transactional
	public ProductoDto actualizar(Long id, ProductoRequest request) {
		int updated = jdbc.update("""
				UPDATE producto SET
				  categoria_id = ?, codigo = ?, nombre = ?, descripcion = ?, precio = ?, presentacion = ?,
				  volumen_ml = ?, ingredientes = ?, alergenos = ?, contiene_alcohol = ?, graduacion_alcoholica = ?,
				  temperatura_servicio = ?, tiempo_preparacion_min = ?, porciones = ?, notas_preparacion = ?,
				  observaciones = ?, activo = ?
				WHERE id = ?
				""",
				request.categoriaId(),
				request.codigo(),
				request.nombre(),
				request.descripcion(),
				request.precio(),
				request.presentacion(),
				request.volumenMl(),
				request.ingredientes(),
				request.alergenos(),
				Boolean.TRUE.equals(request.contieneAlcohol()),
				request.graduacionAlcoholica(),
				request.temperaturaServicio(),
				request.tiempoPreparacionMin(),
				request.porciones() == null ? 1 : request.porciones(),
				request.notasPreparacion(),
				request.observaciones(),
				request.activo() == null || request.activo(),
				id);
		if (updated == 0) {
			throw new IllegalArgumentException("El producto no existe.");
		}
		reemplazarImagenes(id, request.imagenes());
		return productoPorId(id).orElseThrow();
	}

	public ProductoDto cambiarEstado(Long id, boolean activo) {
		int updated = jdbc.update("UPDATE producto SET activo = ? WHERE id = ?", activo, id);
		if (updated == 0) {
			throw new IllegalArgumentException("El producto no existe.");
		}
		return productoPorId(id).orElseThrow();
	}

	private void bindProducto(PreparedStatement ps, ProductoRequest request) throws java.sql.SQLException {
		ps.setLong(1, request.categoriaId());
		ps.setString(2, request.codigo());
		ps.setString(3, request.nombre());
		ps.setString(4, request.descripcion());
		ps.setBigDecimal(5, request.precio());
		ps.setString(6, request.presentacion());
		if (request.volumenMl() == null) {
			ps.setObject(7, null);
		} else {
			ps.setInt(7, request.volumenMl());
		}
		ps.setString(8, request.ingredientes());
		ps.setString(9, request.alergenos());
		ps.setBoolean(10, Boolean.TRUE.equals(request.contieneAlcohol()));
		ps.setString(11, request.graduacionAlcoholica());
		ps.setString(12, request.temperaturaServicio());
		if (request.tiempoPreparacionMin() == null) {
			ps.setObject(13, null);
		} else {
			ps.setInt(13, request.tiempoPreparacionMin());
		}
		ps.setInt(14, request.porciones() == null ? 1 : request.porciones());
		ps.setString(15, request.notasPreparacion());
		ps.setString(16, request.observaciones());
	}

	private void reemplazarImagenes(Long productoId, List<ImagenRequest> imagenes) {
		jdbc.update("DELETE FROM producto_imagen WHERE producto_id = ?", productoId);
		boolean hayPrincipal = imagenes.stream().anyMatch(img -> Boolean.TRUE.equals(img.esPrincipal()));
		for (int i = 0; i < imagenes.size(); i++) {
			ImagenRequest imagen = imagenes.get(i);
			boolean principal = hayPrincipal ? Boolean.TRUE.equals(imagen.esPrincipal()) : i == 0;
			jdbc.update("""
					INSERT INTO producto_imagen (producto_id, ruta, texto_alt, es_principal, orden, activo)
					VALUES (?, ?, ?, ?, ?, 1)
					""",
					productoId,
					imagen.ruta(),
					imagen.textoAlt(),
					principal,
					imagen.orden() == null ? i + 1 : imagen.orden());
		}
	}

	private List<ProductoDto> attachImagenes(List<ProductoDto> productos) {
		if (productos.isEmpty()) {
			return productos;
		}
		Map<Long, List<ImagenDto>> porProducto = new LinkedHashMap<>();
		jdbc.query("""
				SELECT id, producto_id, ruta, texto_alt, es_principal, orden, activo
				FROM producto_imagen
				WHERE activo = 1
				ORDER BY producto_id, orden, id
				""", rs -> {
			Long productoId = rs.getLong("producto_id");
			porProducto.computeIfAbsent(productoId, key -> new ArrayList<>()).add(new ImagenDto(
					rs.getLong("id"),
					rs.getString("ruta"),
					rs.getString("texto_alt"),
					rs.getBoolean("es_principal"),
					rs.getInt("orden"),
					rs.getBoolean("activo")));
		});
		return productos.stream()
				.map(producto -> new ProductoDto(
						producto.id(),
						producto.categoriaId(),
						producto.categoriaNombre(),
						producto.codigo(),
						producto.nombre(),
						producto.descripcion(),
						producto.precio(),
						producto.presentacion(),
						producto.volumenMl(),
						producto.ingredientes(),
						producto.alergenos(),
						producto.contieneAlcohol(),
						producto.graduacionAlcoholica(),
						producto.temperaturaServicio(),
						producto.tiempoPreparacionMin(),
						producto.porciones(),
						producto.notasPreparacion(),
						producto.observaciones(),
						producto.activo(),
						porProducto.getOrDefault(producto.id(), List.of())))
				.toList();
	}

	private ProductoDto mapProducto(java.sql.ResultSet rs, List<ImagenDto> imagenes) throws java.sql.SQLException {
		return new ProductoDto(
				rs.getLong("id"),
				rs.getLong("categoria_id"),
				rs.getString("categoria_nombre"),
				rs.getString("codigo"),
				rs.getString("nombre"),
				rs.getString("descripcion"),
				rs.getBigDecimal("precio"),
				rs.getString("presentacion"),
				(Integer) rs.getObject("volumen_ml"),
				rs.getString("ingredientes"),
				rs.getString("alergenos"),
				rs.getBoolean("contiene_alcohol"),
				rs.getString("graduacion_alcoholica"),
				rs.getString("temperatura_servicio"),
				(Integer) rs.getObject("tiempo_preparacion_min"),
				(Integer) rs.getObject("porciones"),
				rs.getString("notas_preparacion"),
				rs.getString("observaciones"),
				rs.getBoolean("activo"),
				imagenes);
	}
}
