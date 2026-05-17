# 🚀 Deployment Guide - Debug Assistant

Complete guide for deploying the Debug Assistant web application.

## 📦 Pre-Deployment Checklist

- [ ] Test all features locally
- [ ] Verify API integrations work
- [ ] Test in different browsers
- [ ] Check mobile responsiveness
- [ ] Update version in README.md
- [ ] Create release notes

## 🌐 Deployment Options

### Option 1: GitHub Pages (Recommended - Free)

**Perfect for:** Static hosting, automatic updates, free SSL

```bash
# 1. Create GitHub repository
git init
git add .
git commit -m "Initial release v1.0.0"
git branch -M main
git remote add origin https://github.com/yourusername/debug-assistant.git
git push -u origin main

# 2. Enable GitHub Pages
# Go to: Settings → Pages → Source: main branch → Save

# 3. Your site will be live at:
# https://yourusername.github.io/debug-assistant/
```

**Custom Domain (Optional):**
1. Add `CNAME` file with your domain
2. Configure DNS: `CNAME` record pointing to `yourusername.github.io`
3. Enable HTTPS in GitHub Pages settings

---

### Option 2: Netlify (Easy & Fast)

**Perfect for:** Instant deployment, preview URLs, form handling

```bash
# Method 1: Drag & Drop
# 1. Go to https://app.netlify.com/drop
# 2. Drag the debug-assistant folder
# 3. Done! Site is live

# Method 2: CLI
npm install -g netlify-cli
cd debug-assistant
netlify deploy --prod

# Follow prompts to connect account
# Site will be live at: https://your-site.netlify.app
```

**Custom Domain:**
1. Go to Domain settings in Netlify
2. Add custom domain
3. Update DNS records as instructed

---

### Option 3: Vercel (Fast & Modern)

**Perfect for:** Edge network, instant deployments, analytics

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
cd debug-assistant
vercel --prod

# Follow prompts
# Site will be live at: https://your-site.vercel.app
```

**Features:**
- Automatic HTTPS
- Global CDN
- Analytics dashboard
- Preview deployments

---

### Option 4: Cloudflare Pages

**Perfect for:** Global CDN, DDoS protection, fast performance

```bash
# 1. Push to GitHub (see Option 1)

# 2. Go to https://pages.cloudflare.com
# 3. Connect GitHub repository
# 4. Configure:
#    - Build command: (none)
#    - Build output: /
# 5. Deploy

# Site will be live at: https://your-site.pages.dev
```

---

### Option 5: Self-Hosted

#### Using Nginx

```nginx
# /etc/nginx/sites-available/debug-assistant
server {
    listen 80;
    server_name debug-assistant.yourdomain.com;
    
    root /var/www/debug-assistant;
    index index.html;
    
    location / {
        try_files $uri $uri/ =404;
    }
    
    # Enable gzip compression
    gzip on;
    gzip_types text/css application/javascript application/json;
    
    # Cache static assets
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
    
    # Security headers
    add_header X-Frame-Options "SAMEORIGIN";
    add_header X-Content-Type-Options "nosniff";
    add_header X-XSS-Protection "1; mode=block";
}
```

```bash
# Deploy
sudo cp -r debug-assistant /var/www/
sudo ln -s /etc/nginx/sites-available/debug-assistant /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx

# Enable SSL with Let's Encrypt
sudo certbot --nginx -d debug-assistant.yourdomain.com
```

#### Using Apache

```apache
# /etc/apache2/sites-available/debug-assistant.conf
<VirtualHost *:80>
    ServerName debug-assistant.yourdomain.com
    DocumentRoot /var/www/debug-assistant
    
    <Directory /var/www/debug-assistant>
        Options -Indexes +FollowSymLinks
        AllowOverride All
        Require all granted
    </Directory>
    
    # Enable compression
    <IfModule mod_deflate.c>
        AddOutputFilterByType DEFLATE text/html text/css application/javascript
    </IfModule>
    
    # Cache static assets
    <FilesMatch "\.(js|css|png|jpg|jpeg|gif|ico|svg)$">
        Header set Cache-Control "max-age=31536000, public"
    </FilesMatch>
