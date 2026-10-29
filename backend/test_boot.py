import subprocess
import time
import urllib.request
import urllib.error
import sys

def test_uvicorn():
    print("Starting uvicorn subprocess...", flush=True)
    proc = subprocess.Popen(
        [sys.executable, "-m", "uvicorn", "main:app", "--host", "127.0.0.1", "--port", "8000"],
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        text=True
    )
    
    booted = False
    for i in range(45):
        time.sleep(1)
        try:
            with urllib.request.urlopen("http://127.0.0.1:8000/health", timeout=2) as resp:
                if resp.status == 200:
                    data = resp.read().decode("utf-8")
                    print(f"Uvicorn responded in {i+1}s: {data}", flush=True)
                    booted = True
                    break
        except Exception:
            pass

    if booted:
        try:
            with urllib.request.urlopen("http://127.0.0.1:8000/docs", timeout=2) as resp:
                print(f"GET /docs status: {resp.status} ({len(resp.read())} bytes)", flush=True)
        except Exception as e:
            print(f"GET /docs error: {e}", flush=True)
            
        try:
            with urllib.request.urlopen("http://127.0.0.1:8000/companies", timeout=2) as resp:
                print(f"GET /companies status: {resp.status}: {resp.read().decode('utf-8')[:120]}...", flush=True)
        except Exception as e:
            print(f"GET /companies error: {e}", flush=True)
    else:
        print("Failed to reach server within 25s", flush=True)

    proc.terminate()
    try:
        out, _ = proc.communicate(timeout=5)
        print("=== UVICORN OUTPUT ===", flush=True)
        print(out, flush=True)
    except Exception:
        proc.kill()

if __name__ == "__main__":
    test_uvicorn()
