package br.com.jovemprogramador.todo.todolist.dto;

import jakarta.validation.constraints.NotBlank;
//dto = data transfer object
public class TaskRequest {

	@NotBlank(message = "Gerenciador de tarefas")
	private String title;
	private String description;
	public TaskRequest() {} //método reservado para o jpa
	public TaskRequest(String title, String description) {
		this.title = title;
		this.description = description;
	}
	public String getTitle() {
		return title;
	}
	public void setTitle(String title) {
		this.title = title;
	}
	public String getDescription() {
		return description;
	}
	public void setDescription(String description) {
		this.description = description;
	}

}
