// utils/api.js
export const fetchHolidays = async (schoolYear) => {
    try {
      const response = await fetch(
        `https://opendata.rijksoverheid.nl/v1/sources/rijksoverheid/infotypes/schoolholidays/schoolyear/${schoolYear}?output=json`
      );
      const data = await response.json();
  
      if (data && data.content && data.content.length > 0) {
        return data.content[0].vacations; // lijst met vakanties
      } else {
        console.warn("Geen vakantiedata gevonden voor schooljaar:", schoolYear);
        return [];
      }
    } catch (error) {
      console.error("Fout bij ophalen vakanties:", error);
      return [];
    }
  };
  