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
        // Full path to cmd.exe — fixes "cmd is not recognized" on Windows Jenkins service
        CMD = 'C:\\Windows\\System32\\cmd.exe'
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
                bat label: 'Check K6', script: 'C:\\Windows\\System32\\cmd.exe /c k6 version'
            }
        }

        stage('Create Reports Dir') {
            steps {
                bat label: 'Create reports folder', script: 'C:\\Windows\\System32\\cmd.exe /c if not exist reports mkdir reports'
            }
        }

        stage('Validate Scripts') {
            steps {
                bat label: 'Dry run validation', script: "C:\\Windows\\System32\\cmd.exe /c k6 run --dry-run --env ENV=${params.ENV} scenarios/${params.SCENARIO}.js"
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
                            bat label: "Run ${scenario}", script: "C:\\Windows\\System32\\cmd.exe /c k6 run --env ENV=${params.ENV} --out json=reports/results-${params.ENV}-${scenario}.json scenarios/${scenario}.js"
                        }
                    } else {
                        bat label: "Run ${params.SCENARIO}", script: "C:\\Windows\\System32\\cmd.exe /c k6 run --env ENV=${params.ENV} --out json=reports/results-${params.ENV}-${params.SCENARIO}.json scenarios/${params.SCENARIO}.js"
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
