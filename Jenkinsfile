pipeline {
    agent any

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
            description:  'Run load, stress and spike scenarios sequentially'
        )
    }

    environment {
        REPORTS_DIR = 'reports'
    }

    stages {

        stage('Checkout') {
            steps {
                checkout scm
                echo "Branch: ${env.BRANCH_NAME ?: 'local'}"
                echo "Environment: ${params.ENV} | Scenario: ${params.SCENARIO}"
            }
        }

        stage('Verify K6') {
            steps {
                // Just verify k6 is available — no bash command substitution
                sh 'k6 version'
            }
        }

        stage('Validate Scripts') {
            steps {
                sh 'mkdir -p ${REPORTS_DIR}'
                sh "k6 run --dry-run --env ENV=${params.ENV} scenarios/${params.SCENARIO}.js"
                echo 'Script validation passed'
            }
        }

        stage('Run Performance Tests') {
            steps {
                script {
                    if (params.RUN_ALL) {
                        def scenarios = ['load', 'stress', 'spike']
                        for (def scenario in scenarios) {
                            echo "Running scenario: ${scenario}"
                            sh "k6 run --env ENV=${params.ENV} --out json=${REPORTS_DIR}/results-${params.ENV}-${scenario}.json scenarios/${scenario}.js"
                        }
                    } else {
                        sh "k6 run --env ENV=${params.ENV} --out json=${REPORTS_DIR}/results-${params.ENV}-${params.SCENARIO}.json scenarios/${params.SCENARIO}.js"
                    }
                }
            }
        }

        stage('Archive Results') {
            steps {
                archiveArtifacts(
                    artifacts:         'reports/*.json',
                    allowEmptyArchive: true
                )
                echo 'Results archived'
            }
        }
    }

    post {
        success {
            echo "PERFORMANCE TESTS PASSED | ENV: ${params.ENV} | SCENARIO: ${params.SCENARIO} | All thresholds met"
        }
        failure {
            echo "PERFORMANCE TESTS FAILED | ENV: ${params.ENV} | SCENARIO: ${params.SCENARIO} | Check console output for details"
        }
        always {
            cleanWs()
        }
    }
}
