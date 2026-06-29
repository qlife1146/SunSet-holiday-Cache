const fs = require("fs/promises");

const apiKey = process.env.CALENDARIFIC_API_KEY;
const country = "KR";
const years = [new Date().getFullYear(), new Date().getFullYear() + 1];

async function fetchYear(year) {
  const url = new URL("https://calendarific.com/api/v2/holidays");
  url.searchParams.set("api_key", apiKey);
  url.searchParams.set("country", country);
  url.searchParams.set("year", String(year));
  url.searchParams.set("type", "national");

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(
      `Calendarific failed: ${response.status} ${await response.text()}`,
    );
  }

  const json = await response.json();
  return json.response.holidays.map((item) => ({
    date: item.date.iso.slice(0, 10),
    title: item.name,
    type: item.type ?? [],
  }));
}

async function main() {
  await fs.mkdir(`holidays/${country}`, { recursive: true });

  for (const year of years) {
    const holidays = await fetchYear(year);
    await fs.writeFile(
      `holidays/${country}/${year}.json`,
      JSON.stringify(holidays, null, 2) + "\n",
    );
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
