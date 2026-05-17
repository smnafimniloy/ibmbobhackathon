# 🚀 Release Guide - Debug Assistant

Complete guide for releasing and deploying the Debug Assistant system.

## 📦 Release Checklist

- [ ] Test all features locally
- [ ] Update version numbers
- [ ] Update documentation
- [ ] Build production assets
- [ ] Test in different browsers
- [ ] Create release notes
- [ ] Tag release in git
- [ ] Deploy to hosting
- [ ] Publish VS Code extension

## 🌐 Web Application Release

### Option 1: Static Hosting (Recommended)

#### GitHub Pages
```bash
# 1. Create GitHub repository
git init
git add .
git commit -m "Initial release v1.0.0"
git branch -M main
git remote add origin https://github.com/yourusername/debug-assistant.git
git push -u origin main

# 2. Enable GitHub Pages
# Go to Settings → Pages → Source: main branch → Save

# 3. Access at: https://yourusername.github.io/debug-assistant/
```

#### Netlify
```bash
# 1. Install Netlify CLI
npm install -g netlify-cli

# 2. Deploy
cd debug-assistant
netlify deploy --prod

# Follow prompts to connect to Netlify account
# Site will be live at: https://your-site.netlify.app
```

#### Vercel
```bash
# 1. Install Vercel CLI
npm install -g vercel

# 2. Deploy
cd debug-assistant
vercel --prod

# Follow prompts
# Site will be live at: https://your-site.vercel.app
```

#### Cloudflare Pages
```bash
# 1. Create account at pages.cloudflare.com
# 2. Connect GitHub repository
# 3. Configure build settings:
#    - Build command: (none)
#    - Build output directory: /
# 4. Deploy automatically on push
```

### Option 2: Self-Hosted

#### Using Nginx
```nginx
# /etc/nginx/sites-available/debug-assistant
server {
    listen 80;
    server_name debug-assistant.yourdomain.com;
    
    root /var/www/debug-assistant;
    index index-enhanced.html index.html;
    
    location / {
        try_files $uri $uri/ =404;
    }
    
    # Enable gzip compression
    gzip on;
    gzip_types text/css application/javascript;
    
    # Cache static assets
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

```bash
# Deploy
sudo cp -r debug-assistant /var/www/
sudo ln -s /etc/nginx/sites-available/debug-assistant /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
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
```

### Option 3: Docker Container

Create `Dockerfile`:
```dockerfile
FROM nginx:alpine

# Copy application files
COPY debug-assistant /usr/share/nginx/html

# Copy custom nginx config (optional)
# COPY nginx.conf /etc/nginx/nginx.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

```bash
# Build and run
docker build -t debug-assistant .
docker run -d -p 8080:80 debug-assistant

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

## 🔌 VS Code Extension Release

### 1. Prepare Extension

```bash
cd debug-assistant/vscode-extension

# Install dependencies
npm install

# Update version in package.json
# "version": "1.0.0"

# Add icon (128x128 PNG)
# Save as icon.png in extension root
```

### 2. Package Extension

```bash
# Install vsce (VS Code Extension Manager)
npm install -g @vscode/vsce

# Package extension
vsce package

# This creates: debug-assistant-1.0.0.vsix
```

### 3. Test Extension Locally

```bash
# Install in VS Code
code --install-extension debug-assistant-1.0.0.vsix

# Or via VS Code UI:
# Extensions → ... menu → Install from VSIX
```

### 4. Publish to Marketplace

#### Create Publisher Account
```bash
# 1. Go to https://marketplace.visualstudio.com/manage
# 2. Sign in with Microsoft account
# 3. Create publisher (e.g., "your-publisher-name")
```

#### Get Personal Access Token
```bash
# 1. Go to https://dev.azure.com/
# 2. User Settings → Personal Access Tokens
# 3. Create new token with "Marketplace (Manage)" scope
# 4. Copy token (save securely!)
```

#### Publish Extension
```bash
# Login to publisher account
vsce login your-publisher-name
# Enter Personal Access Token when prompted

# Publish extension
vsce publish

# Or publish specific version
vsce publish 1.0.0

# Or publish minor/major version
vsce publish minor  # 1.0.0 → 1.1.0
vsce publish major  # 1.0.0 → 2.0.0
```

### 5. Alternative: Open VSX Registry

For VS Codium and other VS Code alternatives:

```bash
# Install ovsx CLI
npm install -g ovsx

# Get access token from https://open-vsx.org/user-settings/tokens

