pipeline {
    agent any

    options {
        timestamps()
        buildDiscarder(logRotator(numToKeepStr: '10'))
        disableConcurrentBuilds()
    }

    parameters {
        string(name: 'GIT_REPO', defaultValue: 'https://github.com/prem21kumars/icecream-frontend.git', description: 'Git repository URL')
        string(name: 'GIT_BRANCH', defaultValue: 'main', description: 'Git branch to deploy')
        choice(
            name: 'DEPLOY_MODE',
            choices: ['docker-local', 'docker-ssh'],
            description: 'docker-local: deploy on Jenkins host; docker-ssh: deploy to remote server via SSH'
        )
        string(name: 'REMOTE_HOST', defaultValue: '31.220.77.166', description: 'Remote server IP or hostname (for docker-ssh)')
        string(name: 'REMOTE_USER', defaultValue: 'root', description: 'SSH user on remote server')
        string(name: 'REMOTE_DIR', defaultValue: '/opt/icecream-frontend', description: 'Target directory on remote server')
        string(name: 'APP_PORT', defaultValue: '8004', description: 'Exposed Nginx HTTP port')

        // Frontend build-time environment variables
        string(name: 'VITE_USE_MOCK', defaultValue: 'false', description: 'Use mock data layer (true/false)')
        string(name: 'VITE_API_BASE_URL', defaultValue: 'http://31.220.77.166:8003/api', description: 'Backend REST API Base URL')
        string(name: 'VITE_APP_TITLE', defaultValue: 'Mountain Enterprises BMS', description: 'Application title')
    }

    environment {
        APP_NAME    = 'icecream-frontend'
        IMAGE_TAG   = "${env.BUILD_NUMBER}"
        SSH_CRED_ID = 'deploy-ssh-key' // Jenkins SSH Username with private key credential ID (for docker-ssh)
    }

    stages {
        stage('Checkout') {
            steps {
                git branch: params.GIT_BRANCH, url: params.GIT_REPO
            }
        }

        stage('Lint & Typecheck') {
            steps {
                sh '''
                    docker run --rm -v "$PWD:/app" -w /app node:20-alpine \
                    sh -c 'npm ci && npm run lint'
                '''
            }
        }

        stage('Build Docker Image') {
            steps {
                sh """
                    docker build \
                        --build-arg VITE_USE_MOCK="${params.VITE_USE_MOCK}" \
                        --build-arg VITE_API_BASE_URL="${params.VITE_API_BASE_URL}" \
                        --build-arg VITE_APP_TITLE="${params.VITE_APP_TITLE}" \
                        -t ${APP_NAME}:${IMAGE_TAG} \
                        -t ${APP_NAME}:latest .
                """
            }
        }

        stage('Generate .env') {
            steps {
                script {
                    writeFile file: '.env', text: """APP_PORT=${params.APP_PORT}
VITE_USE_MOCK=${params.VITE_USE_MOCK}
VITE_API_BASE_URL=${params.VITE_API_BASE_URL}
VITE_APP_TITLE=${params.VITE_APP_TITLE}
"""
                }
            }
        }

        stage('Deploy') {
            steps {
                script {
                    if (params.DEPLOY_MODE == 'docker-local') {
                        sh """
                            if docker compose version >/dev/null 2>&1; then
                                docker compose down --remove-orphans || true
                                docker compose up -d --build
                            elif command -v docker-compose >/dev/null 2>&1; then
                                docker-compose down --remove-orphans || true
                                docker-compose up -d --build
                            else
                                echo "Docker Compose not installed; deploying directly with docker CLI..."
                                docker network create icecream-net || true
                                docker rm -f icecream-frontend || true
                                docker run -d \
                                    --name icecream-frontend \
                                    --restart unless-stopped \
                                    --network icecream-net \
                                    -p ${params.APP_PORT}:80 \
                                    ${APP_NAME}:${IMAGE_TAG}
                            fi
                        """
                    } else {
                        sshagent(credentials: [SSH_CRED_ID]) {
                            sh """
                                ssh -o StrictHostKeyChecking=no ${params.REMOTE_USER}@${params.REMOTE_HOST} "mkdir -p ${params.REMOTE_DIR}"
                                rsync -avz --delete \
                                    --exclude '.git' \
                                    --exclude 'node_modules' \
                                    --exclude 'dist' \
                                    ./ ${params.REMOTE_USER}@${params.REMOTE_HOST}:${params.REMOTE_DIR}/
                                ssh -o StrictHostKeyChecking=no ${params.REMOTE_USER}@${params.REMOTE_HOST} "
                                    cd ${params.REMOTE_DIR} && \
                                    docker compose down --remove-orphans || true && \
                                    docker compose up -d --build
                                "
                            """
                        }
                    }
                }
            }
        }

        stage('Health Check') {
            steps {
                script {
                    def targetHost = (params.DEPLOY_MODE == 'docker-local') ? 'localhost' : params.REMOTE_HOST
                    sh """
                        echo "Waiting for Frontend on port ${params.APP_PORT}..."
                        for i in \$(seq 1 15); do
                            if [ "${params.DEPLOY_MODE}" = "docker-local" ] && docker network inspect icecream-net >/dev/null 2>&1; then
                                if docker run --rm --network icecream-net curlimages/curl:8.7.1 -fsS "http://icecream-frontend/icecream/" | grep -q '<div id="root">'; then
                                    echo "Health check passed! External URL: http://${params.REMOTE_HOST}:${params.APP_PORT}/icecream/"
                                    exit 0
                                fi
                            elif curl -fsS "http://${targetHost}:${params.APP_PORT}/icecream/" | grep -q '<div id="root">'; then
                                echo "Health check passed!"
                                exit 0
                            fi
                            sleep 2
                        done
                        echo "Health check failed!"
                        exit 1
                    """
                }
            }
        }
    }

    post {
        always {
            sh 'rm -f .env || true'
            sh 'docker image prune -f || true'
        }
        success {
            echo "Deployment #${env.BUILD_NUMBER} succeeded."
        }
        failure {
            echo "Deployment #${env.BUILD_NUMBER} failed. Check console logs."
        }
    }
}
