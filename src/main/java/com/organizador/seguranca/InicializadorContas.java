package com.organizador.seguranca;

import com.organizador.usuario.Papel;
import com.organizador.usuario.Usuario;
import com.organizador.usuario.UsuarioRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.security.SecureRandom;

// Na primeira execução cria as contas iniciais com senha aleatória (nada fixo no código)
@Component
public class InicializadorContas implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(InicializadorContas.class);
    private static final String ALFABETO = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";

    private final UsuarioRepository repositorio;
    private final PasswordEncoder encoder;
    private final SecureRandom aleatorio = new SecureRandom();

    public InicializadorContas(UsuarioRepository repositorio, PasswordEncoder encoder) {
        this.repositorio = repositorio;
        this.encoder = encoder;
    }

    @Override
    public void run(String... args) {
        if (repositorio.count() > 0) {
            return;
        }
        criar("Administrador", "admin@local.test", Papel.ADMIN);
        criar("Usuário de teste", "usuario@local.test", Papel.USUARIO);
    }

    private void criar(String nome, String email, Papel papel) {
        String senha = gerarSenha();
        repositorio.save(new Usuario(nome, email, encoder.encode(senha), papel));
        log.warn("Conta criada: {} | senha inicial: {} (anote agora, ela não aparece de novo)", email, senha);
    }

    private String gerarSenha() {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < 16; i++) {
            sb.append(ALFABETO.charAt(aleatorio.nextInt(ALFABETO.length())));
        }
        return sb.toString();
    }
}
