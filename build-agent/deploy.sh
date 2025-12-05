#!/bin/bash

# Deploy GitHub Actions Runner to Kubernetes
# This script deploys the Android build agent to your Kubernetes cluster

set -e

# Configuration
NAMESPACE="github-runners"
GITHUB_TOKEN="${GITHUB_TOKEN:-}"

echo "🚀 Deploying GitHub Actions Android Build Agent to Kubernetes..."

# Check if kubectl is available
if ! command -v kubectl &> /dev/null; then
    echo "❌ kubectl is not installed or not in PATH"
    exit 1
fi

# Check if GitHub token is provided
if [ -z "$GITHUB_TOKEN" ]; then
    echo "❌ GITHUB_TOKEN environment variable is required"
    echo "Please set GITHUB_TOKEN with a valid GitHub PAT"
    echo "Example: export GITHUB_TOKEN=ghp_xxxxxxxxxxxxxxxxxxxx"
    exit 1
fi

# Create namespace if it doesn't exist
echo "📁 Creating namespace..."
kubectl create namespace "$NAMESPACE" --dry-run=client -o yaml | kubectl apply -f -

# Create or update the GitHub token secret
echo "🔐 Creating GitHub token secret..."
kubectl create secret generic github-runner-token \
    --from-literal=token="$GITHUB_TOKEN" \
    --namespace="$NAMESPACE" \
    --dry-run=client -o yaml | kubectl apply -f -

# Apply the Kubernetes deployment
echo "📦 Applying Kubernetes resources..."
kubectl apply -f k8s-deployment.yaml

# Wait for deployment to be ready
echo "⏳ Waiting for deployment to be ready..."
kubectl rollout status deployment/github-runner-android -n "$NAMESPACE" --timeout=300s

# Show deployment status
echo "📊 Deployment Status:"
kubectl get pods -n "$NAMESPACE" -l app=github-runner-android

echo "✅ GitHub Actions Android Build Agent deployed successfully!"
echo ""
echo "🔍 To check logs:"
echo "   kubectl logs -f deployment/github-runner-android -n $NAMESPACE"
echo ""
echo "🗑️  To delete:"
echo "   kubectl delete -f k8s-deployment.yaml"
