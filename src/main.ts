import type { Airport, Destination, Weather, DashboardData } from "./types";

function isAirport(data: unknown): data is Airport {
  return (
    data !== null &&
    typeof data === "object" &&
    "id" in data &&
    typeof data.id === "number" &&
    "name" in data &&
    typeof data.name === "string" &&
    "iata_code" in data &&
    typeof data.iata_code === "string" &&
    "icao_code" in data &&
    typeof data.icao_code === "string" &&
    "location" in data &&
    data.location !== null &&
    typeof data.location === "object" &&
    "city" in data.location &&
    typeof data.location.city === "string" &&
    "country" in data.location &&
    typeof data.location.country === "string" &&
    "latitude" in data.location &&
    typeof data.location.latitude === "number" &&
    "longitude" in data.location &&
    typeof data.location.longitude === "number" &&
    "timezone" in data &&
    typeof data.timezone === "string" &&
    "terminals" in data &&
    typeof data.terminals === "number"
  );
}

function isStringArrayOfLength(value: unknown, length: number): boolean {
  return (
    Array.isArray(value) &&
    value.length === length &&
    value.every((item) => typeof item === "string")
  );
}

function isDestination(data: unknown): data is Destination {
  return (
    data !== null &&
    typeof data === "object" &&
    "activities" in data &&
    isStringArrayOfLength(data.activities, 3) &&
    "best_time_to_visit" in data &&
    typeof data.best_time_to_visit === "string" &&
    "continent" in data &&
    typeof data.continent === "string" &&
    "country" in data &&
    typeof data.country === "string" &&
    "currency" in data &&
    typeof data.currency === "string" &&
    "description" in data &&
    typeof data.description === "string" &&
    "id" in data &&
    typeof data.id === "number" &&
    "image" in data &&
    typeof data.image === "string" &&
    "language" in data &&
    typeof data.language === "string" &&
    "local_dishes" in data &&
    isStringArrayOfLength(data.local_dishes, 3) &&
    "name" in data &&
    typeof data.name === "string" &&
    "population" in data &&
    typeof data.population === "string" &&
    "top_attractions" in data &&
    isStringArrayOfLength(data.top_attractions, 4)
  );
}

function isWeather(data: unknown): data is Weather {
  return (
    data !== null &&
    typeof data === "object" &&
    "id" in data &&
    typeof data.id === "number" &&
    "name" in data &&
    typeof data.name === "string" &&
    "temperature" in data &&
    typeof data.temperature === "number" &&
    "weather_description" in data &&
    typeof data.weather_description === "string" &&
    "humidity" in data &&
    typeof data.humidity === "number" &&
    "wind_speed" in data &&
    typeof data.wind_speed === "number" &&
    "pressure" in data &&
    typeof data.pressure === "number" &&
    "visibility" in data &&
    typeof data.visibility === "number"
  );
}

function isArrayOf<T>(
  data: unknown,
  validator: (item: unknown) => item is T,
): data is T[] {
  return Array.isArray(data) && data.every(validator);
}

async function fetchJson<T>(
  url: string,
  validator: (item: unknown) => item is T,
): Promise<T[]> {
  const resp = await fetch(url);

  if (!resp.ok) {
    throw new Error("Errore nel caricamento dei dati");
  }

  const data: unknown = await resp.json();

  if (!isArrayOf(data, validator)) {
    throw new Error("Formato dati non valido");
  }

  return data;
}

async function getDashboardData(query: string): Promise<DashboardData> {
  try {
    const destinationsData = fetchJson<Destination>(
      `http://localhost:3333/destinations?search=${query}`,
      isDestination,
    );

    const weathersData = fetchJson<Weather>(
      `http://localhost:3333/weathers?search=${query}`,
      isWeather,
    );

    const airportsData = fetchJson<Airport>(
      `http://localhost:3333/airports?search=${query}`,
      isAirport,
    );

    const promises = [destinationsData, weathersData, airportsData] as const;

    const [destinationsSettled, weathersSettled, airportsSettled] =
      await Promise.allSettled(promises);

    const data: DashboardData = {
      city: null,
      country: null,
      temperature: null,
      weather: null,
      airport: null,
    };

    // Destinations controll

    if (destinationsSettled.status === "rejected") {
      console.error(
        "Errore nel caricamento di destinations:",
        destinationsSettled.reason,
      );
    } else {
      const destinations = destinationsSettled.value;
      data.city = destinations[0]?.name ?? null;
      data.country = destinations[0]?.country ?? null;
    }

    // weathers controll

    if (weathersSettled.status === "rejected") {
      console.error(
        "Errore nel caricamento di weathers:",
        weathersSettled.reason,
      );
    } else {
      const weathers = weathersSettled.value;
      data.temperature = weathers[0]?.temperature ?? null;
      data.weather = weathers[0]?.weather_description ?? null;
    }

    // airports controll

    if (airportsSettled.status === "rejected") {
      console.error(
        "Errore nel caricamento di airports:",
        airportsSettled.reason,
      );
    } else {
      const airports = airportsSettled.value;
      data.airport = airports[0]?.name ?? null;
    }

    return data;
  } catch (error) {
    throw new Error(`Errore nel caricamento di una delle API: ${error}`);
  }
}

(async () => {
  try {
    const data = await getDashboardData("london");
    console.log(`Dashboard data:`, data);
    let message = ``;
    if (data.city != null && data.country != null) {
      message += `${data.city} is in ${data.country}.\n`;
    }
    if (data.temperature != null && data.weather != null) {
      message += `Today there are ${data.temperature} degrees and the weather is ${data.weather}.\n`;
    }
    if (data.airport != null) {
      message += `The main airport is ${data.airport}.\n`;
    }
    console.log(message);
  } catch (error) {
    console.error(error);
  }
})();