</VirtualHost>
```

```bash
# Deploy
sudo cp -r debug-assistant /var/www/
sudo a2ensite debug-assistant
sudo systemctl reload apache2

# Enable SSL
sudo certbot --apache -d debug-assistant.yourdomain.com
```

#### Using Docker

Create `Dockerfile`:
```dockerfile
FROM nginx:alpine

# Copy application files
COPY . /usr/share/nginx/html

# Copy custom nginx config (optional)
# COPY nginx.conf /etc/nginx/nginx.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

```bash
# Build and run
docker build -t debug-assistant .
docker run -d -p 8080:80 --name debug-assistant debug-assistant

# Or use Docker Compose
# docker-compose.yml:
version: '3'
services:
  web:
    build: .
    ports:
      - "8080:80"
    restart: unless-stopped
```

---

## 🔧 Configuration

### Environment Setup

No environment variables needed! Everything runs client-side.

### API Keys

Users configure their own API keys in the browser:
1. Click "Configure API" button
2. Select provider (OpenAI/Anthropic)
3. Enter API key (stored in localStorage)

**Note:** API keys never leave the user's browser.

---

## 📊 Analytics (Optional)

### Google Analytics

Add to `index.html` before `</head>`:
```html
<script async src="https://www.googletagmanager.com/gtag/js?id=GA_MEASUREMENT_ID"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'GA_MEASUREMENT_ID');
</script>
```

### Plausible Analytics (Privacy-friendly)

```html
<script defer data-domain="yourdomain.com" src="https://plausible.io/js/script.js"></script>
```

---

## 🔒 Security Best Practices

### Content Security Policy

Add to `index.html`:
```html
<meta http-equiv="Content-Security-Policy" content="
  default-src 'self';
  script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdn.jsdelivr.net;
  style-src 'self' 'unsafe-inline';
  connect-src 'self' https://api.openai.com https://api.anthropic.com;
  img-src 'self' data:;
">
```

### HTTPS Only

Always use HTTPS in production:
- GitHub Pages: Automatic
- Netlify/Vercel: Automatic
- Self-hosted: Use Let's Encrypt (certbot)

---

## 🚀 Quick Deploy Commands

```bash
# GitHub Pages
git push origin main

# Netlify
netlify deploy --prod

# Vercel
vercel --prod

# Docker
docker build -t debug-assistant . && docker run -p 8080:80 debug-assistant

# Simple HTTP Server (testing only)
python -m http.server 8080
# or
npx http-server -p 8080
```

---

## 📝 Post-Deployment

### 1. Test Everything
- [ ] Open the deployed URL
- [ ] Test error analysis
- [ ] Test AI integration (if configured)
- [ ] Test custom patterns
- [ ] Test plugins
- [ ] Test on mobile devices

### 2. Monitor
- Check browser console for errors
- Monitor API usage (if using AI)
- Track user feedback

### 3. Update
```bash
# Make changes
git add .
git commit -m "Update: description"
git push origin main

# Most platforms auto-deploy on push
```

---

## 🐛 Troubleshooting

### Site Not Loading
- Check DNS settings
- Verify deployment completed
- Check browser console for errors
- Clear browser cache

### API Not Working
- Verify API keys are configured
- Check CORS settings
- Test API endpoints separately
- Check browser console for errors

### Performance Issues
- Enable gzip compression
- Use CDN for static assets
- Optimize images
- Enable browser caching

---

## 📞 Support

- GitHub Issues: Report bugs
- Discussions: Ask questions
- Pull Requests: Contribute

---

**Ready to Deploy? Choose your platform and follow the steps above! 🚀**

**Recommended for beginners:** GitHub Pages (free, easy, automatic)  
**Recommended for production:** Netlify or Vercel (fast, reliable, free tier)