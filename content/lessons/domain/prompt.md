Walk me through putting my app online, from localhost to https on my own domain name.

My setup
- A frontend that runs on port 8080 and a backend that runs on port 3000 (change these to mine).
- One rented Ubuntu server (a VM) with a public IP, and a domain I have bought or will buy.

Explain the journey in six steps, and for each one say what problem it solves and how to check it worked:
1. Why localhost only works for me, and what a VM with a public IP changes. Log in with ssh.
2. Install Node, git and nginx. Clone, install, build and start both apps by hand, and open http://IP:8080.
3. nginx as a reverse proxy on port 80: send /api/ to 127.0.0.1:3000 and everything else to 127.0.0.1:8080, with the Host and X-Forwarded-For headers. Test with nginx -t, reload, then open only ports 22, 80 and 443 with ufw.
4. DNS: two A records (@ and www) pointing at the server IP, and how to check with dig.
5. HTTPS with certbot --nginx for both names, and certbot renew --dry-run.
6. pm2 last, as the guard: explain why apps started by hand stop on logout, crash or reboot, then stop them and start both with pm2, pm2 save and pm2 startup.

Then break down one URL, https://example.com/api/users, and say which step provides each part: the scheme, the name, the hidden port and the path.

Rules
- Commands in one bash file, with short comments, in the order I run them.
- After each step, say which address now works (http://IP:8080, http://IP, http://name, https://name, and https://name that stays up).
- Use example.com and 203.0.113.10 as placeholders.

Check before you finish
- No command needs a value I have not been told to replace.
- The nginx file passes nginx -t.
