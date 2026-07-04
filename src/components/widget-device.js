import { LitElement, html, css } from 'https://cdn.jsdelivr.net/gh/lit/dist@2/core/lit-core.min.js';

class Devices extends LitElement {
  static properties = {
    header: { type: String },
  }

  static styles = css`
    :host {
        display: block;
    }

    h2 {
      color: rgb(0, 100, 200);
    }
 

button {
    width: 45%
    padding: 10px;
      background-color: #4CAF50;
      color: yello;
      cursor: pointer;
    }

    {
  "id": 1,
  "type": "light",
  "label": "Kitchen Light",
  "location": "1",
  "status": "off",
  "properties": {
    "brightness": 52,
    "color": "#ffffff"
  }
}
   {
  "id": 2,
  "type": "light",
  "label": "Living Room",
  "location": "1",
  "status": "on",
  "properties": {
    "brightness": 52,
    "color": "#ffffff"
  }
}
   {
  "id": 2,
  "type": "light",
  "label": "Kitchen Light",
  "location": "2",
  "status": "on",
  "properties": {
    "brightness": 25,
    "color": "#ff43"
  }
}
   {
  "id": 3,
  "type": "light",
  "label": "Hall",
  "location": "3",
  "status": "off",
  "properties": {
    "brightness": 52,
    "color": "#f54"
  }
}

 {
  "id": 4,
  "type": "light",
  "label": "Guest bed",
  "location": "4",
  "status": "off",
  "properties": {
    "brightness": 15,
    "color": "#c45"
  }
     {
  "id": 5,
  "type": "light",
  "label": "Hallway",
  "location": "3",
  "status": "on",
  "properties": {
  "brightness": 5,
    "color": "#f14"
  }
}

 {
  "id": 6,
  "type": "light",
  "label": "Hall",
  "location": "4",
  "status": "off",
  "properties": {
    "brightness": 52,
    "color": "#f54"
  }
}


}


    
  `;

  constructor() {
    super();
    this.header = 'Lights';
    this.devices = [
      { id: 1, type: 'Living Room', status: true },
      { id: 2, type: 'Kitchen', status: true },
      { id: 3, type: 'Master Bedroom', status: false },
      { id: 4, type: 'Guest bed', status: true },
      { id: 5, type: 'Hallway', status: true },
      { id: 6, type: 'Porch', status: false },
    ]
  }

  render() {
    return html`
        <h2>${this.header}</h2>
<div class="device-container">
        ${this.devices.map((device, index) => html`
          <div class="device-row">
            <span class="device-name">${device.type}</span>
            <button 
              class="toggle-btn ${device.status ? 'on' : 'off'}"
              @click=${() => this.toggleDevice(index)}
            >
              ${device.status ? 'ON' : 'OFF'}
            </button>
          </div>
        `)}
      </div>
    `;
  }
}

customElements.define('widget-device', Devices);