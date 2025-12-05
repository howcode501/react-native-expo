# Fast Android Build Agent for GitHub Actions
FROM ubuntu:22.04

# Set environment variables
ENV DEBIAN_FRONTEND=noninteractive
ENV ANDROID_HOME=/opt/android-sdk
ENV ANDROID_SDK_ROOT=/opt/android-sdk
ENV PATH=$PATH:$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/platform-tools:$ANDROID_HOME/tools/bin
ENV JAVA_HOME=/usr/lib/jvm/java-17-openjdk-amd64
ENV NODE_VERSION=22.11.0
ENV YARN_VERSION=1.22.22
ENV GRADLE_OPTS="-Dorg.gradle.daemon=true -Dorg.gradle.parallel=true -Dorg.gradle.jvmargs='-Xmx12g -XX:MaxMetaspaceSize=2g -XX:+UseG1GC -XX:+UseG1CollectionSet -XX:+UseStringDeduplication' -Dorg.gradle.workers.max=8 -Dorg.gradle.caching=true -Dorg.gradle.configureondemand=true"
ENV GRADLE_USER_HOME=/opt/gradle-cache
ENV YARN_CACHE_FOLDER=/opt/yarn-cache
ENV NPM_CONFIG_CACHE=/opt/npm-cache
ENV NODE_OPTIONS="--max-old-space-size=8192"

# Install system dependencies
RUN apt-get update && apt-get install -y \
    curl \
    wget \
    git \
    unzip \
    build-essential \
    openjdk-17-jdk \
    python3 \
    python3-pip \
    sudo \
    software-properties-common \
    apt-transport-https \
    ca-certificates \
    gnupg \
    lsb-release \
    ccache \
    ninja-build \
    cmake \
    pkg-config \
    libc6-dev \
    && rm -rf /var/lib/apt/lists/*

# Install Node.js and Yarn
RUN curl -fsSL https://deb.nodesource.com/setup_22.x | bash - \
    && apt-get install -y nodejs \
    && npm install -g yarn@${YARN_VERSION} \
    && npm install -g @expo/cli@latest \
    && npm install -g eas-cli@latest

# Create cache directories with proper permissions
RUN mkdir -p $GRADLE_USER_HOME $YARN_CACHE_FOLDER $NPM_CONFIG_CACHE /opt/ccache \
    && chmod 777 $GRADLE_USER_HOME $YARN_CACHE_FOLDER $NPM_CONFIG_CACHE /opt/ccache

# Install Android SDK
RUN mkdir -p $ANDROID_HOME \
    && cd $ANDROID_HOME \
    && wget -q https://dl.google.com/android/repository/commandlinetools-linux-11076708_latest.zip \
    && unzip commandlinetools-linux-11076708_latest.zip \
    && rm commandlinetools-linux-11076708_latest.zip \
    && mkdir -p cmdline-tools/latest \
    && mv cmdline-tools/* cmdline-tools/latest/ 2>/dev/null || true \
    && rmdir cmdline-tools/cmdline-tools 2>/dev/null || true

# Accept Android SDK licenses and install packages
RUN yes | $ANDROID_HOME/cmdline-tools/latest/bin/sdkmanager --licenses \
    && $ANDROID_HOME/cmdline-tools/latest/bin/sdkmanager \
        "platforms;android-34" \
        "platforms;android-33" \
        "platforms;android-32" \
        "platforms;android-31" \
        "build-tools;34.0.0" \
        "build-tools;33.0.2" \
        "build-tools;33.0.1" \
        "platform-tools" \
        "tools" \
        "cmake;3.22.1" \
        "ndk;25.1.8937393" \
        "ndk;27.1.12297006" \
        "extras;android;m2repository" \
        "extras;google;m2repository"

# Pre-download Gradle wrapper
RUN mkdir -p /tmp/gradle-setup \
    && cd /tmp/gradle-setup \
    && echo 'distributionUrl=https\://services.gradle.org/distributions/gradle-8.13-bin.zip' > gradle-wrapper.properties \
    && echo '#!/bin/bash\njava -jar gradle-wrapper.jar "$@"' > gradlew \
    && chmod +x gradlew \
    && wget -q https://raw.githubusercontent.com/gradle/gradle/master/gradle/wrapper/gradle-wrapper.jar \
    && ./gradlew --version \
    && rm -rf /tmp/gradle-setup

# Setup ccache for faster C++ builds
RUN echo 'export CCACHE_DIR=/opt/ccache' >> /etc/environment \
    && echo 'export USE_CCACHE=1' >> /etc/environment \
    && echo 'export CCACHE_MAXSIZE=4G' >> /etc/environment

# Create user for GitHub Actions runner
RUN useradd -m -s /bin/bash runner \
    && usermod -aG sudo runner \
    && echo "runner ALL=(ALL) NOPASSWD:ALL" >> /etc/sudoers

# Set ownership for cache directories and Android SDK
RUN chown -R runner:runner $GRADLE_USER_HOME $YARN_CACHE_FOLDER $NPM_CONFIG_CACHE /opt/ccache $ANDROID_HOME

USER runner
WORKDIR /home/runner

# Configure package managers cache directories only
RUN npm config set cache $NPM_CONFIG_CACHE \
    && yarn config set cache-folder $YARN_CACHE_FOLDER

# Pre-warm Gradle cache with common Android dependencies
RUN mkdir -p /tmp/android-cache-warmup \
    && cd /tmp/android-cache-warmup \
    && echo 'plugins { id "com.android.application" version "8.1.4" }' > build.gradle \
    && echo 'android { compileSdkVersion 34; defaultConfig { minSdkVersion 21; targetSdkVersion 34 } }' >> build.gradle \
    && echo 'allprojects { repositories { google(); mavenCentral(); } }' > settings.gradle \
    && gradle build --dry-run || true \
    && cd /home/runner \
    && rm -rf /tmp/android-cache-warmup

COPY --chown=runner:runner setup-runner.sh /home/runner/
RUN chmod +x /home/runner/setup-runner.sh

CMD ["/home/runner/setup-runner.sh"]
