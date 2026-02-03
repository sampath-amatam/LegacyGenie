# LegacyGenie 🧞

> **"What if managing your mainframe was as simple as having a conversation?"**

LegacyGenie is an open-source AI-powered chatbot that lets you interact with IBM Mainframes using natural language. Built with Model Context Protocol (MCP) and Zowe SDK, it bridges the gap between modern AI and legacy systems.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Node](https://img.shields.io/badge/node-20%2B-green.svg)
![Java](https://img.shields.io/badge/java-17%2B-orange.svg)
![Angular](https://img.shields.io/badge/angular-17%2B-red.svg)

---

## Features

### Dataset Operations
- **List datasets** - Browse datasets matching a pattern
- **Read datasets** - View contents of PS files and PDS members
- **Create datasets** - Create new sequential or partitioned datasets
- **Write datasets** - Write content to existing datasets
- **Delete datasets** - Remove datasets or PDS members
- **List PDS members** - Browse members of a partitioned dataset

### Job Operations
- **Submit jobs** - Submit JCL from a dataset or inline
- **Job status** - Check the status of running/completed jobs
- **List jobs** - View jobs by owner or prefix
- **Job output** - Retrieve spool output
- **Cancel jobs** - Cancel running jobs or purge completed ones

### AI-Agnostic
Choose your preferred AI provider:
- Anthropic Claude
- OpenAI GPT
- Google Gemini
- Azure OpenAI
- AWS Bedrock

---

## Architecture

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│                 │     │                 │     │                 │     │                 │
│    Frontend     │────▶│    Backend      │────▶│   MCP Server    │────▶│   Mainframe     │
│    (Angular)    │     │  (Spring Boot)  │     │   (Node.js)     │     │    (z/OSMF)     │
│                 │     │                 │     │                 │     │                 │
│   Port: 4500    │     │   Port: 4700    │     │   Port: 4600    │     │   Port: 10443   │
│                 │     │                 │     │                 │     │                 │
└─────────────────┘     └─────────────────┘     └─────────────────┘     └─────────────────┘
                               │
                               ▼
                        ┌─────────────────┐
                        │   AI Provider   │
                        │ (Claude/OpenAI/ │
                        │  Gemini/Azure)  │
                        └─────────────────┘
```

---

## Prerequisites

Before you begin, ensure you have the following installed:

| Requirement | Version | Check Command |
|-------------|---------|---------------|
| Node.js | 20+ | `node --version` |
| npm | 10+ | `npm --version` |
| Java | 17+ | `java --version` |
| Maven | 3.8+ | `mvn --version` |
| Angular CLI | 17+ | `ng version` |

You'll also need:
- Access to a **z/OSMF** enabled mainframe
- An API key from your chosen AI provider (Claude, OpenAI, etc.)

---

## Quick Start

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/LegacyGenie.git
cd LegacyGenie
```

### 2. Set Up the MCP Server (Node.js)

```bash
# Install dependencies
npm install

# Copy environment template
cp .env.example .env

# Build the project
npm run build
```

### 3. Set Up the Backend (Spring Boot)

```bash
cd backend

# Copy configuration template
cp src/main/resources/application.yml.example src/main/resources/application.yml

# Edit application.yml with your AI API key
# (see Configuration section below)

# Build the project
mvn clean package -DskipTests
```

### 4. Set Up the Frontend (Angular)

```bash
cd frontend

# Install dependencies
npm install
```

### 5. Start All Services

Open three terminal windows:

**Terminal 1 - MCP Server:**
```bash
# From project root
npm start
# Server starts on http://localhost:4600
```

**Terminal 2 - Backend:**
```bash
cd backend
mvn spring-boot:run
# Server starts on http://localhost:4700
```

**Terminal 3 - Frontend:**
```bash
cd frontend
ng serve
# App available at http://localhost:4500
```

### 6. Access the Application

Open your browser and navigate to:
```
http://localhost:4500
```

---

## Configuration

### Backend Configuration

Edit `backend/src/main/resources/application.yml`:

```yaml
legacygenie:
  ai:
    # Choose your provider: claude | openai | gemini | azure | bedrock
    provider: claude

    claude:
      api-key: YOUR_CLAUDE_API_KEY_HERE
      model: claude-sonnet-4-20250514

    openai:
      api-key: YOUR_OPENAI_API_KEY_HERE
      model: gpt-4-turbo

    gemini:
      api-key: YOUR_GEMINI_API_KEY_HERE
      model: gemini-pro

    azure:
      endpoint: YOUR_AZURE_ENDPOINT
      api-key: YOUR_AZURE_API_KEY
      deployment: gpt-4

    bedrock:
      region: us-east-1
      model-id: anthropic.claude-3-sonnet-20240229-v1:0

  mcp:
    server-url: http://localhost:4600
    timeout-seconds: 60
```

### MCP Server Configuration

Edit `.env` file:

```bash
# Server
LEGACY_GENIE_HTTP_PORT=4600
LEGACY_GENIE_HTTP_HOST=127.0.0.1

# Logging
LEGACY_GENIE_LOG_LEVEL=info

# Security - datasets to deny access to
LEGACY_GENIE_DENY_PATTERNS=SYS1.*,**.PASSWORD
```

---

## Usage

### Connecting to Mainframe

1. Open the application at `http://localhost:4500`
2. Enter your z/OSMF credentials:
   - **Host**: Your mainframe hostname or IP
   - **Port**: z/OSMF port (typically 10443)
   - **Username**: Your mainframe user ID
   - **Password**: Your mainframe password
3. Toggle **"Reject Unauthorized"** OFF if using self-signed certificates
4. Click **Connect**

### Example Commands

Once connected, try these natural language commands:

```
List my datasets

Show me the data in MY.USER.DATA

Create a PDS called MY.NEW.LIBRARY

Write "Hello World" to MY.TEST.FILE

Delete MY.OLD.FILE

List members in MY.JCL.LIBRARY

Submit job from MY.JCLLIB(MYJOB)

What's the status of job JOB12345?

Show me the output for that job

Cancel job JOB12345
```

---

## Project Structure

```
LegacyGenie/
├── src/                          # MCP Server (Node.js/TypeScript)
│   ├── server/                   # HTTP server
│   ├── zowe/                     # Zowe SDK wrappers
│   │   ├── datasets/             # Dataset operations
│   │   └── jobs/                 # Job operations
│   ├── auth/                     # Authentication
│   ├── config/                   # Configuration
│   └── utils/                    # Utilities
│
├── backend/                      # Backend (Spring Boot/Java)
│   └── src/main/java/com/legacygenie/
│       ├── controller/           # REST controllers
│       ├── service/              # Business logic
│       ├── ai/                   # AI provider integrations
│       ├── mcp/                  # MCP client
│       └── model/                # Data models
│
├── frontend/                     # Frontend (Angular)
│   └── src/app/
│       ├── pages/                # Login, Chat pages
│       ├── components/           # UI components
│       └── services/             # API services
│
├── config/                       # Configuration files
├── .env.example                  # MCP server env template
└── README.md                     # This file
```

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | Angular 17+, TypeScript, SCSS |
| Backend | Spring Boot 3, Java 17 |
| MCP Server | Node.js 20, TypeScript |
| Mainframe SDK | Zowe Node.js SDK |
| AI Integration | Model Context Protocol (MCP) |
| Communication | REST APIs, WebClient |

---

## API Endpoints

### Backend API

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Authenticate with mainframe |
| POST | `/api/auth/logout` | End session |
| POST | `/api/chat` | Send message to AI |
| GET | `/api/health` | Health check |

### MCP Server API

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Health check |
| GET | `/tools/list` | List available tools |
| POST | `/tools/execute` | Execute a tool |

---

## Troubleshooting

### Common Issues

**1. SSL Certificate Error**
```
PKIX path building failed: unable to find valid certification path
```
**Solution**: Toggle "Reject Unauthorized" OFF in the login screen if your mainframe uses self-signed certificates.

---

**2. Connection Refused on Port 4600**
```
Connection refused: localhost:4600
```
**Solution**: Make sure the MCP Server is running (`npm start` in root directory).

---

**3. AI Provider Error**
```
Invalid API key
```
**Solution**: Check your API key in `backend/src/main/resources/application.yml`.

---

**4. CORS Error**
```
Access-Control-Allow-Origin
```
**Solution**: Ensure the backend's `cors.allowed-origins` includes your frontend URL.

---

## Security Notes

- **Never commit API keys** - Use environment variables or the `.example` files
- **SSL Certificates** - In production, always use valid SSL certificates
- **Mainframe Credentials** - Credentials are stored in session only, never persisted
- **Deny Patterns** - Configure `LEGACY_GENIE_DENY_PATTERNS` to restrict access to sensitive datasets

---

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## Roadmap

- [ ] Direct VSAM access via Java/Python SDKs on z/OS
- [ ] Real-time DB2 queries
- [ ] Semantic data layer with copybook parsing
- [ ] USS (Unix System Services) file operations
- [ ] TSO command execution
- [ ] z/OSMF Workflow support

---

## Acknowledgments

- Inspired by [Geniez AI](https://www.geniez.ai/) - the gold standard for AI-mainframe integration
- Built with [Zowe](https://www.zowe.org/) - Open source framework for z/OS
- Powered by [Model Context Protocol (MCP)](https://modelcontextprotocol.io/)

---

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## Contact

Have questions or feedback? Open an issue on GitHub!

---

**Made with ❤️ for the mainframe community**
