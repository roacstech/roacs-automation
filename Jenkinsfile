pipeline {
    agent any

    environment {
        TEST_ENV = "${params.TEST_ENV ?: 'staging'}"
        BUILD_NUMBER = "${env.BUILD_NUMBER}"
        BUILD_URL = "${env.BUILD_URL}"
        START_APPIUM_SERVICE = 'true'
    }

    parameters {
        choice(name: 'PLATFORM', choices: ['android', 'ios'], description: 'Target mobile platform')
        choice(name: 'SUITE', choices: ['smoke', 'regression', 'full'], description: 'Test suite to run')
        choice(name: 'TEST_ENV', choices: ['development', 'qa', 'staging', 'production'], description: 'Target environment')
    }

    stages {
        stage('Install Dependencies') {
            steps {
                sh 'npm ci'
            }
        }

        stage('Run Mobile Automation Tests') {
            steps {
                script {
                    def cmd = "npm run test:${params.PLATFORM}"
                    if (params.SUITE == 'smoke') {
                        cmd = "npm run test:smoke:${params.PLATFORM}"
                    } else if (params.SUITE == 'regression') {
                        cmd = "npm run test:regression:${params.PLATFORM}"
                    }
                    sh "${cmd}"
                }
            }
        }
    }

    post {
        always {
            sh 'npm run allure:generate || true'
            archiveArtifacts artifacts: 'reports/**, screenshots/**, logs/**', allowEmptyArchive: true
        }
    }
}
