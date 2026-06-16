"use client";

import { useEffect, useState } from "react";

type WeatherData = {
  city: string;
  temp: number;
  precipitation: number;
  rainChance: number;
  feelsLike: number;
  windSpeed: number;
};

type RainDrop = {
  id: number;
  left: number;
  height: number;
  duration: number;
  delay: number;
  opacity: number;
};

type Suggestion = {
  capital: string;
  country: string;
};

// ISO 3166-1 alpha-2 country code -> capital city name.
// Used to redirect country-level searches (e.g. "Malaysia") to their capital.
const COUNTRY_CAPITALS: Record<string, string> = {
  AD: "Andorra la Vella",
  AE: "Abu Dhabi",
  AF: "Kabul",
  AG: "Saint John's",
  AL: "Tirana",
  AM: "Yerevan",
  AO: "Luanda",
  AR: "Buenos Aires",
  AT: "Vienna",
  AU: "Canberra",
  AZ: "Baku",
  BA: "Sarajevo",
  BB: "Bridgetown",
  BD: "Dhaka",
  BE: "Brussels",
  BF: "Ouagadougou",
  BG: "Sofia",
  BH: "Manama",
  BI: "Gitega",
  BJ: "Porto-Novo",
  BN: "Bandar Seri Begawan",
  BO: "Sucre",
  BR: "Brasilia",
  BS: "Nassau",
  BT: "Thimphu",
  BW: "Gaborone",
  BY: "Minsk",
  BZ: "Belmopan",
  CA: "Ottawa",
  CD: "Kinshasa",
  CF: "Bangui",
  CG: "Brazzaville",
  CH: "Bern",
  CI: "Yamoussoukro",
  CL: "Santiago",
  CM: "Yaounde",
  CN: "Beijing",
  CO: "Bogota",
  CR: "San Jose",
  CU: "Havana",
  CV: "Praia",
  CY: "Nicosia",
  CZ: "Prague",
  DE: "Berlin",
  DJ: "Djibouti",
  DK: "Copenhagen",
  DM: "Roseau",
  DO: "Santo Domingo",
  DZ: "Algiers",
  EC: "Quito",
  EE: "Tallinn",
  EG: "Cairo",
  ER: "Asmara",
  ES: "Madrid",
  ET: "Addis Ababa",
  FI: "Helsinki",
  FJ: "Suva",
  FM: "Palikir",
  FR: "Paris",
  GA: "Libreville",
  GB: "London",
  GD: "St. George's",
  GE: "Tbilisi",
  GH: "Accra",
  GM: "Banjul",
  GN: "Conakry",
  GQ: "Malabo",
  GR: "Athens",
  GT: "Guatemala City",
  GW: "Bissau",
  GY: "Georgetown",
  HN: "Tegucigalpa",
  HR: "Zagreb",
  HT: "Port-au-Prince",
  HU: "Budapest",
  ID: "Jakarta",
  IE: "Dublin",
  IL: "Jerusalem",
  IN: "New Delhi",
  IQ: "Baghdad",
  IR: "Tehran",
  IS: "Reykjavik",
  IT: "Rome",
  JM: "Kingston",
  JO: "Amman",
  JP: "Tokyo",
  KE: "Nairobi",
  KG: "Bishkek",
  KH: "Phnom Penh",
  KI: "Tarawa",
  KM: "Moroni",
  KN: "Basseterre",
  KP: "Pyongyang",
  KR: "Seoul",
  KW: "Kuwait City",
  KZ: "Astana",
  LA: "Vientiane",
  LB: "Beirut",
  LC: "Castries",
  LI: "Vaduz",
  LK: "Sri Jayawardenepura Kotte",
  LR: "Monrovia",
  LS: "Maseru",
  LT: "Vilnius",
  LU: "Luxembourg",
  LV: "Riga",
  LY: "Tripoli",
  MA: "Rabat",
  MC: "Monaco",
  MD: "Chisinau",
  ME: "Podgorica",
  MG: "Antananarivo",
  MH: "Majuro",
  MK: "Skopje",
  ML: "Bamako",
  MM: "Naypyidaw",
  MN: "Ulaanbaatar",
  MR: "Nouakchott",
  MT: "Valletta",
  MU: "Port Louis",
  MV: "Male",
  MW: "Lilongwe",
  MX: "Mexico City",
  MY: "Kuala Lumpur",
  MZ: "Maputo",
  NA: "Windhoek",
  NE: "Niamey",
  NG: "Abuja",
  NI: "Managua",
  NL: "Amsterdam",
  NO: "Oslo",
  NP: "Kathmandu",
  NR: "Yaren",
  NZ: "Wellington",
  OM: "Muscat",
  PA: "Panama City",
  PE: "Lima",
  PG: "Port Moresby",
  PH: "Manila",
  PK: "Islamabad",
  PL: "Warsaw",
  PR: "San Juan",
  PS: "Ramallah",
  PT: "Lisbon",
  PW: "Ngerulmud",
  PY: "Asuncion",
  QA: "Doha",
  RO: "Bucharest",
  RS: "Belgrade",
  RU: "Moscow",
  RW: "Kigali",
  SA: "Riyadh",
  SB: "Honiara",
  SC: "Victoria",
  SD: "Khartoum",
  SE: "Stockholm",
  SG: "Singapore",
  SI: "Ljubljana",
  SK: "Bratislava",
  SL: "Freetown",
  SM: "San Marino",
  SN: "Dakar",
  SO: "Mogadishu",
  SR: "Paramaribo",
  SS: "Juba",
  ST: "Sao Tome",
  SV: "San Salvador",
  SY: "Damascus",
  SZ: "Mbabane",
  TD: "N'Djamena",
  TG: "Lome",
  TH: "Bangkok",
  TJ: "Dushanbe",
  TL: "Dili",
  TM: "Ashgabat",
  TN: "Tunis",
  TO: "Nuku'alofa",
  TR: "Ankara",
  TT: "Port of Spain",
  TV: "Funafuti",
  TW: "Taipei",
  TZ: "Dodoma",
  UA: "Kyiv",
  UG: "Kampala",
  US: "Washington, D.C.",
  UY: "Montevideo",
  UZ: "Tashkent",
  VA: "Vatican City",
  VC: "Kingstown",
  VE: "Caracas",
  VN: "Hanoi",
  VU: "Port Vila",
  WS: "Apia",
  YE: "Sana'a",
  ZA: "Pretoria",
  ZM: "Lusaka",
  ZW: "Harare",
};

