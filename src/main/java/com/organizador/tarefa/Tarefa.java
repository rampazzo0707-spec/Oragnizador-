package com.organizador.tarefa;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "tarefas")
public class Tarefa {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 120)
    private String titulo;

    @Column(length = 1000)
    private String descricao;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private StatusTarefa status;

    private LocalDate prazo;

    protected Tarefa() {} // exigido pelo JPA

    public Tarefa(String titulo, String descricao, StatusTarefa status, LocalDate prazo) {
        atualizar(titulo, descricao, status, prazo);
    }

    public void atualizar(String titulo, String descricao, StatusTarefa status, LocalDate prazo) {
        this.titulo = titulo;
        this.descricao = descricao;
        this.status = status;
        this.prazo = prazo;
    }

    public Long getId() { return id; }
    public String getTitulo() { return titulo; }
    public String getDescricao() { return descricao; }
    public StatusTarefa getStatus() { return status; }
    public LocalDate getPrazo() { return prazo; }
}
