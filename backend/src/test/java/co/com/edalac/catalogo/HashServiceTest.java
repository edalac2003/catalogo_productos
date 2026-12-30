package co.com.edalac.catalogo;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.Test;

import co.com.edalac.catalogo.service.HashService;

class HashServiceTest {

	@Test
	void sha256CoincideConElHashDeDemostracion() {
		HashService hashService = new HashService();
		assertEquals("0a5bc3e342432f1b", hashService.sha256("Admin123*").substring(0, 16));
	}
}
