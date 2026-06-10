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
        REPORTS_DIR  = 'reports'
        K6_PATH      = 'C:\\Program Files\\k6\\k6.exe'
    }

    stages {

        stage('Checkout') {
            steps {
                checkout scm
                echo "Environment: ${params.ENV} | Scenario: ${params.SCENARIO}"
            }
        }

        stage('Verify K6') {
            steps {
                script {
                    def result = bat(
                        returnStdout: true,
                        script: '"C:\\Program Files\\k6\\k6.exe" version'
                    )
                    echo result.trim()
                }
            }
        }

        stage('Create Reports Dir') {
            steps {
                script {
                    bat 'if not exist reports mkdir reports'
                }
            }
        }

        stage('Validate Scripts') {
            steps {
                script {
                    bat "\"C:\\Program Files\\k6\\k6.exe\" run --dry-run --env ENV=${params.ENV} scenarios\\${params.SCENARIO}.js"
                }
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
                            bat "\"C:\\Program Files\\k6\\k6.exe\" run --env ENV=${params.ENV} --out json=reports\\results-${params.ENV}-${scenario}.json scenarios\\${scenario}.js"
                        }
                    } else {
                        bat "\"C:\\Program Files\\k6\\k6.exe\" run --env ENV=${params.ENV} --out json=reports\\results-${params.ENV}-${params.SCENARIO}.json scenarios\\${params.SCENARIO}.js"
                    }
                }
            }
        }

        stage('Archive Results') {
            steps {
                archiveArtifacts(
                    artifacts:         'reports/*.json,reports/*.html',
                    allowEmptyArchive: true
                )
                echo 'Results archived'
            }
        }
    }

    post {
        success {
            echo "PASSED | ENV: ${params.ENV} | SCENARIO: ${params.SCENARIO} | All thresholds met"
        }
        failure {
            echo "FAILED | ENV: ${params.ENV} | SCENARIO: ${params.SCENARIO} | Check console output"
        }
        always {
            cleanWs()
        }
    }
}
