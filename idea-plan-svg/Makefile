.PHONY: dev test clean

# Default command
all: dev

## --------------------------------------
## Development
## --------------------------------------

dev: 
	@echo "Starting backend and frontend dev servers..."
	@bash scripts/dev.sh

## --------------------------------------
## Testing
## --------------------------------------

test: test-backend test-frontend

test-backend:
	@echo "Running backend tests..."
	@cd backend && python -m venv venv && . venv/bin/activate && pip install -r requirements.txt && pytest -q

test-frontend:
	@echo "Running frontend tests..."
	@cd frontend && npm install && npm run test

## --------------------------------------
## Cleanup
## --------------------------------------

clean:
	@echo "Cleaning up project..."
	@rm -rf backend/venv backend/__pycache__ backend/db.sqlite3
	@rm -rf frontend/node_modules frontend/dist
	@find . -name "__pycache__" -exec rm -rf {} +
	@find . -name ".pytest_cache" -exec rm -rf {} +
	@echo "Cleanup complete."
