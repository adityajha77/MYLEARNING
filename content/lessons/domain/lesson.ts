import type { Lesson } from "../types";

export const lesson: Lesson = {
  slug: "domain",
  tag: "Localhost to domain",
  title: "The journey from localhost to a domain name",
  summary: "Your app runs on localhost:8080 and only you can see it. Six steps put it on https://your-name.com: a server, pm2, nginx, DNS and certbot.",
  side: "DevOps",
  shelf: "hosting",
  date: "2026-12-19",
  bloom: "glass",
  file: "setup.sh",
  source: {
    before: "The certificate step uses",
    label: "certbot",
    href: "https://certbot.eff.org/",
    after: ", the free tool from the EFF that gets and renews Let's Encrypt certificates.",
  },
  steps: [
    {
      title: "Rent a computer that never sleeps",
      text: "localhost means this computer, so nobody else can open it. A virtual machine is a computer in a data centre with a public IP address, and you log in with ssh.",
      from: "# 1. Rent a virtual machine",
      to: "ssh root@203.0.113.10",
      key: "ssh root@203.0.113.10",
    },
    {
      title: "Run both apps on their own ports",
      text: "Copy the code over and build it, exactly as on your laptop. The frontend listens on 8080 and the backend on 3000. One server can run many apps, one per port.",
      from: "# 2. Put your apps on it.",
      to: "cd ~/myapp/backend && npm ci",
      key: "npm run build",
    },
    {
      title: "Let pm2 guard them",
      text: "Close the terminal and a plain npm start dies with it. pm2 keeps both apps running in the background, restarts one that crashes, and brings them back after a reboot.",
      from: "# 3. pm2 is the guard.",
      to: "# Now http://203.0.113.10:8080 works",
      key: "pm2 startup",
    },
    {
      title: "Put nginx in front as a reverse proxy",
      text: "Nobody types a port. nginx listens on port 80, the web's default, reads the path and passes /api/ to 3000 and the rest to 8080. The firewall then closes 8080 and 3000 to the outside.",
      from: "# 4. Reverse proxy.",
      to: "# Now http://203.0.113.10 works",
      key: "proxy_pass http://127.0.0.1:3000;",
    },
    {
      title: "Point a domain name at the server",
      text: "Buy a name, then add an A record that says example.com lives at 203.0.113.10. DNS is the phone book browsers check before they connect.",
      from: "# 5. A name instead of numbers.",
      to: "# Now http://example.com works.",
      key: "Type A   Name @     Value 203.0.113.10",
    },
    {
      title: "Get the lock with certbot",
      text: "certbot proves you own the name, fetches a free Let's Encrypt certificate, and edits nginx to serve https on port 443. That is the s in https.",
      from: "# 6. HTTPS.",
      to: "# Now https://example.com works",
      key: "sudo certbot --nginx -d example.com -d www.example.com",
    },
  ],
  takeaways: [
    { title: "Every part of the URL has a job", text: "https comes from certbot, the name from DNS, the hidden port 443 from nginx, and the path decides which app answers." },
    { title: "Only nginx faces the internet", text: "Your apps listen on local ports behind it. Open 22, 80 and 443 in the firewall and nothing else." },
    { title: "Check each step before the next", text: "The IP and port, then the IP alone, then the name, then https. When something breaks, you know which layer did it." },
  ],
};
