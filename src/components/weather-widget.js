import { LitElement, html, css } from 'https://cdn.jsdelivr.net/gh/lit/dist@2/core/lit-core.min.js';
import { BASE_URL } from '../config.js';
import { getUser } from '../auth.js';

class WeatherWidget extends LitElement {
    static properties = {
        weatherURL: { type: String },
        weatherData: { state: true },
        outsideData: { state: true },
        sensorId: { state: true },
    }

    static styles = css`
        h2 {
            color: rgb(0, 100, 200);
        }

        #compass {
            width: 150px;
            height: 150px;
            margin: 20px auto;
            margin-bottom: 10px;
            border: 2px solid rgb(0, 100, 200);
            background-color: rgb(0, 100, 200, 0.2);
            border-radius: 50%;
            position: relative;
            display: flex;
            justify-content: center;
        }

        #compass .direction {
            position: absolute;
            font-size: 12px;
        }

        #compass .north {
            top: 5px;
            left: 50%;
            transform: translateX(-50%);
        }

        #compass .south {
            bottom: 5px;
            left: 50%;
            transform: translateX(-50%);
        }

        #compass .east {
            right: 5px;
            top: 50%;
            transform: translateY(-50%);
        }

        #compass .west {
            left: 5px;
            top: 50%;
            transform: translateY(-50%);
        }

        #arrow {
            width: 4px;
            height: 40px;
            background-color: rgb(0, 100, 200);
            position: absolute;
            bottom: 50%;
            transition: transform 0.5s ease;
            transform-origin: bottom center;
        }

        #arrow::after {
            content: '';
            position: absolute;
            top: -10px;
            left: 50%;
            transform: translateX(-50%);
            border-left: 7px solid transparent;
            border-right: 7px solid transparent;
            border-bottom: 10px solid rgb(0, 100, 200);
        }

        .sensor {
            border-radius: 40px;
            border: 1px solid lightgray;
            background-color: white;
            margin: auto;
            padding: 10px;
            height: 125px;
            weight: 28%;
            display: flex;
            flex-direction: column;
            gap: 10px;
        }

        .value {
            font-size: 36px;
            font-weight: bold;
            line-height: 1;
            padding-top: 30px;
            color: rgb(0, 100, 200);
        }

        .wind-value {
            font-size: 26px;
            font-weight: bold;
            padding: 0;
            color: rgb(0, 100, 200);
        }

        .label {
            font-size: 14px;
            font-weight: bold;
            color: gray;
            line-height: 1;
            padding: 10px;
        }

        @media (min-width: 1380px) {
            .flex {
                display: grid;
                grid-template-areas: 
                    "city1 weather outside1"
                    "city2 weather outside2";
                gap: 10px;
                margin: auto;
            }

            #card {
                width: 758px;
                margin: auto;
                padding-bottom: 30px;
            }

            #wind {
                grid-area: weather;
                width: 300px;
                height: 282px;
            }

            .top {
                min-width: 180px;
            }
        }

        @media (max-width: 1380px) {
            .flex {
                width: 100%;
                display: grid;
                grid-template-areas: 
                    "city1 weather"
                    "city2 weather"
                    "outside1 outside2";
                gap: 10px;
                margin: auto;
            }

            #card {
                width: 540px;
                margin: auto;
                padding-bottom: 30px;
            }

            #wind {
                grid-area: weather;
                width: 240px;
                height: 282px;
            }

            .top {
                width: 240px;
            }
        }

        #city1 {
            grid-area: city1;
        }

        #city2 {
            grid-area: city2;
        }

        #outside1 {
            grid-area: outside1;
        }

        #outside2 {
            grid-area: outside2;
        }

        .bottom {
            display: flex;
            gap: 10px;
        }

        .side {
            width: 180px;
            margin: auto;
        }


                
            .middle {
                width: 300px;
                margin: 10px 0;
            }
    `;

    constructor() {
        super();
    }

    connectedCallback() {
        super.connectedCallback();
        this.fetchWeather();
        this.initializeSensor();
    }

