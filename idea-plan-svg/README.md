# Idea to Plan SVG Application

This project turns a user's idea (from text) into structured JSON and visual SVG diagrams for 'Idea Understanding' and 'Task Planning'. It uses a Python/FastAPI backend and a React/Vite frontend.

![Screenshot Placeholder](https://via.placeholder.com/1200x600.png?text=App+Screenshot)

## Tech Stack

- **Backend**: Python 3.11+, FastAPI, Pydantic, OpenAI, lxml, aqlite
- **Frontend**: React, Vite, TypeScript, React Flow, Zustand, TailwindCSS, elkjs
- **LLM**: gpt-4.1-mini

## Features

- **Idea Analysis**: Enter an idea and get a structured JSON output with key entities, flows, and AI feedback.
- **Task Planning**: Generate a detailed task plan from the analyzed idea.
- **SVG Generation**: Create clean, deterministic SVG diagrams from the JSON data.
- **Interactive Editor**: View and interact with the generated diagrams using React Flow.
- **SVG QA**: Validate and attempt to auto-fix generated SVGs.
- **Persistence**: Saves ideas and generated artifacts in a local SQLite database.

---

## Getting Started

### Prerequisites

- **Python 3.11+**: Make sure `python3` and `pip` are in your PATH.
- **Node.js 20+**: Make sure `node` and `npm` are in your PATH.
- **Make**: For running the helper commands.

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd idea-plan-svg
```

### 2. Configure Environment

Copy the example environment file and add your OpenAI API key.

```bash
cp .env.example .env
```

Now, edit `.env` and set your `OPENAI_API_KEY`.

```
# .env
OPENAI_API_KEY="your-openai-api-key-here"
```

### 3. Setup & Run

The easiest way to get started is to use the `make dev` command. This will:
1. Create a Python virtual environment for the backend.
2. Install all Python dependencies from `requirements.txt`.
3. Install all Node.js dependencies for the frontend.
4. Concurrently start the backend (FastAPI on port 8000) and frontend (Vite on port 5173) servers.

```bash
make dev
```

Your application should now be running. 
- Frontend is accessible at **http://localhost:5173**
- Backend API is running on **http://localhost:8000**

### 4. How to Use

1.  **Enter an Idea**: Use the text area on the left to type or paste your idea.
2.  **Analyze Idea**: Click "Analyze Idea". The backend will call OpenAI and generate a structured `SCHEMA_UNDERSTAND` JSON.
3.  **View Graph**: The frontend will use `elkjs` to create a layout and `React Flow` to display the graph of entities and flows.
4.  **Generate Plan**: Click "Generate Plan". This sends the idea JSON to the backend to generate a `SCHEMA_PLAN`.
5.  **Preview SVG**: Click "Preview SVG" to have the backend generate and return a final SVG. This will replace the React Flow graph with the SVG preview.
6.  **Export**: Use the export buttons to download the generated SVG or a PNG version.

---

## Development & Testing

### Running Tests

To run both backend and frontend tests:

```bash
make test
```

This command will execute `pytest` for the backend and `vitest` for the frontend.

### Available Scripts (Makefile)

- `make dev`: Start both development servers.
- `make test`: Run all tests.
- `make test-backend`: Run only backend tests.
- `make test-frontend`: Run only frontend tests.
- `make clean`: Remove all generated files (venv, node_modules, etc.).
