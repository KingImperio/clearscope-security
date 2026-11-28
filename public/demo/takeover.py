import json, urllib.request, urllib.error, base64

API = "https://fintserver.onrender.com/api/v1"
ORIGIN = "https://www.fintrage.com.ng"
a = json.load(open("/tmp/opencode/demo/test_account2.json"))

def post(path, payload, cookie=None):
    body = json.dumps(payload).encode()
    h = {"Content-Type":"application/json","Origin":ORIGIN}
    if cookie: h["Cookie"]=cookie
    req = urllib.request.Request(f"{API}/{path}", data=body, method="POST", headers=h)
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return r.status, dict(r.headers), r.read().decode()
    except urllib.error.HTTPError as e:
        return e.code, dict(e.headers), e.read().decode()

def get(path, cookie=None):
    h={"Origin":ORIGIN}
    if cookie: h["Cookie"]=cookie
    req=urllib.request.Request(f"{API}/{path}", headers=h)
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return r.status, dict(r.headers), r.read().decode()
    except urllib.error.HTTPError as e:
        return e.code, dict(e.headers), e.read().decode()

# decode code from JWT
tok=a["token"]; pad=lambda s:s+"="*(-len(s)%4)
payload=json.loads(base64.urlsafe_b64decode(pad(tok.split(".")[1])))
code=payload["activationCode"]
print("Activation code recovered from token:", code)

print("\n=== ACTIVATE ===")
c,h,r=post("activate-user",{"activation_token":tok,"activation_code":code})
print("HTTP",c,r[:300])

print("\n=== LOGIN with recovered password ===")
pw=payload["user"]["password"]
c,h,r=post("login",{"identifier":a["email"],"password":pw})
print("HTTP",c,r[:400])
sc=h.get("Set-Cookie","")
print("Set-Cookie:", sc[:300])
cookie="; ".join(x.split(";")[0] for x in sc.split(", ")) if sc else ""

print("\n=== GET /me with session cookie ===")
c,h,r=get("me",cookie)
print("HTTP",c)
try:
    d=json.loads(r); print(json.dumps(d,indent=2)[:1500])
except: print(r[:500])

print("\n=== Is the uploaded ID document public? ===")
url=payload["user"]["idCard"]["url"]
print("URL:",url)
try:
    req=urllib.request.Request(url)
    with urllib.request.urlopen(req,timeout=20) as resp:
        print("HTTP",resp.status,"content-type:",resp.headers.get("Content-Type"),"bytes:",len(resp.read()))
except Exception as e:
    print("fetch failed:",e)