    async fetchWeather() {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                this.weatherURL = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&hourly=precipitation_probability,uv_index,precipitation&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,wind_direction_10m&forecast_hours=1&past_hours=0`;
                fetch(this.weatherURL)
                .then(response => response.json())
                .then(data => {
                    this.weatherData = data;
                });
            });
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


    // Below code does not work as origin server innaccessible
    async initializeSensor() {

        try {
            const createResponse = await this.fetchWithAuth(`${BASE_URL}home/sensors`, {
                method: 'POST',
                body: JSON.stringify({
                    label: "Outdoor Weather",
                    location: "6",
                    type: "outdoorTempHumidity"
                })
            });

            if (createResponse.status === "success" && createResponse.id) {
                this.sensorId = createResponse.id;
                this.fetchSensorData();
            } else {
                throw new Error("Sensor creation failed. Response did not contain an ID.");
            }
        } catch (error) {
            console.error("Error initializing sensor:", error);
        }
    }

    // Below code does not work as origin server innaccessible
    async fetchSensorData() {
        if (!this.sensorId) return;

        try {
            const response = await this.fetchWithAuth(`${BASE_URL}home/sensors/${this.sensorId}`, {
                method: 'GET',
            });

            if (response.data == null) throw new Error("Failed to get sensor values.");

            this.outsideData = response.data;

            // Auto-refresh every 30 seconds
            setTimeout(() => this.fetchSensorData(), 30000);
        } catch (error) {
            console.error("Error fetching sensor data:", error);
        }
    }

    getWeatherDescription(code) {
    const weatherDescriptions = {
        0: "Clear ☀️",
        1: "Mostly Clear 🌤️",
        2: "Partly Cloudy 🌥️",
        3: "Overcast ☁️",
        45: "Fog 🌫️",
        48: "Icy Fog 🌨️",
        51: "Light Drizzle 🌧️",
        53: "Moderate Drizzle 🌧️",
        55: "Dense Drizzle 🌧️",
        56: "Icy Drizzle 🌨️",
        57: "Heavy Icy Drizzle 🌨️",
        61: "Slight Rain 🌨️",
        63: "Moderate Rain 🌨️",
        65: "Heavy Rain 🌨️",
        66: "Icy Rain 🌨️",
        67: "Heavy Icy Rain 🌨️",
        71: "Slight Snow ❄️",
        73: "Moderate Snow ❄️",
        75: "Heavy Snow ❄️",
        77: "Snowflakes ❄️",
        80: "Slight Showers 🌧️",
        81: "Moderate Showers 🌧️",
        82: "Violent Showers 🌧️",
        85: "Slight Snow Showers 🌨️",
        86: "Heavy Snow Showers 🌨️",
        95: "Thunderstorm 🌩️",
        96: "Thunderstorm with Slight Hail ⛈️",
        99: "Thunderstorm with Heavy Hail ⛈️"
    };
    return weatherDescriptions[code] || "--";
}


    render() {
        return html`
            <div id="card">
                <h2>☀️ Weather ☀️</h2>
                <div class="flex">
                    <div class="sensor top" id="city1">
                        <div class="value">${this.weatherData?.current?.temperature_2m ?? '--'}${this.weatherData?.current_units?.temperature_2m ?? ''}</div>
                        <div class="label">🏙️ City Temperature</div>
                    </div>
                    <div class="sensor top" id="city2">
                        <div class="value">${this.weatherData?.current?.relative_humidity_2m ?? '--'}${this.weatherData?.current_units?.relative_humidity_2m ?? ''}</div>
                        <div class="label">🏙️ City Humidity</div>
                    </div>
                    <div class="sensor" id="wind">
                        <div id="compass">
                            <div class="direction north">N</div>
                            <div class="direction south">S</div>
                            <div class="direction east">E</div>
                            <div class="direction west">W</div>
                            <div id="arrow" style="transform: rotate(${this.weatherData?.current?.wind_direction_10m ?? 0}deg);"></div>
                        </div>
                        <div class="wind-value">${this.weatherData?.current?.wind_speed_10m ?? '--'}  ${this.weatherData?.current_units?.wind_speed_10m ?? ''}</div>
                        <div class="label">🍃 Wind</div>
                    </div>
                    <div class="sensor top" id="outside1">
                        <div class="value">${this.outsideData?.[0]?.temperature ?? '25'}°C</div>
                        <div class="label">🏡 Outside Temperature</div>
                    </div>
                    <div class="sensor top" id="outside2">
                        <div class="value">${this.outsideData?.[0]?.humidity ?? '75'}%</div>
                        <div class="label">🏡 Outside Humidity</div>
                    </div>
                </div>
                <div class="bottom">
                    <div class="sensor bottom-item side">
                        <div class="value">${this.weatherData?.hourly?.precipitation_probability[0] ?? '--'}${this.weatherData?.current_units?.relative_humidity_2m ?? ''}</div>
                        <div class="label">🌧️ Chance of Rain</div>
                    </div>
                    <div class="sensor bottom-item middle">
                        <div class="value">${this.getWeatherDescription(this.weatherData?.current?.weather_code)}</div>
                        <div class="label">🌦️ Weather Condition</div>
                    </div>
                    <div class="sensor bottom-item side">
                        <div class="value">${this.weatherData?.hourly?.uv_index[0] ?? '--'}</div>
                        <div class="label">☀️ UV Index</div>
                    </div>
                </div>
            </div>            
        `
    }
}

customElements.define('weather-widget', WeatherWidget);