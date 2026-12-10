package com.organizador.tarefa;

import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

// Tudo em /admin/** só abre para o papel ADMIN (regra no SecurityConfig)
@RestController
@RequestMapping("/admin/tarefas")
public class TarefaController {

    private final TarefaRepository repositorio;

    public TarefaController(TarefaRepository repositorio) {
        this.repositorio = repositorio;
    }

    @GetMapping
    public List<Tarefa> listar() {
        return repositorio.findAll(Sort.by("id"));
    }

    @PostMapping
    public ResponseEntity<?> criar(@RequestBody NovaTarefa dados) {
        String erro = validar(dados);
        if (erro != null) {
            return ResponseEntity.badRequest().body(erro);
        }
        Tarefa nova = new Tarefa(dados.titulo().trim(), descricaoLimpa(dados), statusOuPadrao(dados), dados.prazo());
        return ResponseEntity.status(201).body(repositorio.save(nova));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> atualizar(@PathVariable Long id, @RequestBody NovaTarefa dados) {
        String erro = validar(dados);
        if (erro != null) {
            return ResponseEntity.badRequest().body(erro);
        }
        Optional<Tarefa> existente = repositorio.findById(id);
        if (existente.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        Tarefa tarefa = existente.get();
        tarefa.atualizar(dados.titulo().trim(), descricaoLimpa(dados), statusOuPadrao(dados), dados.prazo());
        return ResponseEntity.ok(repositorio.save(tarefa));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluir(@PathVariable Long id) {
        if (!repositorio.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        repositorio.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    // devolve a mensagem de erro, ou null se estiver tudo certo
    private String validar(NovaTarefa dados) {
        if (dados == null || dados.titulo() == null || dados.titulo().isBlank()) {
            return "O título é obrigatório.";
        }
        if (dados.titulo().trim().length() > 120) {
            return "O título pode ter no máximo 120 caracteres.";
        }
        if (dados.descricao() != null && dados.descricao().length() > 1000) {
            return "A descrição pode ter no máximo 1000 caracteres.";
        }
        return null;
    }

    private String descricaoLimpa(NovaTarefa dados) {
        if (dados.descricao() == null || dados.descricao().isBlank()) {
            return null;
        }
        return dados.descricao().trim();
    }

    private StatusTarefa statusOuPadrao(NovaTarefa dados) {
        return dados.status() == null ? StatusTarefa.PENDENTE : dados.status();
    }

    public record NovaTarefa(String titulo, String descricao, StatusTarefa status, LocalDate prazo) {}
}
