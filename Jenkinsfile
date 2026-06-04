pipeline {
    agent any

    // ── Parameters — change environment and test type from Jenkins UI ──────────
    parameters {
        choice(
            name:        'ENV',
            choices:     ['dev', 'staging', 'prod'],
            description: 'Target environment to run tests against'
        )
        choice(
            name:        'SCENARIO',
            choices:     ['load', 'stress', 'spike', 'soak'],
            description: 'Which performance scenario to run'
        )
        booleanParam(
            name:         'RUN_ALL',
            defaultValue: false,
            description:  'Run all scenarios sequentially (overrides SCENARIO)'
        )
    }

    // ── Environment variables ──────────────────────────────────────────────────
    environment {
        K6_VERSION    = '0.56.0'
        REPORTS_DIR   = 'reports'
        RESULTS_FILE  = "${REPORTS_DIR}/results-${params.ENV}-${params.SCENARIO}.json"
    }

    stages {

        // ── Stage 1: Checkout code from Git ───────────────────────────────────
        stage('Checkout') {
            steps {
                checkout scm
                echo "Running K6 tests on branch: ${env.BRANCH_NAME}"
                echo "Environment: ${params.ENV} | Scenario: ${params.SCENARIO}"
            }
        }

        // ── Stage 2: Install K6 if not present ────────────────────────────────
        stage('Install K6') {
            steps {
                script {
                    def k6Installed = sh(
                        script: 'which k6 || command -v k6',
                        returnStatus: true
                    )
                    if (k6Installed != 0) {
                        echo 'K6 not found — installing...'
                        sh '''
                            sudo gpg --no-default-keyring \
                              --keyring /usr/share/keyrings/k6-archive-keyring.gpg \
                              --keyserver hkp://keyserver.ubuntu.com:80 \
                              --recv-keys C5AD17C747E3415A3642D57D77C6C491D6AC1D69

                            echo "deb [signed-by=/usr/share/keyrings/k6-archive-keyring.gpg] \
                              https://dl.k6.io/deb stable main" \
                              | sudo tee /etc/apt/sources.list.d/k6.list

                            sudo apt-get update -qq
                            sudo apt-get install -y k6
                        '''
                    } else {
                        echo "K6 already installed: $(k6 version)"
                    }
                }
            }
        }

        // ── Stage 3: Validate scripts (dry run) ───────────────────────────────
        stage('Validate Scripts') {
            steps {
                sh 'mkdir -p ${REPORTS_DIR}'
                // --dry-run parses the script without executing — catches syntax errors
                sh 'k6 run --dry-run --env ENV=${params.ENV} scenarios/${params.SCENARIO}.js'
                echo 'Script validation passed'
            }
        }

        // ── Stage 4: Run performance tests ────────────────────────────────────
        stage('Run Performance Tests') {
            steps {
                script {
                    if (params.RUN_ALL) {
                        // Run all scenarios one by one
                        ['load', 'stress', 'spike'].each { scenario ->
                            echo "Running scenario: ${scenario}"
                            sh """
                                k6 run \
                                  --env ENV=${params.ENV} \
                                  --out json=reports/results-${params.ENV}-${scenario}.json \
                                  scenarios/${scenario}.js
                            """
                        }
                    } else {
                        // Run single selected scenario
                        sh """
                            k6 run \
                              --env ENV=${params.ENV} \
                              --out json=${RESULTS_FILE} \
                              scenarios/${params.SCENARIO}.js
                        """
                    }
                }
            }
        }

        // ── Stage 5: Archive results ───────────────────────────────────────────
        stage('Archive Results') {
            steps {
                archiveArtifacts(
                    artifacts:     'reports/*.json',
                    allowEmptyArchive: true
                )
                echo 'Results archived'
            }
        }
    }

    // ── Post-build actions ─────────────────────────────────────────────────────
    post {
        success {
            echo """
            ✅ PERFORMANCE TESTS PASSED
            Environment : ${params.ENV}
            Scenario    : ${params.SCENARIO}
            All thresholds met — safe to proceed with deployment.
            """
        }
        failure {
            echo """
            ❌ PERFORMANCE TESTS FAILED
            Environment : ${params.ENV}
            Scenario    : ${params.SCENARIO}
            Thresholds breached or script error — deployment blocked.
            Check archived results in reports/ folder.
            """
        }
        always {
            // Clean workspace after run
            cleanWs()
        }
    }
}
