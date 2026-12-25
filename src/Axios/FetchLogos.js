/**
 * Fetch all teams for a given competition (league) and return a map: team name -> logo URL
 * @param {string} competitionCode - e.g., "PL" for Premier League
 * @param {string} apiKey - never write it in the code: this repository is public
 * @returns {Promise<Object>} - { "Team Name": "logo URL", ... }
 */
export async function fetchTeamLogos(competitionCode, apiKey) {
  const url = `https://api.football-data.org/v4/competitions/${competitionCode}/teams`;

  try {
    const response = await fetch(url, {
      headers: { "X-Auth-Token": apiKey }
    });

    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }

    const data = await response.json();
    const teamLogos = {};

    data.teams.forEach(team => {
      teamLogos[team.name] = team.crest;
    });

    return teamLogos;
  } catch (err) {
    console.error("Error fetching team logos:", err);
    return {};
  }
}