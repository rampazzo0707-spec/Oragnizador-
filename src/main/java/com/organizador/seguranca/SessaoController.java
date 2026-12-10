package com.organizador.seguranca;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
public class SessaoController {

    // qualquer pessoa logada pode ver quem ela é
    @GetMapping("/api/eu")
    public Map<String, String> eu(Authentication auth) {
        return Map.of("email", auth.getName(), "papeis", auth.getAuthorities().toString());
    }

    // rota de teste: só o ADMIN acessa (a regra está no SecurityConfig)
    @GetMapping("/admin/ping")
    public String ping() {
        return "Área do admin: acesso liberado.";
    }
}
