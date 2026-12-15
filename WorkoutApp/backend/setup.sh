#!/bin/bash
set -e

cd "$(dirname "$0")"

npm install

# Create .env from the example once.
if [ ! -f .env ]; then
  cp .env.example .env
  echo "Created .env: add the team's project key to AUTH_PROJECT_KEY before starting the backend"
else
  echo ".env already exists, leaving it unchanged"
fi

docker compose up -d --wait
npx prisma migrate deploy

echo "Setup completed. Start the backend with: npm run dev"
