import { useEffect, useState } from "react";
import "./App.css";

function App() {
  const apiKey = "378f02ef011e0178edd20a1043419ddc";

  const [weather, setWeather] = useState(null);
  const [aqi, setAqi] = useState(null);
  const [pollen, setPollen] = useState(null);
  const [advice, setAdvice] = useState("Loading...");
  const [locationName, setLocationName] = useState("Detecting location...");
  const [healthReport, setHealthReport] = useState([]);

  // 🌿 Convert number → Level
  const getPollenLevel = (value) => {
    if (value > 100) return "High";
    if (value > 50) return "Medium";
    if (value > 10) return "Low";
    return "Very Low";
  };

  // 🌍 Get Location
  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lon = position.coords.longitude;

        fetchWeather(lat, lon);
        fetchAQI(lat, lon);
        fetchPollen(lat, lon);
      },
      () => alert("Location access denied.")
    );
  }, []);

  // 🌡 WEATHER
  const fetchWeather = async (lat, lon) => {
    try {
      const res = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${apiKey}`
      );
      const data = await res.json();

      if (!data || data.cod !== 200) return;

      setWeather(data);
      setLocationName(`${data.name}, ${data.sys.country}`);
    } catch (err) {
      console.log("Weather fetch failed", err);
    }
  };

  // 🌫 AQI
  const fetchAQI = async (lat, lon) => {
    try {
      const res = await fetch(
        `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${apiKey}`
      );
      const data = await res.json();

      if (!data?.list?.[0]?.main?.aqi) return;

      const value = data.list[0].main.aqi;
      setAqi(value);

      if (value === 1) setAdvice("Air quality is good.");
      else if (value === 2) setAdvice("Air quality is fair.");
      else if (value === 3) setAdvice("Moderate air quality.");
      else if (value === 4) setAdvice("Poor air quality. Avoid outdoor activities.");
      else setAdvice("Very poor air quality. Stay indoors.");
    } catch (err) {
      console.log("AQI fetch failed", err);
    }
  };

  // 🌿 POLLEN
  const fetchPollen = async (lat, lon) => {
    try {
      const response = await fetch(
        `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&hourly=grass_pollen,birch_pollen,alder_pollen`
      );

      const data = await response.json();
      const currentHour = new Date().getHours();

      const grass = data?.hourly?.grass_pollen?.[currentHour] ?? 0;
      const birch = data?.hourly?.birch_pollen?.[currentHour] ?? 0;
      const alder = data?.hourly?.alder_pollen?.[currentHour] ?? 0;

      setPollen({ grass, birch, alder });
    } catch (err) {
      console.log("Pollen fetch failed", err);
    }
  };

  // 🧠 HEALTH ANALYSIS
  useEffect(() => {
    if (aqi !== null && pollen !== null) {
      analyzeHealthRisks(aqi, pollen.grass, pollen.birch);
    }
  }, [aqi, pollen]);

  const analyzeHealthRisks = (aqiValue, grass, birch) => {
    let risks = [];

    if (aqiValue >= 4) {
      risks.push({
        disease: "Asthma Flare-Up",
        cause: "High air pollution",
        cure: "Stay indoors, wear N95 mask, use inhaler if prescribed."
      });

      risks.push({
        disease: "Bronchitis",
        cause: "Polluted air exposure",
        cure: "Drink warm fluids, avoid smoke, consult doctor if cough persists."
      });
    }

    if (grass > 50 || birch > 50) {
      risks.push({
        disease: "Allergic Rhinitis",
        cause: "High pollen levels",
        cure: "Use antihistamines, keep windows closed, use air purifier."
      });
    }

    if (risks.length === 0) {
      risks.push({
        disease: "Low Environmental Risk",
        cause: "Air quality and pollen within safe limits",
        cure: "Maintain hydration and regular outdoor activity."
      });
    }

    setHealthReport(risks);
  };

  return (
    <div className="container">
      <h1>Weather & Health Advisory</h1>
      <p className="subtitle">
        Real-time conditions with personalized health guidance
      </p>

      <div className="card">
        <h2>{locationName}</h2>

        {weather && (
          <>
            <h1 className="temp">{Math.round(weather.main.temp)}°C</h1>
            <p>Feels like {Math.round(weather.main.feels_like)}°C</p>

            <div className="grid">
              <div className="box">
                <h4>Wind</h4>
                <p>{weather.wind.speed} m/s</p>
              </div>

              <div className="box">
                <h4>Humidity</h4>
                <p>{weather.main.humidity}%</p>
              </div>

              <div className="box">
                <h4>Condition</h4>
                <p>{weather.weather[0].description}</p>
              </div>

              <div className="box">
                <h4>Air Quality</h4>
                <p>
                  {aqi === 1 && "Good"}
                  {aqi === 2 && "Fair"}
                  {aqi === 3 && "Moderate"}
                  {aqi === 4 && "Poor"}
                  {aqi === 5 && "Very Poor"}
                </p>
              </div>
            </div>

            <div className="advisory">
              <h3>Health Advisory</h3>
              <p>{advice}</p>
            </div>
          </>
        )}

        {/* 🌿 POLLEN LEVELS */}
        {pollen && (
          <div className="pollen-box">
            <h3>Pollen Levels</h3>

            <p>
              Grass:{" "}
              <span className={`pollen-${getPollenLevel(pollen.grass).toLowerCase()}`}>
                {getPollenLevel(pollen.grass)}
              </span>
            </p>

            <p>
              Birch:{" "}
              <span className={`pollen-${getPollenLevel(pollen.birch).toLowerCase()}`}>
                {getPollenLevel(pollen.birch)}
              </span>
            </p>

            <p>
              Alder:{" "}
              <span className={`pollen-${getPollenLevel(pollen.alder).toLowerCase()}`}>
                {getPollenLevel(pollen.alder)}
              </span>
            </p>
          </div>
        )}

        {/* 🧬 HEALTH RISKS */}
        <div className="health-section">
          <h3>Potential Health Risks</h3>

          {healthReport.map((item, index) => (
            <div key={index} className="risk-card">
              <h4>{item.disease}</h4>
              <p><strong>Cause:</strong> {item.cause}</p>
              <p><strong>Care:</strong> {item.cure}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default App;