"""Read-only production smoke check. No customer data, credentials or order writes."""
from concurrent.futures import ThreadPoolExecutor
import json
import sys
import time
from urllib.request import Request, urlopen

ROUTES = ("https://govita.uz/uz", "https://www.govita.uz/ru", "https://www.govita.uz/uz/cart",
          "https://www.govita.uz/uz/payment", "https://www.govita.uz/api/health")


def probe(url):
    start = time.monotonic()
    try:
        request = Request(url, headers={"User-Agent": "Govita-Availability/1.0", "Cache-Control": "no-cache"})
        with urlopen(request, timeout=10) as response:
            if response.status != 200 or not response.url.startswith(("https://govita.uz/", "https://www.govita.uz/")):
                return "unexpected response"
            body = response.read(2_000_000)
            if url.endswith("/api/health"):
                status = json.loads(body)
                if status.get("ok") is not True or status.get("database") != "up":
                    return "database unavailable"
                if status.get("degraded") is not False:
                    return "fallback catalogue"
                if (status.get("worker") or {}).get("state") != "ok":
                    return "worker not healthy"
            elif b'<main' not in body or b'NEXT_HTTP_ERROR_FALLBACK;404' in body:
                return "storefront unavailable"
    except Exception as error:
        return f"HTTP {error.code}" if hasattr(error, "code") else type(error).__name__
    return None if time.monotonic() - start < 15 else "response over 15s"


def main():
    pending = list(ROUTES)
    with ThreadPoolExecutor(max_workers=3) as pool:
        for attempt in range(3):
            if attempt:
                time.sleep(10)
            failed = []
            for url, error in zip(pending, pool.map(probe, pending)):
                print(f"{attempt + 1} {url} {error or 'OK'}", flush=True)
                if error:
                    failed.append(url)
            pending = failed
            if not pending:
                return 0
    return 1


if __name__ == "__main__":
    sys.exit(main())
