import { LitElement, html, css } from 'https://cdn.jsdelivr.net/gh/lit/dist@2/core/lit-core.min.js';
import { BASE_URL } from '../config.js';
import { getUser } from '../auth.js';

class TodoListWidget extends LitElement {
  static properties = {
    tasks: { type: Array },
    error: { type: String }
  };

  static styles = css`

    h2 {
      color: rgb(0, 100, 200);
    }

    input, button {
      width: 100%;
      padding: 10px;
      margin: 8px 0;
      font-size: 14px;
      box-sizing: border-box;
    }

    button {
      background-color: #4CAF50;
      color: white;
      cursor: pointer;
    }

    button:hover {
      background-color: #45a049;
    }

    ul {
      padding: 0;
      margin: 0;
      max-height: 150px;
      overflow-y: auto;
    }

    li {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 8px 0;
      border-bottom: 1px solid #ddd;
    }

    li.completed span {
      text-decoration: line-through;
      color: #888;
    }

    span {
      cursor: pointer;
    }

    button.remove {
      background-color: #e74c3c;
      padding: 4px 8px;
      margin-left: 10px;
    }

    .due-date {
      font-size: 10px;
      color: #888;
    }
  `;

  constructor() {
    super();
    this.tasks = [];
    this.error = null;
  }

  connectedCallback() {
    super.connectedCallback();
    this.fetchTasks();
  }

  async fetchWithAuth(url, options = {}) {
    const user = getUser();
    const authToken = user ? user.token : null;

    const headers = {
      'Content-Type': 'application/json',
      ...(authToken ? { 'Authorization': `Bearer ${authToken}` } : {})
    };

    try {
      const response = await fetch(url, { ...options, headers });
      if (!response.ok) throw new Error(`Request failed with status: ${response.status}`);
      return await response.json();
    } catch (err) {
      this.error = err.message;
    }
  }

  async fetchTasks() {
    const data = await this.fetchWithAuth(`${BASE_URL}tasks?start=0&count=100`);
    this.tasks = Array.isArray(data.tasks) ? data.tasks : [];
  }

  async addTask() {
    const input = this.shadowRoot.querySelector('#task-input');
    const content = input.value.trim();

    if (!content) {
      this.error = 'Please enter a task';
      return;
    }

    const newTask = {
      summary: content,
      text: content,
      priority: 1,
      category: 'ToDo',
      due: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString() 
    };

    await this.fetchWithAuth(`${BASE_URL}tasks?start=0&count=100`, {
      method: 'POST',
      body: JSON.stringify(newTask)
    });

    input.value = '';
    this.error = null;
    this.fetchTasks();
  }

  async removeTask(taskId) {
    await this.fetchWithAuth(`${BASE_URL}tasks/${taskId}`, { method: 'DELETE' });
    this.fetchTasks();
  }

  async toggleTaskCompletion(task) {
    const updated = {
      ...task,
      category: task.category === 'ToDo' ? 'Complete' : 'ToDo'
    };

    await this.fetchWithAuth(`${BASE_URL}tasks/${task.id}`, {
      method: 'PUT',
      body: JSON.stringify(updated)
    });

    this.fetchTasks();
  }

  formatDueDate(timestamp) {
    const date = new Date(timestamp);
    return date.toLocaleString();
  }

  render() {
    return html`
      <h2>Tasks</h2>
      <input id="task-input" placeholder="New task" @input=${() => this.error = null}>
      <button @click=${this.addTask}>Add</button>

      ${this.error ? html`<p>${this.error}</p>` : ''}

      <ul>
        ${this.tasks.length > 0 ? this.tasks.map(task => html`
          <li class=${task.category === 'Complete' ? 'completed' : ''}>
            <span @click=${() => this.toggleTaskCompletion(task)}>${task.summary}</span>
            <p class="due-date">Due: ${this.formatDueDate(task.due)}</p>
            <button class="remove" @click=${() => this.removeTask(task.id)}>✖</button>
          </li>
        `) : html`<li>No tasks available</li>`}
      </ul>
    `;
  }
}

customElements.define('todolist-widget', TodoListWidget);