// Heuristic: does a geocoding result represent a whole country rather than a city?
function isCountryResult(result: any) {
  if (!result) return false;
  if (typeof result.feature_code === "string" && result.feature_code.startsWith("PCL")) {
    return true;
  }
  if (
    result.country &&
    result.name &&
    String(result.name).toLowerCase() === String(result.country).toLowerCase()
  ) {
    return true;
  }
  return false;
}

export default function Page() {
  const [inputVal, setInputVal] = useState("Singapore");
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);
  const [drops, setDrops] = useState<RainDrop[]>([]);
  const [suggestion, setSuggestion] = useState<Suggestion | null>(null);

  async function fetchWeather(cityName = "Singapore") {
    try {
      setLoading(true);
      setSuggestion(null);

      const geoRes = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
          cityName
        )}&count=1`
      );

      const geoData = await geoRes.json();

      if (!geoData.results?.length) {
        alert("City not found");
        return;
      }

      let place = geoData.results[0];

      // If the search matched a whole country, redirect to its capital city.
      if (isCountryResult(place)) {
        const countryCode = place.country_code?.toUpperCase();
        const capitalName = countryCode
          ? COUNTRY_CAPITALS[countryCode]
          : undefined;

        if (capitalName) {
          const capRes = await fetch(
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
              capitalName
            )}&count=5`
          );
          const capData = await capRes.json();

          const match =
            capData.results?.find(
              (r: any) => r.country_code?.toUpperCase() === countryCode
            ) ?? capData.results?.[0];

          if (match) {
            setSuggestion({
              capital: match.name,
              country: place.name,
            });
            place = match;
          }
        }
      }

      const { latitude, longitude, name, timezone } = place;

      const weatherRes = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,apparent_temperature,wind_speed_10m&daily=precipitation_sum,precipitation_probability_max&timezone=${encodeURIComponent(
          timezone
        )}`
      );

      const data = await weatherRes.json();

      setWeather({
        city: name,
        temp: data.current.temperature_2m,
        precipitation:
          data.daily.precipitation_sum?.[0] ?? 0,
        rainChance:
          data.daily
            .precipitation_probability_max?.[0] ?? 0,
        feelsLike:
          data.current.apparent_temperature,
        windSpeed:
          data.current.wind_speed_10m,
      });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchWeather("Singapore");
  }, []);

  useEffect(() => {
    if (!weather) return;

    const { rainChance, precipitation } =
      weather;

    let count = 0;

    if (
      rainChance < 20 &&
      precipitation < 0.5
    )
      count = 0;
    else if (
      rainChance < 40 &&
      precipitation < 2
    )
      count = 60;
    else if (
      rainChance < 70 &&
      precipitation < 8
    )
      count = 140;
    else if (
      rainChance < 90 &&
      precipitation < 20
    )
      count = 250;
    else count = 400;

    setDrops(
      Array.from({ length: count }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        height: 12 + Math.random() * 24,
        duration: 0.45 + Math.random() * 0.8,
        delay: Math.random() * 2,
        opacity: 0.15 + Math.random() * 0.45,
      }))
    );
  }, [weather]);

  const rainChance = weather?.rainChance ?? 0;

  const skyStyle =
    rainChance < 20
      ? {
          background:
            "linear-gradient(160deg,#0c1445 0%,#1a2f6e 40%,#2563a8 100%)",
        }
      : rainChance < 50
      ? {
          background:
            "linear-gradient(160deg,#111827 0%,#1e3a5f 40%,#374151 100%)",
        }
      : rainChance < 80
      ? {
          background:
            "linear-gradient(160deg,#060d1f 0%,#0f1f3d 40%,#1a2744 100%)",
        }
      : {
          background:
            "linear-gradient(160deg,#020408 0%,#080e1a 40%,#0d1520 100%)",
        };

  return (
    <main
      style={{
        ...skyStyle,
        minHeight: "100vh",
        position: "relative",
        overflow: "hidden",
        color: "white",
        fontFamily:
          "system-ui, -apple-system, sans-serif",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
        }}
      >
        {drops.map((drop) => (
          <span
            key={drop.id}
            style={{
              position: "absolute",
              top: "-60px",
              left: `${drop.left}%`,
              width: "1.5px",
              height: `${drop.height}px`,
              background: `rgba(180,210,255,${drop.opacity})`,
              borderRadius: "2px",
              animation: `rainFall ${drop.duration}s linear infinite`,
              animationDelay: `${drop.delay}s`,
            }}
          />
        ))}
      </div>

      <div
        style={{
          position: "relative",
          zIndex: 2,
          maxWidth: "420px",
          margin: "0 auto",
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          padding: "48px 28px",
        }}
      >
        <div>
          <p
            style={{
              fontSize: 10,
              letterSpacing: "0.3em",
              opacity: 0.5,
              textTransform: "uppercase",
            }}
          >
            Weather
          </p>

          <div
            style={{
              marginTop: 20,
              display: "flex",
              gap: 10,
            }}
          >
            <input
              value={inputVal}
              onChange={(e) =>
                setInputVal(e.target.value)
              }
              onKeyDown={(e) => {
                if (e.key === "Enter")
                  fetchWeather(inputVal);
              }}
              placeholder="Search city..."
              style={{
                flex: 1,
                padding: 14,
                borderRadius: 14,
                border:
                  "1px solid rgba(255,255,255,0.15)",
                background:
                  "rgba(255,255,255,0.08)",
                color: "white",
              }}
            />

            <button
              onClick={() =>
                fetchWeather(inputVal)
              }
              style={{
                padding: "14px 20px",
                borderRadius: 14,
                border:
                  "1px solid rgba(255,255,255,0.15)",
                background:
                  "rgba(255,255,255,0.08)",
                color: "white",
                cursor: "pointer",
              }}
            >
              Go
            </button>
          </div>

          {suggestion && (
            <p
              style={{
                marginTop: 12,
                marginBottom: 0,
                fontSize: 13,
                opacity: 0.75,
              }}
            >
              Did you mean{" "}
              <strong>{suggestion.capital}</strong>, the capital
              of {suggestion.country}?
            </p>
          )}
        </div>

        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
          }}
        >
          {loading ? (
            <p>Loading...</p>
          ) : weather ? (
            <>
              <p
                style={{
                  fontSize: 50,
                  margin: 0,
                }}
              >
                {getWeatherEmoji(
                  weather.temp,
                  weather.rainChance
                )}
              </p>

              <p
                style={{
                  opacity: 0.7,
                  marginBottom: 10,
                }}
              >
                {weather.city}
              </p>

              <div
                style={{
                  fontSize: 100,
                  fontWeight: 200,
                  lineHeight: 1,
                }}
              >
                {Math.round(weather.temp)}°
              </div>

              <p
                style={{
                  opacity: 0.7,
                  marginTop: 10,
                }}
              >
                {getCondition(
                  weather.temp,
                  weather.rainChance
                )}
              </p>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns:
                    "1fr 1fr",
                  gap: 12,
                  marginTop: 30,
                }}
              >
                <Card
                  title="Rain Chance"
                  value={`${weather.rainChance}%`}
                />
                <Card
                  title="Rainfall"
                  value={`${weather.precipitation.toFixed(
                    1
                  )} mm`}
                />
                <Card
                  title="Feels Like"
                  value={`${Math.round(
                    weather.feelsLike
                  )}°C`}
                />
                <Card
                  title="Wind"
                  value={`${Math.round(
                    weather.windSpeed
                  )} km/h`}
                />
              </div>

              <div
                style={{
                  marginTop: 20,
                }}
              >
                <Card
                  title="What To Wear"
                  value={getOutfit(
                    weather.temp,
                    weather.rainChance
                  )}
                />
              </div>
            </>
          ) : null}
        </div>

        <footer
          style={{
            textAlign: "center",
            fontSize: 11,
            letterSpacing: "0.05em",
            opacity: 0.4,
            paddingTop: 24,
          }}
        >
          © {new Date().getFullYear()} Dharma. All rights reserved.
        </footer>
      </div>

      <style>{`
        @keyframes rainFall {
          from { transform: translateY(-10vh); }
          to { transform: translateY(115vh); }
        }
      `}</style>
    </main>
  );
}

function Card({
  title,
  value,
}: {
  title: string;
  value: string;
}) {
  return (
    <div
      style={{
        background:
          "rgba(255,255,255,0.06)",
        border:
          "1px solid rgba(255,255,255,0.08)",
        borderRadius: 16,
        padding: 16,
        backdropFilter: "blur(10px)",
      }}
    >
      <div
        style={{
          fontSize: 11,
          opacity: 0.5,
          marginBottom: 8,
        }}
      >
        {title}
      </div>
      <div
        style={{
          fontSize: 16,
          fontWeight: 500,
        }}
      >
        {value}
      </div>
    </div>
  );
}

function getWeatherEmoji(
  temp: number,
  rainChance: number
) {
  if (temp <= -5) return "❄️";
  if (rainChance >= 80) return "⛈️";
  if (rainChance >= 50) return "🌧️";
  if (rainChance >= 20) return "🌦️";
  if (temp >= 30) return "☀️";
  return "⛅";
}

function getOutfit(
  temp: number,
  rainChance: number
) {
  if (temp <= -10)
    return "🧥 Puffer • 🧣 Scarf • 🧤 Mittens • 👢 Boots";

  if (temp <= 0)
    return "🧥 Winter Coat • 🧤 Gloves • 👢 Boots";

  if (temp <= 5)
    return "🧥 Heavy Coat • 👕 Hoodie • 👖 Pants";

  if (temp <= 10)
    return "🧥 Coat • 👕 Sweater • 👖 Pants";

  if (temp <= 15)
    return rainChance >= 50
      ? "👕 Long Sleeve • 🧥 Layer • ☂️"
      : "👕 Long Sleeve • 🧥 Layer";

  if (temp <= 20)
    return rainChance >= 50
      ? "👕 Long Sleeve • ☂️"
      : "👕 Long Sleeve";

  if (temp <= 25)
    return rainChance >= 50
      ? "👕 T-Shirt • 🧥 Light Jacket • ☂️"
      : "👕 T-Shirt";

  if (temp <= 30)
    return rainChance >= 50
      ? "👕 Light Clothing • ☂️"
      : "👕 T-Shirt • 🩳 Shorts";

  return rainChance >= 50
    ? "🩳 Breathable Clothes • ☂️"
    : "🩳 Shorts • 👕 Tank Top";
}

function getCondition(
  temp: number,
  rainChance: number
) {
  if (temp <= -10) return "Freezing";
  if (temp <= 0) return "Very Cold";
  if (temp <= 10) return "Cold";
  if (temp <= 20) return "Cool";
  if (rainChance >= 80) return "Heavy Rain";
  if (rainChance >= 60) return "Rain Likely";
  if (rainChance >= 40) return "Possible Showers";
  if (temp >= 30) return "Hot";
  return "Pleasant";
}