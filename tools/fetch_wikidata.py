"""
Collects the facts for the questions of DefiKoura from Wikidata.

    python tools/fetch_wikidata.py

It needs Python 3.8 or newer and nothing to install. It writes one file:
tools/defikoura-wikidata.json.gz

It can be stopped (Ctrl + C) and started again: what is already collected is kept in
tools/.wikidata-cache and is not asked again.
"""
import gzip
import hashlib
import json
import os
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
CACHE = os.path.join(HERE, ".wikidata-cache")
OUTPUT = os.path.join(HERE, "defikoura-wikidata.json.gz")

# The query service is moving to new addresses: to be changed here before July 2027
ENDPOINT = os.environ.get("WIKIDATA_ENDPOINT", "https://query.wikidata.org/sparql")

# Wikidata wants to know who is asking, and how to reach them
USER_AGENT = (
    "DefiKouraBot/1.0 (https://github.com/BenAliGhassen/DefiKoura) "
    "Python-urllib/%d.%d" % sys.version_info[:2]
)

PAUSE = float(os.environ.get("WIKIDATA_PAUSE", "2"))  # seconds between two questions, to be polite
TRIES = 5

# Fame: number of Wikipedia pages (all languages) about the player
FAME = 45
FAME_TUNISIA = 12
FIRST_BIRTH_YEAR, LAST_BIRTH_YEAR = 1900, 2010
BATCH = 60

# The label of each competition is collected too, so that a wrong number is easy to see
COMPETITIONS = {
    "Q19317": "FIFA World Cup",
    "Q18756": "UEFA Champions League",
    "Q9448": "Premier League",
    "Q324867": "La Liga",
    "Q15804": "Serie A",
    "Q82595": "Bundesliga",
    "Q13394": "Ligue 1",
}


class Failed(Exception):
    """A question that Wikidata did not answer."""


def ask(query):
    """Sends one query. Returns a list of {name: value}. The answer is kept on the disk."""
    path = os.path.join(CACHE, hashlib.sha1(query.encode("utf-8")).hexdigest() + ".json")
    if os.path.exists(path):
        with open(path, encoding="utf-8") as file:
            return json.load(file)

    request = urllib.request.Request(
        ENDPOINT,
        data=urllib.parse.urlencode({"query": query}).encode("utf-8"),
        headers={"User-Agent": USER_AGENT, "Accept": "application/sparql-results+json",
                 "Accept-Encoding": "gzip"},
    )
    problem = None
    for attempt in range(1, TRIES + 1):
        wait = 5 * attempt
        try:
            with urllib.request.urlopen(request, timeout=90) as response:
                body = response.read()
                if response.headers.get("Content-Encoding") == "gzip":
                    body = gzip.decompress(body)
                data = json.loads(body.decode("utf-8"))
            break
        except urllib.error.HTTPError as error:
            problem = "HTTP %d" % error.code
            if error.code in (400, 403):  # asking again would change nothing
                text = error.read().decode("utf-8", "replace")[:300]
                raise Failed("%s: %s" % (problem, text))
            retry = error.headers.get("Retry-After", "")
            if retry.isdigit():
                wait = int(retry) + 1
        except (OSError, ValueError, EOFError) as error:  # no internet, time out, answer cut in the middle
            problem = str(error) or type(error).__name__
        if attempt < TRIES:
            print("   %s, trying again in %d s" % (problem, wait))
            time.sleep(wait)
    else:
        raise Failed(problem)

    rows = [
        {name: short(cell["value"]) for name, cell in row.items()}
        for row in data["results"]["bindings"]
    ]
    temporary = path + ".tmp"
    with open(temporary, "w", encoding="utf-8") as file:
        json.dump(rows, file, ensure_ascii=False)
    os.replace(temporary, path)
    time.sleep(PAUSE)
    return rows


def short(value):
    """http://www.wikidata.org/entity/Q615 -> Q615"""
    for start in ("http://www.wikidata.org/entity/", "http://www.wikidata.org/prop/direct/",
                  "http://wikiba.se/ontology#"):
        if value.startswith(start):
            return value[len(start):]
    return value


def groups(items, size):
    items = sorted(items)
    for start in range(0, len(items), size):
        yield items[start:start + size]


def values(ids):
    return " ".join("wd:" + item for item in ids)


failures = []


def step(title, queries):
    """Runs a list of queries and shows the progress. A failure does not stop the others."""
    queries = list(queries)
    rows = []
    for number, query in enumerate(queries, 1):
        try:
            rows += ask(query)
        except Failed as error:
            failures.append("%s (%d/%d): %s" % (title, number, len(queries), error))
            print("   failed: %s" % error)
        if number % 10 == 0 or number == len(queries):
            print("%s: %d/%d, %d rows" % (title, number, len(queries), len(rows)), flush=True)
    return rows


# --- The queries ---

def famous_players(year):
    return """SELECT DISTINCT ?item ?fame WHERE {
  ?item wdt:P106 wd:Q937857 ; wdt:P569 ?birth ; wikibase:sitelinks ?fame .
  FILTER(?fame >= %d)
  FILTER(?birth >= "%d-01-01T00:00:00Z"^^xsd:dateTime && ?birth < "%d-01-01T00:00:00Z"^^xsd:dateTime)
}""" % (FAME, year, year + 1)


