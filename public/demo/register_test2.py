import json, time, urllib.request, urllib.error, base64

API = "https://fintserver.onrender.com/api/v1"
ORIGIN = "https://www.fintrage.com.ng"
TS = int(time.time())
EMAIL = f"qa-audit-{TS}@example.com"
PHONE = "+23490" + str(TS)[-8:]
PASSWORD = "Fintrage2024"

PNG = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=="
ID = "data:image/png;base64," + PNG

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

base = {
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

for label, extra in [
    ("base64 data URL", {"idCard": ID}),
    ("plain URL", {"idCard": "https://example.com/id.png"}),
    ("short string", {"idCard": "test-id.png"}),
]:
    p = dict(base); p.update(extra)
    code, resp = post("registration", p)
    print(f"--- {label}: HTTP {code}")
    print(resp[:400])
    if code == 200 or code == 201:
        print("\nSUCCESS with", label)
        with open("/tmp/opencode/demo/test_account.json","w") as f:
            json.dump({"email":EMAIL,"phone":PHONE,"password":PASSWORD,"ts":TS},f)
        break
    print()
