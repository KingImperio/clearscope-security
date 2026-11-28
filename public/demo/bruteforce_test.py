import time, json, urllib.request, urllib.error

TARGET = "https://fintserver.onrender.com/api/v1/login"
FAKE = "bruteforce-demo-not-a-real-account@example.com"

def attempt(pw):
    body = json.dumps({"identifier": FAKE, "password": pw}).encode()
    req = urllib.request.Request(TARGET, data=body, method="POST",
        headers={"Content-Type": "application/json", "Origin": "https://www.fintrage.com.ng"})
    t0 = time.time()
    try:
        with urllib.request.urlopen(req, timeout=15) as r:
            code = r.status; hdrs = dict(r.headers); data = r.read().decode()
    except urllib.error.HTTPError as e:
        code = e.code; hdrs = dict(e.headers); data = e.read().decode()
    except Exception as e:
        code = -1; hdrs = {}; data = str(e)
    return code, hdrs, data, time.time() - t0

N = 40
print(f"Firing {N} rapid login attempts at a FAKE account...\n")
codes = {}
lat = []
blocked_at = None
for i in range(1, N+1):
    code, hdrs, data, dt = attempt(f"wrongpass{i}")
    lat.append(dt)
    codes[code] = codes.get(code, 0) + 1
    rl = {k:v for k,v in hdrs.items() if 'rate' in k.lower() or 'retry' in k.lower()}
    if code == 429 or rl:
        blocked_at = i
        print(f"  attempt {i}: HTTP {code}  RATE-LIMIT HEADERS: {rl}")
    elif i % 10 == 0:
        print(f"  attempt {i}: HTTP {code}  ({dt*1000:.0f} ms)")

total = sum(lat)
print(f"\n--- RESULTS ---")
print(f"Attempts: {N}")
print(f"Status codes: {codes}")
print(f"Total time: {total:.2f}s  |  Avg latency: {total/N*1000:.0f} ms  |  Throughput: {N/total:.2f} req/s")
print(f"Blocked at: {blocked_at if blocked_at else 'NEVER — no rate limit, no lockout'}")

# Extrapolate
rps = N/total
per_min = rps*60; per_hour = rps*3600; per_day = rps*86400
print(f"\n--- EXTRAPOLATED ATTACK CAPACITY ---")
print(f"{per_min:,.0f} attempts/min  |  {per_hour:,.0f}/hour  |  {per_day:,.0f}/day")

def human(seconds):
    if seconds < 60: return f"{seconds:.1f} seconds"
    if seconds < 3600: return f"{seconds/60:.1f} minutes"
    if seconds < 86400: return f"{seconds/3600:.1f} hours"
    if seconds < 31536000: return f"{seconds/86400:.1f} days"
    return f"{seconds/31536000:.1f} years"

print(f"\n--- TIME TO CRACK (at {rps:.1f} req/s, single IP) ---")
spaces = {
    "6-digit PIN (1,000,000)": 10**6,
    "Common password list (10,000)": 10**4,
    "8-char lowercase (208 billion)": 26**8,
    "8-char alphanumeric (2.8 trillion)": 62**8,
}
for label, n in spaces.items():
    avg = n/2  # average half the space
    print(f"  {label}: {human(avg/rps)} (avg), {human(n/rps)} (worst case)")

print(f"\nNOTE: A distributed botnet scales this linearly. 100 IPs = 100x faster.")