TUNISIAN_PLAYERS = """SELECT DISTINCT ?item ?fame WHERE {
  ?item wdt:P27 wd:Q948 ; wdt:P106 wd:Q937857 ; wikibase:sitelinks ?fame .
  FILTER(?fame >= %d)
}""" % FAME_TUNISIA


def careers(ids):
    # precision: 9 = only the year is known, 10 = the month, 11 = the day
    return """SELECT ?item ?club ?rank ?start ?startPrecision ?end ?endPrecision ?deal WHERE {
  VALUES ?item { %s }
  ?item p:P54 ?s .
  ?s ps:P54 ?club ; wikibase:rank ?rank .
  FILTER(?rank != wikibase:DeprecatedRank)
  OPTIONAL { ?s pqv:P580 ?a . ?a wikibase:timeValue ?start ; wikibase:timePrecision ?startPrecision . }
  OPTIONAL { ?s pqv:P582 ?b . ?b wikibase:timeValue ?end ; wikibase:timePrecision ?endPrecision . }
  OPTIONAL { ?s pq:P1642 ?deal . }
}""" % values(ids)


def facts(ids, properties):
    return """SELECT ?item ?property ?value WHERE {
  VALUES ?item { %s }
  VALUES ?property { %s }
  ?item ?property ?value .
}""" % (values(ids), " ".join("wdt:" + name for name in properties))


COUNTRIES = """SELECT ?item ?property ?value WHERE {
  ?item wdt:P31 wd:Q3624078 .
  FILTER NOT EXISTS { ?item wdt:P576 ?dissolved . }
  VALUES ?property { wdt:P36 wdt:P30 wdt:P47 wdt:P38 wdt:P37 wdt:P1082 }
  ?item ?property ?value .
}"""


def winners(competition):
    return """SELECT ?season ?winner ?when WHERE {
  ?season wdt:P3450 wd:%s ; wdt:P1346 ?winner .
  OPTIONAL { ?season wdt:P580 ?a . }
  OPTIONAL { ?season wdt:P585 ?b . }
  BIND(COALESCE(?a, ?b) AS ?when)
}""" % competition


def labels(ids):
    return """SELECT ?item ?text (LANG(?text) AS ?lang) WHERE {
  VALUES ?item { %s }
  ?item rdfs:label ?text .
  FILTER(LANG(?text) IN ("fr", "ar", "en", "mul"))
}""" % values(ids)


def other_names(ids):
    return """SELECT ?item ?text (LANG(?text) AS ?lang) WHERE {
  VALUES ?item { %s }
  ?item skos:altLabel ?text .
  FILTER(LANG(?text) IN ("fr", "ar", "en", "mul"))
}""" % values(ids)


def is_id(text):
    return text[:1] == "Q" and text[1:].isdigit()


def main():
    os.makedirs(CACHE, exist_ok=True)
    print("Collecting from %s" % ENDPOINT)

    try:
        ask("SELECT ?x WHERE { VALUES ?x { wd:Q615 } }")
    except Failed as error:
        print("Wikidata does not answer (%s)." % error)
        print("Check your internet connection. If it says 403, send this message to Claude.")
        return 1

    players = step("Famous players", [famous_players(year) for year in range(FIRST_BIRTH_YEAR, LAST_BIRTH_YEAR + 1)])
    players += step("Tunisian players", [TUNISIAN_PLAYERS])
    fame = {row["item"]: int(row["fame"]) for row in players}
    print("%d players" % len(fame))

    career = step("Careers", [careers(ids) for ids in groups(fame, BATCH)])
    clubs = {row["club"] for row in career if is_id(row["club"])}

    # Sex, nationality, position, country of birth
    about_players = step("About the players", [
        facts(ids, ["P21", "P27", "P413", "P569"]) for ids in groups(fame, BATCH)])
    # What it is (club, national team, reserve team...), country, home ground
    about_clubs = step("About the clubs", [
        facts(ids, ["P31", "P17", "P115"]) for ids in groups(clubs, BATCH)])
    countries = step("Countries", [COUNTRIES])
    trophies = []
    for competition in COMPETITIONS:
        for row in step("Winners of %s" % COMPETITIONS[competition], [winners(competition)]):
            trophies.append(dict(row, competition=competition))

    ids = set(fame) | clubs | set(COMPETITIONS)
    for rows in (about_players, about_clubs, countries, trophies):
        for row in rows:
            ids.update(value for value in row.values() if is_id(value))
    names = step("Names", [labels(part) for part in groups(ids, 150)])
    nicknames = step("Other names", [other_names(part) for part in groups(set(fame) | clubs, 100)])

    result = {
        "date": time.strftime("%Y-%m-%d"),
        "source": "Wikidata (CC0)",
        "fame": fame,
        "careers": career,
        "players": about_players,
        "clubs": about_clubs,
        "countries": countries,
        "trophies": trophies,
        "names": names,
        "nicknames": nicknames,
        "failures": failures,
    }
    with gzip.open(OUTPUT, "wt", encoding="utf-8") as file:
        json.dump(result, file, ensure_ascii=False, separators=(",", ":"))

    print("")
    if failures:
        print("%d questions failed. Run the script again: only those will be asked." % len(failures))
    else:
        print("Everything was collected.")
    print("File to send to Claude: %s (%.1f MB)" % (OUTPUT, os.path.getsize(OUTPUT) / 1e6))
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except KeyboardInterrupt:
        print("\nStopped. Run the script again to continue.")
        sys.exit(1)
