package br.com.jovemprogramador.todo.todolist.service;

import br.com.jovemprogramador.todo.todolist.entity.Task;
import br.com.jovemprogramador.todo.todolist.exception.ResourceNotFoundException;
import br.com.jovemprogramador.todo.todolist.repository.TaskRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class TaskServiceImpl implements TaskService {

    private final TaskRepository repository;

    public TaskServiceImpl(TaskRepository repository) {
        this.repository = repository;
    }

    @Override
    public Task create(Task task) {
        return repository.save(task);
    }

    @Override
    public List<Task> findAll() {
        return repository.findAll();
    }

    @Override
    public Task findById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found with id: " + id));
    }

    @Override
    public Task update(Long id, Task task) {
        Task existing = findById(id);
        existing.setTitle(task.getTitle());
        existing.setDescription(task.getDescription());

        if (task.isCompleted()) {
            existing.setCompleted(task.isCompleted());
        }
        return repository.save(existing);
    }

    @Override
    public void delete(Long id) {
        Task existing = findById(id);
        repository.deleteById(existing.getId());
    }

    @Override
    public Task markCompleted(Long id) {
        Task existing = findById(id);
        existing.setCompleted(true);
        return repository.save(existing);
    }

    @Override
    public Task toggle(Long id) {
        Task t = findById(id);
        t.setCompleted(!t.isCompleted()); // alterna true/false
        return repository.save(t);
    }
}