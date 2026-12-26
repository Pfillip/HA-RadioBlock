"""Constants for the RadioBlock integration."""

DOMAIN = "radioblock"

CONF_API_KEY = "api_key"
CONF_PLAY_ONLY = "play_only"   # speakers: play only, no state, no media player entities
DEFAULT_PORT = 8080

SCAN_INTERVAL_STATIONS = 5      # seconds: live state of all stations in one request
SCAN_INTERVAL_SUMMARY = 60      # seconds: today's numbers (heavier on the server)
SCAN_INTERVAL_PARTY = 5         # seconds: the party stream (asks nothing outside RadioBlock)
SCAN_INTERVAL_SPEAKERS = 30     # seconds: every look asks each speaker on the network; some stutter when asked often
SCAN_INTERVAL_SPEAKER_LIST = 600  # seconds: "play only" needs just the names, and RadioBlock asks no speaker for them
SCAN_INTERVAL_STATION_LIST = 30   # seconds: which stations are switched on (changes rarely; after a switch at once)

CARD_URL = "/radioblock_static/radioblock-cards.js"

STATES = ["starting", "intro", "buffering", "playing", "underrun"]

RATING_OPTIONS = ["good", "okay", "bad", "none"]
RATING_TO_API = {"good": 1, "okay": 0, "bad": -1, "none": None}
API_TO_RATING = {1: "good", 0: "okay", -1: "bad", None: "none"}

PARTY_CURVES = ["steady", "warmup", "peak", "chill"]
PARTY_MODES = ["full", "megamix"]
PARTY_SOURCE_ID = "party"       # the party stream, as the speakers list it among the stations
