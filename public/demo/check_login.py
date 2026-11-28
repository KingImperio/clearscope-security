import json, urllib.request, urllib.error, base64

API = "https://fintserver.onrender.com/api/v1"
ORIGIN = "https://www.fintrage.com.ng"
acct = json.load(open("/tmp/opencode/demo/test_account.json"))
EMAIL, PASSWORD = acct["email"], acct["password"]

def post(path, payload):
    body = json.dumps(payload).encode()
    req = urllib.request.Request(f"{API}/{path}", data=body, method="POST",
        headers={"Content-Type": "application/json", "Origin": ORIGIN})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return r.status, dict(r.headers), r.read().decode()
    except urllib.error.HTTPError as e:
        return e.code, dict(e.headers), e.read().decode()
    except Exception as e:
        return -1, {}, str(e)

print("=== LOGIN (unactivated account) ===")
code, hdrs, resp = post("login", {"identifier": EMAIL, "password": PASSWORD})
print("HTTP", code)
print(resp[:600])
print("set-cookie:", hdrs.get("Set-Cookie", "(none)")[:200])

print("\n=== LOGIN via phone ===")
code, hdrs, resp = post("login", {"identifier": acct["phone"], "password": PASSWORD})
print("HTTP", code, resp[:300])
