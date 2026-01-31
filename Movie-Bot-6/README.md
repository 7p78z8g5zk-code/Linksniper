# Telegram Movie Bot

This project implements a Telegram Bot that interacts with a PHP API to manage a movie list.

## Prerequisites

- Python 3
- PHP
- Telegram Bot Token

## Configuration

Ensure the following environment variables are set (or use a `.env` file):

- `BOT_TOKEN`: Your Telegram Bot API Token.
- `ADMIN_USER_ID`: The Telegram User ID authorized to add movies.
- `PHP_API_URL`: URL where `movies.php` is accessible (default: `http://localhost:8000/movies.php`).

## Running the Application

### 1. Start the PHP API

Run the built-in PHP server to serve the API:

```bash
php -S localhost:8000 movies.php
```

### 2. Start the Telegram Bot

Run the Python bot script:

```bash
python3 bot.py
```

### 3. Web Status Page

The Node.js application (`npm run dev`) serves a simple status page explaining how to use the bot.

## Files

- `bot.py`: Python script for the Telegram bot (Long Polling).
- `movies.php`: PHP API for searching and adding movies.
- `movies.json`: JSON storage for movies.
