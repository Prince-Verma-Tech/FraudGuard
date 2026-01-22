import subprocess
import time
import os
import signal
import sys
import webbrowser

def start_backend():
    print("[INFO] Starting Backend Server...")
    # Run from backend directory so app imports work
    return subprocess.Popen(
        [sys.executable, "run.py"],
        cwd=os.path.join(os.getcwd(), "backend"),
        shell=True
    )

def start_frontend():
    print("[INFO] Starting Frontend Server...")
    return subprocess.Popen(
        ["npm", "start"], 
        cwd=os.path.join(os.getcwd(), "frontend"), 
        shell=True
    )

def main():
    print("==================================================")
    print("   AI-Powered Fraud Detection System - Unified Runner")
    print("==================================================")
    
    backend_process = start_backend()
    frontend_process = start_frontend()

    print("\n[INFO] Services are starting...")
    print("Backend:  http://localhost:8000")
    print("Frontend: http://localhost:3000")
    print("\n[Press Ctrl+C to Stop]")

    try:
        # Keep main thread alive
        while True:
            time.sleep(1)
    except KeyboardInterrupt:
        print("\n[INFO] Shutting down services...")
        # On Windows, shell=True subprocesses are hard to kill directly. 
        # taskkill is cleaner.
        subprocess.call(["taskkill", "/F", "/T", "/PID", str(backend_process.pid)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        subprocess.call(["taskkill", "/F", "/T", "/PID", str(frontend_process.pid)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        
        # Also kill by image name to be sure (dev servers spawn children)
        subprocess.call(["taskkill", "/F", "/IM", "python.exe"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        subprocess.call(["taskkill", "/F", "/IM", "node.exe"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        
        print("Done.")

if __name__ == "__main__":
    main()
