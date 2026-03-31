# Multi-stage Dockerfile for BidSmart full-stack app

# 1) Frontend build stage
FROM node:20-alpine AS frontend-builder
WORKDIR /app/frontend
COPY frontend/package*.json ./
COPY frontend/vite.config.js ./
COPY frontend/src ./src
COPY frontend/index.html ./
RUN npm ci && npm run build

# 2) Backend build stage (copy frontend artifacts into Spring static location)
FROM maven:3.9.5-eclipse-temurin-17-alpine AS backend-builder
WORKDIR /app/backend
COPY backend/pom.xml ./
COPY backend/src ./src

# Copy static frontend build into backend static resources so Spring Boot can serve it
COPY --from=frontend-builder /app/frontend/dist ./src/main/resources/static

RUN mvn clean package -DskipTests

# 3) Runtime stage
FROM eclipse-temurin:17-jdk-jammy AS runtime
WORKDIR /app
COPY --from=backend-builder /app/backend/target/bidsmart-backend-0.0.1-SNAPSHOT.jar ./app.jar

EXPOSE 8080
ENV SPRING_OUTPUT_ANSI_ENABLED=ALWAYS \
    JAVA_OPTS="-Xms256m -Xmx512m"
ENTRYPOINT ["sh", "-c", "java $JAVA_OPTS -jar /app/app.jar"]
