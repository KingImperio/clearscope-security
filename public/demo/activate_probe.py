import json, base64, urllib.request, urllib.error

API = "https://fintserver.onrender.com/api/v1"
ORIGIN = "https://www.fintrage.com.ng"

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

# Re-register to capture a fresh token (same account may already exist now -> 409)
import time
TS=int(time.time())
EMAIL=f"qa-audit-{TS}@example.com"; PHONE="+23490"+str(TS)[-8:]; PW="Fintrage2024"
PNG="iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=="
p={"fullName":"QA Audit Test Account","email":EMAIL,"gender":"Male","natureOfWork":"employed",
   "placeOfWork":"QA Audit","dateOfBirth":"01/01/1990","phoneNumber":PHONE,"address":"1 QA Street",
   "city":"Lagos","state":"Lagos","country":"Nigeria","postalCode":"100001","password":PW,
   "bvn":"00000000000","idCard":"data:image/png;base64,"+PNG}
code,resp=post("registration",p)
print("register:",code)
d=json.loads(resp)
tok=d.get("activationToken","")
if tok:
    parts=tok.split(".")
    pad=lambda s:s+"="*(-len(s)%4)
    print("JWT payload:", json.dumps(json.loads(base64.urlsafe_b64decode(pad(parts[1]))), indent=2)[:1500])
    json.dump({"email":EMAIL,"phone":PHONE,"password":PW,"token":tok},open("/tmp/opencode/demo/test_account2.json","w"))
    print("\n=== activate with empty code ===")
    print(post("activate-user",{"activation_token":tok,"activation_code":""}))
    print("\n=== activate with 0000 ===")
    print(post("activate-user",{"activation_token":tok,"activation_code":"0000"}))
    print("\n=== activate without code field ===")
    print(post("activate-user",{"activation_token":tok}))
