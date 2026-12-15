import getpass
import json
import re
import urllib.request

site = input("Netlify site URL (https://...): ").strip().rstrip("/")
if not re.fullmatch(r"https://[A-Za-z0-9.-]+", site):
    raise SystemExit("Enter a valid HTTPS site origin.")
token = getpass.getpass("Telegram bot token (hidden): ").strip()
secret = getpass.getpass("Webhook secret from Netlify (hidden): ").strip()
if not re.fullmatch(r"[A-Za-z0-9_-]{16,256}", secret):
    raise SystemExit("Secret must be 16-256 letters, digits, underscore or hyphen.")
def call(method, data):
    req = urllib.request.Request("https://api.telegram.org/bot" + token + "/" + method,
        data=json.dumps(data).encode(), headers={"Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=30) as res:
            result = json.load(res)
        if not result.get("ok"):
            raise ValueError()
        return result["result"]
    except Exception:
        raise SystemExit("Telegram request failed. Check credentials and connectivity.") from None
url = site + "/.netlify/functions/telegram"
old = call("getWebhookInfo", {}).get("url", "")
if old and old != url:
    print("Another webhook is configured:", old)
    if input("Replace it? Type YES: ").strip() != "YES":
        raise SystemExit("Cancelled.")
call("setWebhook", {"url": url, "secret_token": secret, "allowed_updates": ["message"]})
print("Webhook configured. Send /start to your bot.")
