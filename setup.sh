#!/bin/bash
# Face Attendance System - Complete Setup Script (Linux/Mac)

echo ""
echo "============================================"
echo "  Face Attendance System - Setup & Deploy"
echo "============================================"
echo ""

# Check Java
echo "[1/5] Checking Java 25..."
if ! command -v java &> /dev/null; then
    echo "ERROR: Java not found. Please install Java 25 LTS"
    exit 1
fi
JAVA_VERSION=$(java -version 2>&1 | grep -oP 'version "\K[^"]*')
if [[ ! $JAVA_VERSION == 25* ]]; then
    echo "WARNING: Java version is $JAVA_VERSION (expected 25.x)"
fi
echo "[OK] Java found: $JAVA_VERSION"

# Check Maven
echo ""
echo "[2/5] Checking Maven..."
if ! command -v mvn &> /dev/null; then
    echo "ERROR: Maven not found"
    exit 1
fi
echo "[OK] Maven found"

# Check Node.js
echo ""
echo "[3/5] Checking Node.js..."
if ! command -v npm &> /dev/null; then
    echo "ERROR: Node.js/npm not found. Please install Node.js 18.x+"
    exit 1
fi
NODE_VERSION=$(node -v)
echo "[OK] Node.js found: $NODE_VERSION"

# Install npm dependencies
echo ""
echo "[4/5] Installing npm dependencies..."
npm install
if [ $? -ne 0 ]; then
    echo "ERROR: npm install failed"
    exit 1
fi
echo "[OK] npm dependencies installed"

# Build Maven project
echo ""
echo "[5/5] Building Spring Boot application..."
export JAVA_HOME="/usr/lib/jvm/java-25-openjdk"  # Adjust path for your system
mvn clean package -DskipTests -q
if [ $? -ne 0 ]; then
    echo "ERROR: Maven build failed"
    exit 1
fi
echo "[OK] Spring Boot JAR built successfully"

echo ""
echo "============================================"
echo "  ✅ SETUP COMPLETE!"
echo "============================================"
echo ""
echo "Next Steps:"
echo ""
echo "Option 1: Run with Maven (Development)"
echo "  Terminal 1: mvn spring-boot:run"
echo "  Terminal 2: npm start"
echo ""
echo "Option 2: Run with JAR (Production)"
echo "  Terminal 1: java -jar target/face-attendance-system-1.0.0.jar"
echo "  Terminal 2: npm start"
echo ""
echo "Then open your browser to: http://localhost:3000"
echo ""
echo "For help, see: SETUP_GUIDE.md"
echo ""
