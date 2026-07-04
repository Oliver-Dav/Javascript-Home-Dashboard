import {LitElement, html, css} from 'https://cdn.jsdelivr.net/gh/lit/dist@2/core/lit-core.min.js';
import './components/widget-device.js';
import './components/ad-widget.js';
import './components/login-widget.js';
import './components/weather-widget.js';
import './components/todolist-widget.js';
import './components/widget-device.js';

class HomeDashboard extends LitElement {
  static properties = {
    header: { type: String },
  }

  static styles = css`
    :host {
      min-height: 100vh;   
      font-size: 14pt;
      color: #1a2b42;
      max-width: 960px;
      margin: 0;
      text-align: center;
    }

    header {
      background-color: rgb(0, 100, 200, 0.5);
      margin: 0 0 20px 0;
      padding: 0;
      padding-bottom: 40px;
      grid-area: header;
      color: rgb(0, 100, 200);
  }   

    header > h1 {
        text-align: center;
        font-size: 40px;
        margin: 0;
        padding: 40px;
    }

    @media (min-width: 1024px) {
        .grid {
            display: grid;
            font-family: Arial, Helvetica, sans-serif;
            margin: 0 16px;
            grid-template-columns: 25% 37.5% 37.5%;
            grid-template-areas: 'weather weather todo'
                                'ad w3 w3';
        }
    }

    .card {
        border: 1px solid lightgray;
        display: block;
        border-radius: 12px;
        padding: 24px;
        margin: 16px 16px;
        text-align: center;
        background-color: rgb(162, 162, 162);
    }

    footer {
        background-color: rgb(0, 100, 200, 0.5);
        color: rgb(0, 100, 200);
        margin-top: 20px;
        padding: 20px;
    }

    footer p {
        margin-bottom: 10px;
    }

    .bod {
      background-color: rgb(0,100,200,0.05);
    }

    #weather-card {
      grid-area: weather;
    }
    
    #todo-card {
      grid-area: todo;
    }

    #ad-card {
      grid-area: ad;
    }

    #widget-3 {
      grid-area: w3;
    }

    .highlight {
        border: 5px solid yellow !important;
        background-color: rgb(250, 250, 250) !important;
    }
  `;

  constructor() {
    super();
    this.header = 'Home Automation';
  }

  render() {
    return html`
    <div class="bod">
      <header>
        <h1>${this.header}</h1>
        <login-widget></login-widget>
      </header>

      <div class="grid">
        <weather-widget class="card highlight" id="weather-card"></weather-widget>
        <todolist-widget class="card" id="todo-card"></todolist-widget>
        <ad-widget class="card" id="ad-card"></ad-widget>
        <widget-device class="card"></widget-device>
      </div>

      <footer>
        <p>Copyright 2025 - Oliver Davies</p>
      </footer>
      </div>
    `;
  }
}

customElements.define('home-dashboard', HomeDashboard);