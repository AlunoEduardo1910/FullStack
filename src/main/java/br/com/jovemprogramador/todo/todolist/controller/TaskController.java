package br.com.jovemprogramador.todo.todolist.controller;

import java.net.URI;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import br.com.jovemprogramador.todo.todolist.dto.TaskRequest;
import br.com.jovemprogramador.todo.todolist.dto.TaskResponse;
import br.com.jovemprogramador.todo.todolist.entity.Task;
import br.com.jovemprogramador.todo.todolist.service.TaskService;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/tasks")
public class TaskController {

	private final TaskService service;

	public TaskController(TaskService service) {
		this.service = service;
	}

	private TaskResponse toResponse(Task t) {
		return new TaskResponse(t.getId(), t.getTitle(), t.getDescription(), t.isCompleted(), t.getCreatedAt());
	}

	// create

	@PostMapping
	public ResponseEntity<TaskResponse> create(@Valid @RequestBody TaskRequest request) {
		Task task = new Task(request.getTitle(), request.getDescription());

		Task created = service.create(task);
		return ResponseEntity.created(URI.create("/api/tasks/" + created.getId())).body(toResponse(created));
	}

	@GetMapping
	public ResponseEntity<List<TaskResponse>> findAll() {
		List<TaskResponse> list = service.findAll().stream().map(this::toResponse).collect(Collectors.toList());
		return ResponseEntity.ok(list);
	}

	@GetMapping("/{id}")
	public ResponseEntity<TaskResponse> findById(@PathVariable Long id) {
		Task t = service.findById(id);
		return ResponseEntity.ok(toResponse(t));
	}

	@PutMapping("/{id}")
	public ResponseEntity<TaskResponse> uptade(@PathVariable Long id, @Valid @RequestBody TaskRequest request) {
		Task toUpdate = new Task(request.getTitle(), request.getDescription());
		Task update = service.update(id, toUpdate);
		return ResponseEntity.ok(toResponse(update));
	}

	@DeleteMapping("/{id}")
	public ResponseEntity<Void> delete(@PathVariable Long id) {
		service.delete(id);
		return ResponseEntity.noContent().build();
	}

	@PatchMapping("/{id}/toggle")
	public ResponseEntity<TaskResponse> toggleCompleted(@PathVariable Long id) {
		Task updated = service.toggle(id);
		return ResponseEntity.ok(toResponse(updated));
	}

}
