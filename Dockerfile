FROM eclipse-temurin:25-jdk-noble as builder

WORKDIR /app

# Copy Maven wrapper and build files
COPY apache-maven-3.9.6 ./apache-maven-3.9.6
COPY pom.xml ./
COPY src ./src

# Build the application
RUN ./apache-maven-3.9.6/bin/mvn clean package -DskipTests

# Production stage - Java Backend
FROM eclipse-temurin:25-jre-noble as backend

WORKDIR /app

# Copy the built JAR from builder
COPY --from=builder /app/target/face-attendance-system-1.0.0.jar .

# Expose port for Spring Boot
EXPOSE 8080

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
    CMD curl -f http://localhost:8080/actuator/health || exit 1

# Run the application
CMD ["java", "-jar", "face-attendance-system-1.0.0.jar"]



# Production stage - Node.js Frontend
# Use separate build to keep image small

FROM node:18-alpine

WORKDIR /app

# Copy application files
COPY package*.json ./
COPY server.js ./
COPY index.html camera-test.html style.css script.js ./

# Install dependencies
RUN npm install --production

# Expose port for Express
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=10s --retries=3 \
    CMD wget --no-verbose --tries=1 --spider http://localhost:3000 || exit 1

# Run the application
CMD ["node", "server.js"]
