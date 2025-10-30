package br.com.cadastroEmprego.fichaEmprego.controller;

import java.util.List;
import java.util.Optional;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import br.com.cadastroEmprego.fichaEmprego.model.Candidato;
import br.com.cadastroEmprego.fichaEmprego.repository.CandidatoRepository;

@RestController
@RequestMapping("/api/candidatos")
public class CandidatoController {

    private final CandidatoRepository repository;

    public CandidatoController(CandidatoRepository repository) {
        this.repository = repository;
    }

    //  Listar todos
    @GetMapping
    public List<Candidato> listar() {
        return repository.findAll();
    }

    //  Buscar por ID
    @GetMapping("/{id}")
    public ResponseEntity<Candidato> buscar(@PathVariable Long id) {
        Optional<Candidato> opt = repository.findById(id);
        return opt.map(ResponseEntity::ok)
                  .orElseGet(() -> ResponseEntity.notFound().build());
    }

    //  Criar
    @PostMapping
    public ResponseEntity<Candidato> criar(@RequestBody Candidato candidato) {
        Candidato salvo = repository.save(candidato);
        return ResponseEntity.ok(salvo);
    }

    //  Atualizar
    @PutMapping("/{id}")
    public ResponseEntity<Candidato> atualizar(@PathVariable Long id, @RequestBody Candidato candidato) {
        return repository.findById(id).map(existing -> {
            existing.setNome(candidato.getNome());
            existing.setTelefone(candidato.getTelefone());
            existing.setCpf(candidato.getCpf());
            existing.setEmail(candidato.getEmail());
            Candidato atualizado = repository.save(existing);
            return ResponseEntity.ok(atualizado);
        }).orElseGet(() -> ResponseEntity.notFound().build());
    }

    //  Deletar
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletar(@PathVariable Long id) {
    return repository.findById(id)
    .map(existing -> {
    repository.deleteById(id);
    return ResponseEntity.noContent().<Void>build();
    })
    .orElseGet(() -> ResponseEntity.notFound().build());
    }
}
