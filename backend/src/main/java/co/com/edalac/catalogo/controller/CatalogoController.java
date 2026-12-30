package co.com.edalac.catalogo.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import co.com.edalac.catalogo.dto.CategoriaDto;
import co.com.edalac.catalogo.dto.EstadoRequest;
import co.com.edalac.catalogo.dto.ProductoDto;
import co.com.edalac.catalogo.dto.ProductoRequest;
import co.com.edalac.catalogo.dto.UsuarioSesion;
import co.com.edalac.catalogo.repository.CatalogoRepository;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api")
public class CatalogoController {

	private final CatalogoRepository catalogoRepository;

	public CatalogoController(CatalogoRepository catalogoRepository) {
		this.catalogoRepository = catalogoRepository;
	}

	@GetMapping("/categorias")
	public List<CategoriaDto> categorias() {
		return catalogoRepository.categoriasActivas();
	}

	@GetMapping("/productos")
	public List<ProductoDto> productos(
			@RequestParam(defaultValue = "false") boolean incluirInactivos,
			HttpServletRequest request) {
		UsuarioSesion usuario = usuario(request);
		boolean verInactivos = incluirInactivos && usuario.esAdministrador();
		return catalogoRepository.productos(verInactivos);
	}

	@GetMapping("/productos/{id}")
	public ProductoDto producto(@PathVariable Long id, HttpServletRequest request) {
		ProductoDto producto = catalogoRepository.productoPorId(id)
				.orElseThrow(() -> new IllegalArgumentException("El producto no existe."));
		if (!producto.activo() && !usuario(request).esAdministrador()) {
			throw new IllegalArgumentException("El producto no está disponible.");
		}
		return producto;
	}

	@PostMapping("/productos")
	public ProductoDto crear(@Valid @RequestBody ProductoRequest request, HttpServletRequest httpRequest) {
		requireAdmin(httpRequest);
		return catalogoRepository.crear(request);
	}

	@PutMapping("/productos/{id}")
	public ProductoDto actualizar(
			@PathVariable Long id,
			@Valid @RequestBody ProductoRequest request,
			HttpServletRequest httpRequest) {
		requireAdmin(httpRequest);
		return catalogoRepository.actualizar(id, request);
	}

	@PatchMapping("/productos/{id}/estado")
	public ProductoDto cambiarEstado(
			@PathVariable Long id,
			@Valid @RequestBody EstadoRequest request,
			HttpServletRequest httpRequest) {
		requireAdmin(httpRequest);
		return catalogoRepository.cambiarEstado(id, request.activo());
	}

	private UsuarioSesion usuario(HttpServletRequest request) {
		return (UsuarioSesion) request.getAttribute("usuarioSesion");
	}

	private void requireAdmin(HttpServletRequest request) {
		if (!usuario(request).esAdministrador()) {
			throw new SecurityException("Solo el administrador puede modificar productos.");
		}
	}
}
