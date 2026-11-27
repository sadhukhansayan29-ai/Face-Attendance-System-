FROM eclipse-temurin:21-jdk-noble AS builder

WORKDIR /app

COPY apache-maven-3.9.6 ./apache-maven-3.9.6
COPY pom.xml ./
COPY src ./src
COPY index.html login.html camera-test.html style.css script.js ./src/main/resources/static/
COPY weights ./src/main/resources/static/weights

RUN ./apache-maven-3.9.6/bin/mvn clean package -DskipTests

FROM eclipse-temurin:21-jre-noble AS backend

WORKDIR /app

COPY --from=builder /app/target/face-attendance-system-1.0.0.jar app.jar

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
    CMD curl -f http://localhost:8080/actuator/health || exit 1

CMD ["java", "-jar", "app.jar", "--spring.profiles.active=prod"]