# Publish
ovsx publish debug-assistant-1.0.0.vsix -p YOUR_ACCESS_TOKEN
```

## 📝 Version Management

### Semantic Versioning

Follow [SemVer](https://semver.org/):
- **MAJOR** (1.0.0 → 2.0.0): Breaking changes
- **MINOR** (1.0.0 → 1.1.0): New features, backward compatible
- **PATCH** (1.0.0 → 1.0.1): Bug fixes

### Update Version Numbers

```bash
# Web app: Update in README.md
# Version: 1.0.0

# VS Code extension: Update package.json
{
  "version": "1.0.0"
}
```

### Git Tagging

```bash
# Create annotated tag
git tag -a v1.0.0 -m "Release version 1.0.0"

# Push tags
git push origin v1.0.0

# Or push all tags
git push --tags
```

## 📋 Release Notes Template

Create `CHANGELOG.md`:

```markdown
# Changelog

## [1.0.0] - 2026-05-17

### Added
- Initial release
- Rule-based error analysis
- AI integration (OpenAI, Anthropic)
- Code sandbox execution
- Error history tracking
- VS Code extension
- Multi-language support

### Features
- 🤖 AI-powered analysis
- 🧪 Code execution sandbox
- 📚 History tracking
- 💻 VS Code integration
- 🌐 Web interface

### Supported Languages
- JavaScript, TypeScript, Python
- Java, C#, PHP, Ruby, Go, Rust
```

## 🔒 Security Considerations

### Before Release

1. **Remove sensitive data**
   ```bash
   # Check for API keys, tokens, passwords
   grep -r "sk-" .
   grep -r "api_key" .
   ```

2. **Add .gitignore**
   ```gitignore
   node_modules/
   *.vsix
   .env
   .DS_Store
   ```

3. **Sanitize code**
   - Remove console.log statements
   - Remove debug code
   - Validate all inputs

4. **Security headers** (for web hosting)
   ```nginx
   add_header X-Frame-Options "SAMEORIGIN";
   add_header X-Content-Type-Options "nosniff";
   add_header X-XSS-Protection "1; mode=block";
   ```

## 📊 Analytics (Optional)

### Google Analytics

Add to `index-enhanced.html`:
```html
<!-- Google Analytics -->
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

## 🎯 Post-Release

### 1. Announce Release

- GitHub Releases page
- Social media (Twitter, LinkedIn)
- Dev.to, Hashnode blog posts
- Reddit (r/webdev, r/programming)
- Hacker News

### 2. Monitor

- Check error logs
- Monitor user feedback
- Track analytics
- Watch GitHub issues

### 3. Gather Feedback

- Create feedback form
- Monitor VS Code extension reviews
- Check GitHub issues/discussions
- User surveys

## 🔄 Update Process

### Web App Updates

```bash
# 1. Make changes
# 2. Test locally
# 3. Commit changes
git add .
git commit -m "Update: description"

# 4. Update version
# Edit README.md version number

# 5. Push to hosting
git push origin main

# GitHub Pages/Netlify/Vercel auto-deploy
```

### VS Code Extension Updates

```bash
# 1. Make changes
# 2. Update version in package.json
# 3. Update CHANGELOG.md
# 4. Package and publish
vsce publish patch  # or minor/major
```

## 📦 Distribution Channels

### Web App
- ✅ GitHub Pages (Free)
- ✅ Netlify (Free tier)
- ✅ Vercel (Free tier)
- ✅ Cloudflare Pages (Free)
- ✅ Self-hosted

### VS Code Extension
- ✅ VS Code Marketplace (Official)
- ✅ Open VSX Registry (Alternative)
- ✅ Direct .vsix distribution

### Additional
- 📦 npm package (optional)
- 🐳 Docker Hub (optional)
- 📱 Progressive Web App (PWA)

## 🎓 Best Practices

1. **Test thoroughly** before release
2. **Document everything** clearly
3. **Version consistently** using SemVer
4. **Communicate changes** via changelog
5. **Monitor performance** post-release
6. **Respond to feedback** quickly
7. **Keep dependencies updated**
8. **Maintain security** patches

## 🆘 Troubleshooting

### Web App Not Loading
- Check browser console for errors
- Verify all files are uploaded
- Check file permissions (644 for files, 755 for directories)
- Clear browser cache

### VS Code Extension Issues
- Check extension logs (Help → Toggle Developer Tools)
- Verify package.json is valid
- Test in clean VS Code instance
- Check marketplace status

### API Integration Problems
- Verify API keys are not exposed
- Check CORS settings
- Test API endpoints separately
- Monitor rate limits

## 📞 Support

After release, provide support via:
- GitHub Issues
- Email support
- Documentation site
- Community Discord/Slack

---

**Ready to Release? Follow this checklist and you're good to go! 🚀**
