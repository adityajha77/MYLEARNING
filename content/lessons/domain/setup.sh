#!/usr/bin/env bash
# From localhost to https://example.com, on one rented Linux server (Ubuntu).
# Not a script to run in one go: run each part by hand and watch what it does.
# Step 1 runs on your laptop. Everything after it runs on the server.

# 1. Rent a virtual machine (VM). Any cloud works: AWS EC2, DigitalOcean, Hetzner, Azure.
#    It is a computer that never sleeps, with a public IP address anyone can reach.
ssh root@203.0.113.10

# 2. Put your apps on it. Each one listens on its own port, as on your laptop.
sudo apt update && sudo apt install -y nodejs npm nginx git   # nvm gives a newer Node if you need one
git clone https://github.com/you/myapp.git ~/myapp
cd ~/myapp/frontend && npm ci && npm run build   # its start script serves on port 8080
cd ~/myapp/backend && npm ci                     # server.js listens on port 3000

# 3. pm2 is the guard. It runs both apps in the background, restarts one that crashes,
#    and starts them again after the server reboots.
sudo npm install -g pm2
cd ~/myapp/frontend && pm2 start npm --name web -- start
cd ~/myapp/backend && pm2 start server.js --name api
pm2 save       # remember these two apps
pm2 startup    # prints one command: run it, and pm2 starts on every boot
# Now http://203.0.113.10:8080 works for anyone. But it is numbers and a port.

# 4. Reverse proxy. nginx answers on port 80 and passes each request to the right app:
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

# 5. A name instead of numbers. Buy a domain from any registrar (Cloudflare, Namecheap,
#    Porkbun, GoDaddy) and add two DNS records in its dashboard. This step is not a command:
#      Type A   Name @     Value 203.0.113.10
#      Type A   Name www   Value 203.0.113.10
#    DNS is the internet's phone book: it turns example.com into your server's IP.
dig +short example.com    # once it prints 203.0.113.10, the name points at your server
# Now http://example.com works.

# 6. HTTPS. certbot gets a free certificate from Let's Encrypt, adds port 443 to the
#    nginx file, and sends every http visit to https. It renews itself before it expires.
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d example.com -d www.example.com
sudo certbot renew --dry-run    # check that renewal will work
# Now https://example.com works, with the lock.
