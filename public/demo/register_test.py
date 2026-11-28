import json, time, urllib.request, urllib.error, random

API = "https://fintserver.onrender.com/api/v1"
ORIGIN = "https://www.fintrage.com.ng"
TS = int(time.time())
EMAIL = f"qa-audit-{TS}@example.com"
PHONE = "+23490" + str(TS)[-8:]
PASSWORD = "Fintrage2024"

def post(path, payload):
    body = json.dumps(payload).encode()
    req = urllib.request.Request(f"{API}/{path}", data=body, method="POST",
        headers={"Content-Type": "application/json", "Origin": ORIGIN})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return r.status, r.read().decode()
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode()
    except Exception as e:
        return -1, str(e)

payload = {
    "fullName": "QA Audit Test Account",
    "email": EMAIL,
    "gender": "Male",
    "natureOfWork": "employed",
    "placeOfWork": "QA Audit",
    "dateOfBirth": "01/01/1990",
    "phoneNumber": PHONE,
    "address": "1 QA Street",
    "city": "Lagos",
    "state": "Lagos",
    "country": "Nigeria",
    "postalCode": "100001",
    "password": PASSWORD,
    "bvn": "00000000000",
}

print("=== REGISTRATION ATTEMPT ===")
print("email:", EMAIL, "| phone:", PHONE, "| password:", PASSWORD)
code, resp = post("registration", payload)
print("HTTP", code)
print(resp[:800])

with open("/tmp/opencode/demo/test_account.json", "w") as f:
    json.dump({"email": EMAIL, "phone": PHONE, "password": PASSWORD, "ts": TS}, f)
print("\nsaved to test_account.json")

print("\n=== LOGIN ATTEMPT (correct password) ===")
code, resp = post("login", {"identifier": EMAIL, "password": PASSWORD})
print("HTTP", code)
print(resp[:800])
