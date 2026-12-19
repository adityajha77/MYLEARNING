#!/usr/bin/env bash
# From localhost to https://example.com, on one rented Linux server (Ubuntu).
# Not a script to run in one go: do one step, check the address it gives you, then the next.
# Step 1 runs on your laptop. Everything after it runs on the server.

# 1. Rent a virtual machine (VM). Any cloud works: AWS EC2, DigitalOcean, Hetzner, Azure.
#    It is a computer that never sleeps, with a public IP address anyone can reach.
ssh root@203.0.113.10

# 2. Put your apps on it and start them, exactly as on your laptop.
#    Each one listens on its own port: the frontend on 8080, the backend on 3000.
sudo apt update && sudo apt install -y nodejs npm nginx git   # nvm gives a newer Node if you need one
git clone https://github.com/you/myapp.git ~/myapp
cd ~/myapp/frontend && npm ci && npm run build && npm start &   # serves on port 8080
cd ~/myapp/backend && npm ci && node server.js &                # listens on port 3000
# Now http://203.0.113.10:8080 works for anyone. But it is numbers and a port.

# 3. Reverse proxy. nginx answers on port 80 and passes each request to the right app:
#    paths under /api/ go to the backend on 3000, everything else to the frontend on 8080.
sudo tee /etc/nginx/sites-available/myapp > /dev/null <<'EOF'
server {
    listen 80;
    server_name example.com www.example.com;

    location /api/ {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }

    location / {
        proxy_pass http://127.0.0.1:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
EOF
sudo ln -s /etc/nginx/sites-available/myapp /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx    # check the file, then load it
sudo ufw allow OpenSSH && sudo ufw allow 'Nginx Full' && sudo ufw enable   # open only 22, 80 and 443
# Now http://203.0.113.10 works with no port, and 8080 and 3000 are closed to the outside.

# 4. A name instead of numbers. Buy a domain from any registrar (Cloudflare, Namecheap,
#    Porkbun, GoDaddy) and add two DNS records in its dashboard. This step is not a command:
#      Type A   Name @     Value 203.0.113.10
#      Type A   Name www   Value 203.0.113.10
#    DNS is the internet's phone book: it turns example.com into your server's IP.
dig +short example.com    # once it prints 203.0.113.10, the name points at your server
# Now http://example.com works.

# 5. HTTPS. certbot gets a free certificate from Let's Encrypt, adds port 443 to the
#    nginx file, and sends every http visit to https. It renews itself before it expires.
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d example.com -d www.example.com
sudo certbot renew --dry-run    # check that renewal will work
# Now https://example.com works, with the lock.

# 6. pm2 is the guard. The apps from step 2 stop when you log out, crash, or the server
#    reboots. pm2 runs them in the background and brings them back every time.
kill %1 %2                        # stop the two apps started by hand in step 2
sudo npm install -g pm2
cd ~/myapp/frontend && pm2 start npm --name web -- start
cd ~/myapp/backend && pm2 start server.js --name api
pm2 save       # remember these two apps
pm2 startup    # prints one command: run it, and pm2 starts on every boot
# Now https://example.com stays up, for good.
