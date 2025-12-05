# Fast Android Build Agent

This directory contains the setup for a high-performance GitHub Actions self-hosted runner optimized for Android builds.

## 🚀 Features

- **Optimized for Speed**: Pre-cached dependencies, parallel builds, optimized JVM settings
- **Android Ready**: Android SDK, NDK, build tools pre-installed
- **Node.js Ecosystem**: Latest Node.js, Yarn, Expo CLI, EAS CLI
- **Cache Optimized**: Persistent caches for Gradle, Yarn, NPM, and ccache
- **Resource Heavy**: 3-6 CPU cores, 36-56GB RAM for fast builds

## 📁 Files

- `Dockerfile` - Optimized container image for Android builds
- `setup-runner.sh` - Script to configure and start the GitHub Actions runner
- `k8s-deployment.yaml` - Kubernetes deployment with resource requests/limits
- `build-image.sh` - Script to build the Docker image
- `deploy.sh` - Script to deploy to Kubernetes
- `README.md` - This file

## 🛠️ Quick Setup

### 1. Build the Docker Image

```bash
chmod +x build-image.sh
./build-image.sh latest push
```

### 2. Deploy to Kubernetes

```bash
# Set your GitHub token
export GITHUB_TOKEN="ghp_xxxxxxxxxxxxxxxxxxxx"

# Deploy
chmod +x deploy.sh
./deploy.sh
```

### 3. Update Your Workflow

Update your GitHub Actions workflow to use the self-hosted runner:

```yaml
jobs:
  build-android:
    runs-on: [self-hosted, android, fast-build]
    # ... rest of your job
```

## ⚙️ Configuration

### Resource Requirements

- **CPU**: 3 cores (request) / 6 cores (limit)
- **Memory**: 36GB (request) / 56GB (limit)
- **Storage**: 100GB ephemeral + persistent caches

### Environment Variables

- `GITHUB_TOKEN` - GitHub PAT for runner registration (required)
- `GIT_USER_NAME` - Git user name for commits
- `GIT_USER_EMAIL` - Git user email for commits

### Persistent Caches

- **Gradle Cache**: 10GB for Android build artifacts
- **Yarn Cache**: 5GB for Node.js dependencies
- **NPM Cache**: 5GB for NPM packages
- **ccache**: 4GB for C++ compilation cache
- **Android Cache**: 8GB for Android SDK cache

## 🔧 Optimizations

### Gradle Optimizations

```properties
org.gradle.daemon=true
org.gradle.parallel=true
org.gradle.configureondemand=true
org.gradle.caching=true
org.gradle.jvmargs=-Xmx8g -XX:MaxMetaspaceSize=2g -XX:+UseG1GC
org.gradle.workers.max=4
```

### Node.js Optimizations

- Pre-installed common packages
- Persistent yarn and npm caches
- Optimized registry settings
- Increased memory limits

### Android SDK

- Latest SDK tools and build tools
- Multiple Android API levels (31, 32, 33, 34)
- NDK for native builds
- CMake for C++ compilation

## 📊 Performance Expected

With this setup, you should see:

- **Clean builds**: 8-12 minutes
- **Incremental builds**: 2-4 minutes
- **Dependency installation**: 30-60 seconds
- **Cache hit ratio**: 80-90%

## 🔍 Monitoring

Check runner status:

```bash
kubectl get pods -n github-runners -l app=github-runner-android
kubectl logs -f deployment/github-runner-android -n github-runners
```

## 🗑️ Cleanup

Remove the deployment:

```bash
kubectl delete -f k8s-deployment.yaml
```

## 🔐 Security Notes

- Runner uses service account with minimal permissions
- Secrets are stored in Kubernetes secrets
- Container runs as non-root user
- Network policies can be applied for additional security

## 📝 Customization

To customize for your needs:

1. **Resource Limits**: Edit `k8s-deployment.yaml` resources section
2. **Cache Sizes**: Adjust PVC sizes in the deployment
3. **Pre-installed Packages**: Modify `Dockerfile` to add/remove packages
4. **Runner Labels**: Update labels in `setup-runner.sh`
