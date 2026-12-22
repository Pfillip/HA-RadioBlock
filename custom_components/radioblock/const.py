"""Constants for the RadioBlock integration."""

DOMAIN = "radioblock"

CONF_API_KEY = "api_key"
DEFAULT_PORT = 8080

SCAN_INTERVAL_STATIONS = 5      # seconds: live state of all stations in one request
SCAN_INTERVAL_SUMMARY = 60      # seconds: today's numbers (heavier on the server)

CARD_URL = "/radioblock_static/radioblock-cards.js"

STATES = ["starting", "buffering", "playing", "underrun"]

RATING_OPTIONS = ["good", "okay", "bad", "none"]
RATING_TO_API = {"good": 1, "okay": 0, "bad": -1, "none": None}
API_TO_RATING = {1: "good", 0: "okay", -1: "bad", None: "none"}
