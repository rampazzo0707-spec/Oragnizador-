package com.organizador.seguranca;

import com.organizador.usuario.Usuario;
import com.organizador.usuario.UsuarioRepository;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import java.nio.charset.StandardCharsets;
import java.util.regex.Pattern;

@RestController
public class SenhaController {

    private static final int MINIMO = 10;
    private static final int MAXIMO_BYTES = 72; // limite do BCrypt
    private static final Pattern LETRA = Pattern.compile("\\p{L}");
    private static final Pattern DIGITO = Pattern.compile("\\d");

    private final UsuarioRepository repositorio;
    private final PasswordEncoder encoder;

    public SenhaController(UsuarioRepository repositorio, PasswordEncoder encoder) {
        this.repositorio = repositorio;
        this.encoder = encoder;
    }

    // Só quem está logado chega aqui (regra "anyRequest().authenticated()")
    @PostMapping("/api/senha")
    public ResponseEntity<?> trocar(@RequestBody TrocaSenha dados, Authentication auth, HttpServletRequest request) {
        if (dados == null || dados.senhaAtual() == null || dados.novaSenha() == null) {
            return ResponseEntity.badRequest().body("Informe a senha atual e a nova senha.");
        }
        Usuario usuario = repositorio.findByEmail(auth.getName()).orElse(null);
        if (usuario == null) {
            return ResponseEntity.status(401).build();
        }
        // a senha atual precisa estar certa, mesmo com a sessão aberta
        if (longaDemais(dados.senhaAtual()) || !encoder.matches(dados.senhaAtual(), usuario.getSenhaHash())) {
            return ResponseEntity.badRequest().body("Senha atual incorreta.");
        }
        String erro = validarNova(dados.novaSenha(), usuario);
        if (erro != null) {
            return ResponseEntity.badRequest().body(erro);
        }

        usuario.definirSenhaHash(encoder.encode(dados.novaSenha()));
        repositorio.save(usuario);

        // encerra a sessão: a pessoa entra de novo já com a nova senha
        HttpSession sessao = request.getSession(false);
        if (sessao != null) {
            sessao.invalidate();
        }
        SecurityContextHolder.clearContext();
        return ResponseEntity.noContent().build();
    }

    private String validarNova(String nova, Usuario usuario) {
        if (nova.length() < MINIMO) {
            return "A nova senha precisa ter pelo menos " + MINIMO + " caracteres.";
        }
        if (longaDemais(nova)) {
            return "A nova senha é longa demais (máximo de 72 bytes; letras com acento contam mais de um).";
        }
        if (!LETRA.matcher(nova).find() || !DIGITO.matcher(nova).find()) {
            return "A nova senha precisa ter letras e números.";
        }
        if (nova.equalsIgnoreCase(usuario.getEmail())) {
            return "A nova senha não pode ser igual ao e-mail.";
        }
        if (encoder.matches(nova, usuario.getSenhaHash())) {
            return "A nova senha deve ser diferente da atual.";
        }
        return null;
    }

    private boolean longaDemais(String senha) {
        return senha.getBytes(StandardCharsets.UTF_8).length > MAXIMO_BYTES;
    }

    public record TrocaSenha(String senhaAtual, String novaSenha) {}
}
