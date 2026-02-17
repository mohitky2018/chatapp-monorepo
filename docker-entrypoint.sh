#!/bin/sh
set -e

cd /var/www/html

if [ ! -f /var/www/html/database/database.sqlite ]; then
    echo "Creating SQLite database..."
    touch /var/www/html/database/database.sqlite
    chown www-data:www-data /var/www/html/database/database.sqlite
fi

if [ ! -f /var/www/html/.env ]; then
    echo "Creating .env from .env.example..."
    cp /var/www/html/.env.example /var/www/html/.env
fi

php artisan key:generate --force --no-interaction 2>/dev/null || true

echo "Running database migrations..."
php artisan migrate --force --no-interaction

if [ ! -f /var/www/html/storage/oauth-private.key ]; then
    echo "Generating Passport encryption keys..."
    php artisan passport:keys --force --no-interaction
fi

chmod 600 /var/www/html/storage/oauth-private.key 2>/dev/null || true
chmod 600 /var/www/html/storage/oauth-public.key 2>/dev/null || true

if ! grep -q "^PASSPORT_CLIENT_ID=" /var/www/html/.env 2>/dev/null || grep -q "^PASSPORT_CLIENT_ID=your-clinet-id" /var/www/html/.env 2>/dev/null; then
    echo "Creating Passport password client..."
    PASSPORT_OUTPUT=$(php artisan passport:client --password --name="ChatApp Password" --no-interaction 2>&1)
    
    CLIENT_ID=$(echo "$PASSPORT_OUTPUT" | grep "Client ID" | sed 's/.*\.\+ //')
    CLIENT_SECRET=$(echo "$PASSPORT_OUTPUT" | grep "Client Secret" | sed 's/.*\.\+ //')
    
    if [ -n "$CLIENT_ID" ] && [ -n "$CLIENT_SECRET" ]; then
        echo "Passport client created: $CLIENT_ID"
        sed -i "s|^PASSPORT_CLIENT_ID=.*|PASSPORT_CLIENT_ID=$CLIENT_ID|" /var/www/html/.env
        sed -i "s|^PASSPORT_CLIENT_SECRET=.*|PASSPORT_CLIENT_SECRET=$CLIENT_SECRET|" /var/www/html/.env
        
        grep -q "^PASSPORT_CLIENT_ID=" /var/www/html/.env || echo "PASSPORT_CLIENT_ID=$CLIENT_ID" >> /var/www/html/.env
        grep -q "^PASSPORT_CLIENT_SECRET=" /var/www/html/.env || echo "PASSPORT_CLIENT_SECRET=$CLIENT_SECRET" >> /var/www/html/.env
    else
        echo "WARNING: Could not extract Passport client credentials"
        echo "$PASSPORT_OUTPUT"
    fi
fi

php artisan config:cache
php artisan route:cache
php artisan view:cache

chown -R www-data:www-data /var/www/html/storage
chown -R www-data:www-data /var/www/html/bootstrap/cache
chown -R www-data:www-data /var/www/html/database

echo "==================================================="
echo "  ChatApp is starting..."
echo "  Frontend: http://localhost"
echo "  Backend API: http://localhost/api"
echo "  WebSocket: ws://localhost/app"
echo "==================================================="

exec /usr/bin/supervisord -c /etc/supervisor/conf.d/supervisord.conf
