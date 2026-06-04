# K6 Performance Testing Framework

## Folder Structure

```
k6-framework/
├── config/
│   ├── dev.json          ← loose thresholds, dev base URL
│   ├── staging.json      ← tighter thresholds, staging base URL
│   └── prod.json         ← strictest thresholds, prod base URL
├── data/
│   ├── users.csv         ← test user credentials
│   └── payloads.json     ← request body templates
├── helpers/
│   ├── env.js            ← reads ENV var, loads correct config
│   ├── http.helper.js    ← reusable GET/POST/PUT/DELETE wrappers
│   ├── auth.helper.js    ← login and token management
│   └── checks.helper.js  ← reusable check bundles
├── scenarios/
│   ├── load.js           ← normal traffic ramp up/hold/down
│   ├── stress.js         ← aggressive ramp to find breaking point
│   ├── spike.js          ← sudden traffic burst
│   └── soak.js           ← sustained load for hours
├── tests/
│   ├── login.test.js     ← auth flow test
│   ├── posts.test.js     ← CRUD operations test
│   └── search.test.js    ← search and filter test
├── reports/              ← JSON results output (gitignored)
├── Jenkinsfile           ← CI/CD pipeline definition
├── run.sh                ← local runner (Mac/Linux)
└── run.bat               ← local runner (Windows)
```

---

## Running Locally

**Windows:**
```bat
run.bat dev load
run.bat staging stress
run.bat prod spike
```

**Mac / Linux:**
```bash
chmod +x run.sh
./run.sh dev load
./run.sh staging stress
./run.sh prod spike
```

**Direct k6 command:**
```bash
k6 run --env ENV=staging scenarios/load.js
k6 run --env ENV=dev scenarios/stress.js
```

---

## Jenkins Setup — Step by Step

### STEP 1 — Install Jenkins

**Option A: Docker (recommended — no install needed)**
```bash
docker run -d \
  --name jenkins \
  -p 8080:8080 \
  -v jenkins_home:/var/jenkins_home \
  jenkins/jenkins:lts
```
Open http://localhost:8080

**Option B: Direct install on Ubuntu**
```bash
sudo apt update
sudo apt install -y openjdk-17-jdk
curl -fsSL https://pkg.jenkins.io/debian/jenkins.io-2023.key | sudo tee \
  /usr/share/keyrings/jenkins-keyring.asc > /dev/null
echo deb [signed-by=/usr/share/keyrings/jenkins-keyring.asc] \
  https://pkg.jenkins.io/debian binary/ | sudo tee \
  /etc/apt/sources.list.d/jenkins.list > /dev/null
sudo apt-get update
sudo apt-get install -y jenkins
sudo systemctl start jenkins
```
Open http://localhost:8080

---

### STEP 2 — Unlock Jenkins

```bash
# Get the initial admin password
sudo cat /var/lib/jenkins/secrets/initialAdminPassword
# OR for Docker:
docker exec jenkins cat /var/jenkins_home/secrets/initialAdminPassword
```

Paste it into the browser when prompted.

---

### STEP 3 — Install Plugins

When Jenkins asks "Install suggested plugins" → click **Install suggested plugins**.

After that, install one more plugin:
1. Go to **Manage Jenkins → Plugins → Available plugins**
2. Search for **Pipeline** → install (usually already installed)
3. Search for **Git** → install (usually already installed)

---

### STEP 4 — Install K6 on the Jenkins Agent

Jenkins runs builds on agents (could be the same machine). K6 must be installed there.

```bash
# SSH into the Jenkins agent machine, then:
sudo gpg --no-default-keyring \
  --keyring /usr/share/keyrings/k6-archive-keyring.gpg \
  --keyserver hkp://keyserver.ubuntu.com:80 \
  --recv-keys C5AD17C747E3415A3642D57D77C6C491D6AC1D69

echo "deb [signed-by=/usr/share/keyrings/k6-archive-keyring.gpg] \
  https://dl.k6.io/deb stable main" \
  | sudo tee /etc/apt/sources.list.d/k6.list

sudo apt-get update && sudo apt-get install -y k6
k6 version  # verify
```

The Jenkinsfile also handles this automatically in the "Install K6" stage if k6 is missing.

---

### STEP 5 — Push your framework to GitHub

```bash
cd k6-framework
git init
git add .
git commit -m "Initial K6 framework"
git remote add origin https://github.com/YOUR_USERNAME/k6-framework.git
git push -u origin main
```

---

### STEP 6 — Create the Pipeline Job in Jenkins

1. Click **New Item**
2. Enter name: `k6-performance-tests`
3. Select **Pipeline** → click **OK**
4. In the job config:
   - Scroll to **Pipeline** section
   - Definition: **Pipeline script from SCM**
   - SCM: **Git**
   - Repository URL: `https://github.com/YOUR_USERNAME/k6-framework.git`
   - Branch: `*/main`
   - Script Path: `Jenkinsfile`
5. Click **Save**

---

### STEP 7 — Run the Pipeline

1. Click **Build with Parameters**
2. Select:
   - **ENV**: `staging`
   - **SCENARIO**: `load`
   - **RUN_ALL**: unchecked
3. Click **Build**
4. Click the build number → **Console Output** to watch live

---

### STEP 8 — What the Pipeline Does

```
Checkout        → pulls latest code from GitHub
Install K6      → installs K6 if not already on agent
Validate        → dry-run to catch syntax errors before real execution
Run Tests       → executes chosen scenario against chosen environment
Archive Results → saves JSON results as build artifacts
Post            → prints PASSED or FAILED with clear message
```

**Exit codes Jenkins sees:**
```
0   → build GREEN  — all thresholds passed
99  → build RED    — thresholds breached (deployment blocked)
1   → build RED    — script error (fix the test)
```

---

### STEP 9 — Trigger on Every Git Push (optional)

In the job config:
1. Scroll to **Build Triggers**
2. Check **GitHub hook trigger for GITScm polling**
3. In GitHub repo → Settings → Webhooks → Add webhook
4. Payload URL: `http://YOUR_JENKINS_URL/github-webhook/`
5. Content type: `application/json`
6. Trigger: **Just the push event**

Now every `git push` automatically triggers the performance pipeline.

---

## Environment Thresholds Summary

| Environment | p95 Response | Error Rate | Checks Pass |
|---|---|---|---|
| dev | < 2000ms | < 5% | > 95% |
| staging | < 1000ms | < 1% | > 99% |
| prod | < 500ms | < 0.1% | > 99.9% |
