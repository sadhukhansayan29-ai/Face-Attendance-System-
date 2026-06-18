# Contributing to Face Attendance System

Thank you for your interest in contributing to the Face Attendance System! This document provides guidelines and instructions for contributing.

---

## Table of Contents

1. [Code of Conduct](#code-of-conduct)
2. [Getting Started](#getting-started)
3. [Development Setup](#development-setup)
4. [Coding Standards](#coding-standards)
5. [Commit Guidelines](#commit-guidelines)
6. [Pull Request Process](#pull-request-process)
7. [Testing](#testing)
8. [Documentation](#documentation)

---

## Code of Conduct

### Our Pledge

We are committed to providing a welcoming and inspiring community for all. Please read and adhere to our Code of Conduct:

- **Be Respectful**: Treat everyone with respect regardless of their background, experience, or opinions
- **Be Inclusive**: Welcome contributions from people of all backgrounds
- **Be Collaborative**: Work together toward common goals
- **Be Professional**: Keep discussions focused and constructive

### Consequences

Violations of this Code of Conduct may result in:
- Warning or temporary suspension from the project
- Permanent ban from contributions in severe cases

---

## Getting Started

### Prerequisites

- Java 25 LTS or later
- Maven 3.9.6 or later
- Node.js 18.x or later
- npm 8.x or later
- Git
- Docker (for containerization testing)

### Repository Setup

1. **Fork the repository**
   ```bash
   # Click "Fork" on GitHub
   ```

2. **Clone your fork**
   ```bash
   git clone https://github.com/YOUR_USERNAME/Face-attendance-system.git
   cd Face-attendance-system
   ```

3. **Add upstream remote**
   ```bash
   git remote add upstream https://github.com/ORIGINAL_OWNER/Face-attendance-system.git
   ```

4. **Create a feature branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

---

## Development Setup

### Backend Setup (Java/Spring Boot)

```bash
# Install Maven dependencies
mvn clean install

# Run tests
mvn clean test

# Start development server
mvn spring-boot:run

# Or using active profile
mvn spring-boot:run -Dspring-boot.run.arguments="--spring.profiles.active=dev"
```

### Frontend Setup (Node.js)

```bash
# Install npm dependencies
npm install

# Start development server
npm start

# Run linting
npm run lint

# Build production bundle
npm run build
```

### Complete Setup

```bash
# Use setup script for automatic setup
./setup.sh          # Linux/Mac
setup.bat           # Windows
```

---

## Coding Standards

### Java Code Style

**Naming Conventions**:
```java
// Classes: PascalCase
public class StudentRepository { }

// Methods: camelCase
public void recordAttendance() { }

// Constants: UPPER_SNAKE_CASE
public static final String DEFAULT_PROFILE = "dev";

// Variables: camelCase
private String studentName;
```

**Formatting Rules**:
- Use 4-space indentation (not tabs)
- Maximum line length: 100 characters
- Place opening braces on same line: `if (condition) {`
- Always use curly braces: `if (x) { doSomething(); }`

**Example**:
```java
public class AttendanceService {

    public AttendanceRecord recordAttendance(
            Long studentId, 
            Double confidence) {
        
        if (confidence < MINIMUM_THRESHOLD) {
            throw new FaceRecognitionException(
                "Confidence below threshold");
        }

        AttendanceRecord record = new AttendanceRecord();
        record.setStudentId(studentId);
        record.setConfidence(confidence);
        return attendanceRepository.save(record);
    }
}
```

### JavaScript Code Style

**Naming Conventions**:
```javascript
// Classes and Constructors: PascalCase
class AttendanceManager { }

// Methods and functions: camelCase
function recordAttendance() { }

// Constants: UPPER_SNAKE_CASE
const API_BASE_URL = 'http://localhost:8080/api';

// Variables: camelCase
const studentName = 'John Doe';
```

**Formatting Rules**:
- Use 2-space indentation
- Use semicolons
- Use `const` by default, `let` if needed, avoid `var`
- Use arrow functions: `() => { }`

**Example**:
```javascript
const recordAttendance = async (imageFile, studentId) => {
  const formData = new FormData();
  formData.append('image', imageFile);
  formData.append('studentId', studentId);

  try {
    const response = await fetch(
      `${API_BASE_URL}/attendance/record`,
      { method: 'POST', body: formData }
    );
    const result = await response.json();
    return result;
  } catch (error) {
    console.error('Error recording attendance:', error);
    throw error;
  }
};
```

### Comments and Documentation

```java
/**
 * Records attendance for a student based on face recognition.
 *
 * @param studentId The ID of the student
 * @param imageFile The image file containing the student's face
 * @return The created AttendanceRecord
 * @throws FaceRecognitionException if face is not recognized
 */
public AttendanceRecord recordAttendance(
        Long studentId, 
        MultipartFile imageFile) {
    // TODO: Add logging
    // FIXME: Improve error handling
}
```

---

## Commit Guidelines

### Commit Message Format

```
<type>(<scope>): <subject>

<body>

<footer>
```

### Type

- `feat`: A new feature
- `fix`: A bug fix
- `docs`: Documentation only
- `style`: Code style changes (formatting, missing semicolons, etc.)
- `refactor`: Code refactoring without feature or bug fix
- `perf`: Performance improvements
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

### Scope

The part of the codebase being affected:
- `api`: REST API endpoints
- `service`: Business logic services
- `model`: Data models/entities
- `ui`: Frontend/UI components
- `db`: Database configuration
- `build`: Build configuration
- `ci`: CI/CD pipeline

### Subject

- Use imperative, present tense
- Don't capitalize first letter
- No period at the end
- Maximum 50 characters

### Body

- Explain WHAT and WHY, not HOW
- Wrap at 72 characters
- Separate from subject with blank line

### Footer

Reference issues or breaking changes:
```
Fixes #123
Closes #456
BREAKING CHANGE: description
```

### Examples

```
feat(api): add attendance report generation

Add new endpoint GET /api/attendance/report that generates
daily, weekly, and monthly attendance summaries. Includes
filtering by student and date range.

Fixes #123
```

```
fix(service): handle missing student in face recognition

Previously would throw NullPointerException if student not found.
Now throws meaningful FaceRecognitionException with message.

Fixes #456
```

---

## Pull Request Process

### Before Creating PR

1. **Keep fork updated**
   ```bash
   git fetch upstream
   git rebase upstream/main
   ```

2. **Create feature branch**
   ```bash
   git checkout -b feature/descriptive-name
   ```

3. **Make changes** with meaningful commits

4. **Run tests**
   ```bash
   mvn clean test              # Backend tests
   npm test                    # Frontend tests
   ```

5. **Check code quality**
   - Java: `mvn checkstyle:check`
   - Follow coding standards above

### Creating Pull Request

1. **Push to your fork**
   ```bash
   git push origin feature/your-feature
   ```

2. **Create Pull Request on GitHub**
   - Use clear title describing changes
   - Reference related issues
   - Describe what and why

3. **PR Template** (provided):
   ```markdown
   ## Description
   Brief description of changes

   ## Type of Change
   - [ ] Bug fix
   - [ ] New feature
   - [ ] Breaking change
   - [ ] Documentation update

   ## Related Issues
   Fixes #123

   ## Testing
   How was this tested?

   ## Checklist
   - [ ] Code follows style guidelines
   - [ ] Comments added for complex logic
   - [ ] Tests added/updated
   - [ ] Documentation updated
   - [ ] No breaking changes (or documented)
   ```

### PR Review Process

- **Maintainers will review** within 3-5 days
- **May request changes** for consistency
- **Automated checks** must pass
- **At least one approval** before merging

---

## Testing

### Unit Tests (Backend)

```bash
# Run all tests
mvn clean test

# Run specific test class
mvn test -Dtest=StudentRepositoryTest

# Run with coverage
mvn clean test jacoco:report
```

**Test File Location**: `src/test/java/`

**Example Test**:
```java
@SpringBootTest
class AttendanceServiceTest {

    @Autowired
    private AttendanceService attendanceService;

    @Test
    void testRecordAttendance() {
        // Arrange
        Long studentId = 1L;
        double confidence = 0.95;

        // Act
        AttendanceRecord record = attendanceService
            .recordAttendance(studentId, confidence);

        // Assert
        assertNotNull(record);
        assertEquals(studentId, record.getStudentId());
        assertEquals("PRESENT", record.getStatus());
    }
}
```

### Frontend Tests

```bash
# Run all tests
npm test

# Run specific test
npm test -- --testNamePattern="recordAttendance"

# Run with coverage
npm test -- --coverage
```

**Test File Location**: `__tests__/`

### Integration Tests

```bash
# Start both servers
mvn spring-boot:run &
npm start &

# Run integration tests
npm run test:integration
```

---

## Documentation

### Updating Documentation

After making changes, update relevant docs:

- **Code changes**: Update [README.md](README.md) or [ARCHITECTURE.md](ARCHITECTURE.md)
- **API changes**: Update [API_REFERENCE.md](API_REFERENCE.md)
- **Setup changes**: Update [SETUP_GUIDE.md](SETUP_GUIDE.md)
- **New feature**: Add to relevant section and CHANGELOG

### Adding Javadoc

```java
/**
 * Descriptive sentence ending with period.
 *
 * Longer description if needed. Multiple sentences
 * providing more context about the method, class, or field.
 *
 * @param paramName description of parameter
 * @return description of return value
 * @throws ExceptionType when this exception is thrown
 */
public ReturnType methodName(ParamType paramName) {
}
```

### Adding JSDoc

```javascript
/**
 * Records student attendance using face recognition.
 *
 * @param {File} imageFile - Image file containing student's face
 * @param {number} studentId - ID of the student
 * @returns {Promise<Object>} Attendance record with status
 * @throws {Error} If face recognition fails
 */
const recordAttendance = async (imageFile, studentId) => {
};
```

---

## Areas for Contribution

### High Priority
- [ ] Spring Security implementation
- [ ] HTTPS/SSL configuration
- [ ] Test coverage improvement
- [ ] Performance optimization
- [ ] Documentation improvements

### Medium Priority  
- [ ] Database migration (H2 → PostgreSQL)
- [ ] Advanced face recognition features
- [ ] Attendance analytics dashboard
- [ ] Email notifications
- [ ] Backup/Export functionality

### Low Priority
- [ ] UI/UX improvements
- [ ] Additional language support
- [ ] Mobile app development
- [ ] Third-party integrations

---

## Questions or Need Help?

- **Documentation**: Check [README.md](README.md) and [SETUP_GUIDE.md](SETUP_GUIDE.md)
- **API Reference**: See [API_REFERENCE.md](API_REFERENCE.md)
- **Architecture**: Review [ARCHITECTURE.md](ARCHITECTURE.md)
- **Open an Issue**: For bugs or feature requests
- **Discussions**: For general questions

---

## License

By contributing, you agree that your contributions will be licensed under the same license as the project (MIT License).

---

Thank you for contributing!
