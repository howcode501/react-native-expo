#!/bin/bash

# Build and Push Android Build Agent Docker Image
# This script builds the optimized Android build agent container

set -e

# Configuration
IMAGE_NAME="ghcr.io/huddle-team/android-build-agent"
IMAGE_TAG=${1:-"latest"}
FULL_IMAGE_NAME="${IMAGE_NAME}:${IMAGE_TAG}"

echo "🏗️  Building Android Build Agent Docker Image..."
echo "Image: ${FULL_IMAGE_NAME}"

# Build the Docker image
docker build \
    --platform linux/amd64 \
    --tag "${FULL_IMAGE_NAME}" \
    --file Dockerfile \
    --build-arg BUILDKIT_INLINE_CACHE=1 \
    .

echo "✅ Build complete!"

# Optional: Push to registry (uncomment if needed)
if [ "$2" = "push" ]; then
    echo "📤 Pushing image to registry..."
    docker push "${FULL_IMAGE_NAME}"
    echo "✅ Image pushed successfully!"
fi

echo "🎉 Done! Use this image in your Kubernetes deployment:"
echo "   image: ${FULL_IMAGE_NAME}"
