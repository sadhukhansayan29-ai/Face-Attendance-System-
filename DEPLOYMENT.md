# Face Attendance System - Deployment Guide

**Last Updated**: April 15, 2026  
**Version**: 1.0.0

---

## 📋 Table of Contents

1. [Deployment Options](#-deployment-options)
2. [Prerequisites](#-prerequisites)
3. [Development Deployment](#-development-deployment)
4. [Production Deployment](#-production-deployment)
5. [Docker Deployment](#-docker-deployment)
6. [Cloud Deployment](#-cloud-deployment)
7. [Configuration](#-configuration)
8. [Post-Deployment](#-post-deployment)
9. [Monitoring](#-monitoring)
10. [Troubleshooting](#-troubleshooting)

---

## 🚀 Deployment Options

| Option | Environment | Difficulty | Time | Cost |
|--------|-------------|-----------|------|------|
| **Maven Development** | Local/Dev | ⭐ Easy | 5 min | Free |
| **JAR Standalone** | Production | ⭐⭐ Medium | 10 min | Low |
| **Docker Desktop** | Development | ⭐⭐ Medium | 10 min | Free |
| **Docker Compose** | Staging | ⭐⭐ Medium | 15 min | Free |
| **Cloud (AWS)** | Production | ⭐⭐⭐ Hard | 30 min | $$ |
| **Cloud (Azure)** | Production | ⭐⭐⭐ Hard | 30 min | $$ |
| **Kubernetes** | Enterprise | ⭐⭐⭐⭐ Very Hard | 60 min | $$$ |

---

## ✅ Prerequisites

### Common Requirements
- **Java**: 25 LTS or later
  ```bash
  java -version
  # Expected: openjdk version "25.0.1"
  ```

- **Node.js**: 18.x or later
  ```bash
  node --version
  npm --version
  ```

### For Specific Deployments
| Deployment | Additional Requirements |
|-----------|------------------------|
| Maven Dev | Maven 3.9.6+ |
| JAR Prod | Java Runtime only |
| Docker | Docker & Docker Compose |
| AWS | AWS Account, AWS CLI |
| Azure | Azure Account, Azure CLI |
| Kubernetes | kubectl, Helm (optional) |

---

## 💻 Development Deployment

### Option 1: Maven Spring Boot Run

**Best for**: Active development, quick testing

**Time**: 5-10 minutes

**Steps**:

1. **Clone repository**
   ```bash
   git clone https://github.com/username/Face-attendance-system.git
   cd Face-attendance-system
   ```

2. **Install dependencies**
   ```bash
   # Backend
   mvn clean install
   
   # Frontend
   npm install
   ```

3. **Start backend (Terminal 1)**
   ```bash
   mvn spring-boot:run
   # or with dev profile
   mvn spring-boot:run -Dspring-boot.run.profiles=dev
   ```
   
   Backend runs on: `http://localhost:8080`

4. **Start frontend (Terminal 2)**
   ```bash
   npm start
   ```
   
   Frontend runs on: `http://localhost:3000`

5. **Access application**
   ```
   Browser: http://localhost:3000
   API: http://localhost:8080/api
   H2 Console: http://localhost:8080/h2-console
   ```

**Advantages**:
- ✅ Fastest setup
- ✅ Full hot-reload
- ✅ Easy debugging
- ✅ Direct database access via H2 console

**Disadvantages**:
- ❌ Not production-like
- ❌ Requires IDE/terminal
- ❌ Uses in-memory database

---

## 📦 Production Deployment

### Option 2: JAR Standalone

**Best for**: Small-medium deployments, simple servers

**Time**: 10-15 minutes

**Prerequisites**:
- Java 25 Runtime (JRE only, not JDK required)
- Node.js 18+
- ~2GB disk space
- 512MB+ RAM

**Steps**:

1. **Build JAR**
   ```bash
   mvn clean package -DskipTests
   # Creates: target/face-attendance-system-1.0.0.jar (982 MB)
   ```

2. **Install npm packages**
   ```bash
   npm install --production
   ```

3. **Create application directories**
   ```bash
   # Linux/Mac
   mkdir -p /opt/face-attendance
   mkdir -p /var/log/face-attendance
   mkdir -p /var/data/attendance
   
   # Windows
   mkdir C:\FaceAttendance\logs
   mkdir C:\FaceAttendance\data
   ```

4. **Copy application files**
   ```bash
   # Copy JAR
   cp target/face-attendance-system-1.0.0.jar /opt/face-attendance/
   
   # Copy Node.js files
   cp -r . /opt/face-attendance/
   ```

5. **Configure environment** (`.env` or `.env.prod`)
   ```bash
   cp .env.example .env
   # Edit .env with production settings
   ```

6. **Start application** (Terminal 1)
   ```bash
   # Backend
   cd /opt/face-attendance
   export SPRING_PROFILES_ACTIVE=prod
   java -jar face-attendance-system-1.0.0.jar
   ```

7. **Start frontend** (Terminal 2)
   ```bash
   cd /opt/face-attendance
   NODE_ENV=production npm start
   ```

**System Service (Linux)**:

Create `/etc/systemd/system/face-attendance.service`:
```ini
[Unit]
Description=Face Attendance System
After=network.target

[Service]
Type=simple
User=face-attendance
WorkingDirectory=/opt/face-attendance
Environment="SPRING_PROFILES_ACTIVE=prod"
ExecStart=/usr/bin/java -jar /opt/face-attendance/face-attendance-system-1.0.0.jar
Restart=on-failure
RestartSec=10

[Install]
WantedBy=multi-user.target
```

Start service:
```bash
sudo systemctl start face-attendance
sudo systemctl enable face-attendance
sudo systemctl status face-attendance
```

**Advantages**:
- ✅ Production-ready
- ✅ Flexible deployment
- ✅ Easy to scale
- ✅ Can use persistent database

**Disadvantages**:
- ❌ Manual management
- ❌ Requires monitoring setup
- ❌ More operational overhead

---

## 🐳 Docker Deployment

### Option 3: Docker Compose

**Best for**: Multi-service deployments, local testing, staging

**Time**: 10-15 minutes

**Prerequisites**:
- Docker 20.10+
- Docker Compose 2.0+
- ~3GB disk space

**Steps**:

1. **Verify Docker installation**
   ```bash
   docker --version
   docker-compose --version
   ```

2. **Build and start containers**
   ```bash
   docker-compose up --build
   # First time builds images, subsequent times only starts containers
   ```

3. **Verify services are running**
   ```bash
   docker-compose ps
   # Should show 'backend' and 'frontend' containers as 'running'
   ```

4. **Access application**
   ```
   Frontend: http://localhost:3000
   Backend: http://localhost:8080
   Logs: docker-compose logs -f
   ```

5. **Useful Docker Compose commands**
   ```bash
   # View logs
   docker-compose logs -f backend
   docker-compose logs -f frontend
   
   # Stop containers
   docker-compose stop
   
   # Remove containers
   docker-compose down
   
   # Rebuild images
   docker-compose build --no-cache
   
   # Run commands in container
   docker-compose exec backend bash
   ```

**Configuration** (docker-compose.yml):
```yaml
version: '3.8'

services:
  backend:
    build:
      context: .
      dockerfile: Dockerfile
      target: java_backend    # Multi-stage: java_backend
    ports:
      - "8080:8080"
    environment:
      SPRING_PROFILES_ACTIVE: prod
      LOGGING_LEVEL_ROOT: INFO
    volumes:
      - ./data:/data          # Persistent data
      - ./logs:/logs          # Persistent logs
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:8080/actuator/health"]
      interval: 30s
      timeout: 10s
      retries: 3

  frontend:
    build:
      context: .
      dockerfile: Dockerfile
      target: node_frontend   # Multi-stage: node_frontend
    ports:
      - "3000:3000"
    environment:
      NODE_ENV: production
    depends_on:
      backend:
        condition: service_healthy

networks:
  default:
    name: face-attendance-network
```

**Advantages**:
- ✅ Consistent across environments
- ✅ Easy service management
- ✅ Reproducible deployments
- ✅ Good for development & testing

**Disadvantages**:
- ❌ Requires Docker knowledge
- ❌ Docker overhead
- ❌ Can complicate debugging

---

## ☁️ Cloud Deployment

### Option 4: AWS Elastic Beanstalk

**Best for**: Scalable production deployments

**Time**: 30-45 minutes

**Prerequisites**:
- AWS Account
- AWS CLI configured
- AWS Elastic Beanstalk
- RDS Database (optional, for PostgreSQL)

**Steps**:

1. **Create Elastic Beanstalk app**
   ```bash
   eb init -p "Docker running on 64bit Amazon Linux 2"
   ```

2. **Create environment**
   ```bash
   eb create face-attendance-prod
   ```

3. **Deploy application**
   ```bash
   eb deploy
   ```

4. **Configure environment variables**
   ```bash
   eb setenv SPRING_PROFILES_ACTIVE=prod
   eb setenv DB_URL=jdbc:postgresql://rds-endpoint:5432/attendance
   ```

5. **View application**
   ```bash
   eb open
   # Opens http://your-app.elasticbeanstalk.com
   ```

### Option 5: Azure App Service

**Best for**: Microsoft ecosystem organizations

**Time**: 30-45 minutes

**Prerequisites**:
- Azure Account
- Azure CLI

**Steps**:

1. **Login to Azure**
   ```bash
   az login
   ```

2. **Create resource group**
   ```bash
   az group create --name face-attendance-rg --location eastus
   ```

3. **Create App Service plan**
   ```bash
   az appservice plan create \
     --name face-attendance-plan \
     --resource-group face-attendance-rg \
     --sku B1
   ```

4. **Create web app**
   ```bash
   az webapp create \
     --resource-group face-attendance-rg \
     --plan face-attendance-plan \
     --name face-attendance-app \
     --runtime "JAVA|25-java25"
   ```

5. **Deploy JAR**
   ```bash
   az webapp deploy \
     --resource-group face-attendance-rg \
     --name face-attendance-app \
     --src-path target/face-attendance-system-1.0.0.jar
   ```

---

## 🔧 Configuration

### Environment-Specific Properties

**Development** (`application-dev.properties`):
```properties
server.port=8080
spring.profiles.active=dev
spring.jpa.hibernate.ddl-auto=create-drop
logging.level.com.attendance=DEBUG
```

**Production** (`application-prod.properties`):
```properties
server.port=8080
spring.profiles.active=prod
spring.jpa.hibernate.ddl-auto=validate
logging.level.com.attendance=INFO
file.upload.dir=/var/data/attendance/uploads
```

**Set active profile**:
```bash
# Maven
mvn spring-boot:run -Dspring-boot.run.arguments="--spring.profiles.active=prod"

# JAR
java -jar app.jar --spring.profiles.active=prod

# Environment variable
export SPRING_PROFILES_ACTIVE=prod
java -jar app.jar

# Docker
docker run -e SPRING_PROFILES_ACTIVE=prod myapp
```

### Database Configuration

**H2 (Current)**:
```properties
spring.datasource.url=jdbc:h2:./data/attendance-db
spring.jpa.database-platform=org.hibernate.dialect.H2Dialect
```

**PostgreSQL (Recommended for Production)**:
```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/attendance
spring.datasource.driver-class-name=org.postgresql.Driver
spring.jpa.database-platform=org.hibernate.dialect.PostgreSQLDialect
```

Add PostgreSQL dependency to pom.xml:
```xml
<dependency>
    <groupId>org.postgresql</groupId>
    <artifactId>postgresql</artifactId>
    <scope>runtime</scope>
</dependency>
```

---

## 📋 Post-Deployment

### Health Checks

```bash
# Backend health
curl http://localhost:8080/actuator/health

# Frontend availability
curl http://localhost:3000
```

**Expected Response**:
```json
{
  "status": "UP",
  "components": {
    "db": { "status": "UP" },
    "diskSpace": { "status": "UP" }
  }
}
```

### Logs

**Docker**:
```bash
docker-compose logs -f backend
docker-compose logs -f frontend
```

**JAR Standalone**:
```bash
tail -f /var/log/face-attendance/application.log
```

**Application logs path**: Set in `application.properties`:
```properties
logging.file.name=logs/application.log
logging.level.root=INFO
```

---

## 📊 Monitoring

### Key Metrics to Monitor

| Metric | Tool | Alert Threshold |
|--------|------|-----------------|
| CPU Usage | Docker Stats / CloudWatch | > 80% |
| Memory Usage | Docker Stats / CloudWatch | > 85% |
| Disk Space | df / CloudWatch | < 10% free |
| Response Time | APM / Application Insights | > 1000ms |
| Error Rate | Logs / Application Insights | > 1% |
| Database Connections | Hikari Pool | > 90% used |

### Monitoring Setup

**Application Metrics** (Built-in):
```bash
curl http://localhost:8080/actuator/metrics
```

**Spring Boot Admin** (Optional):
- Add dependency
- Access dashboard: http://localhost:8080/admin
- Monitor JVM, threads, logs, properties

---

## 🔧 Troubleshooting

### Port Already in Use

```bash
# Find process using port
lsof -i :8080

# Kill process
kill -9 <PID>
```

### Database Connection Issues

```bash
# Check H2 database exists
ls -la data/attendance-db.mv.db

# Reset database
rm data/attendance-db.mv.db
```

### High Memory Usage

**Increase JVM heap**:
```bash
# Set before running
export JAVA_OPTS="-Xmx1024m -Xms512m"
java -jar app.jar
```

### Application Won't Start

**Check logs**:
```bash
# Docker
docker-compose logs backend

# JAR
tail -100f logs/application.log
```

**Common issues**:
- Port in use
- Database not accessible
- Out of disk space
- Insufficient memory

---

## 🔐 Security Checklist

Before deploying to production:

- [ ] Change default database password
- [ ] Enable HTTPS/TLS
- [ ] Configure firewall rules
- [ ] Set up authentication (Spring Security)
- [ ] Enable CORS for specific domains
- [ ] Configure logging for security events
- [ ] Set up regular backups
- [ ] Review dependency vulnerabilities
- [ ] Enable input validation
- [ ] Set up rate limiting
- [ ] Configure secure headers
- [ ] Use environment variables for secrets

---

## 📞 Support & Resources

- **Documentation**: See [README.md](README.md)
- **Setup Guide**: See [SETUP_GUIDE.md](SETUP_GUIDE.md)
- **API Reference**: See [API_REFERENCE.md](API_REFERENCE.md)
- **Architecture**: See [ARCHITECTURE.md](ARCHITECTURE.md)

---

**End of Deployment Guide**
