# Deployment Guide

## 🚀 Quick Deploy Options

### Option 1: Netlify (Recommended)

1. **Via Drag & Drop:**
   - Go to [netlify.com](https://netlify.com)
   - Drag the entire project folder to Netlify
   - Your site will be live instantly!

2. **Via Git:**
   - Push code to GitHub
   - Connect GitHub repo to Netlify
   - Auto-deploy on every commit

### Option 2: Vercel

1. **Via CLI:**
   ```bash
   npx vercel --prod
   ```

2. **Via Dashboard:**
   - Go to [vercel.com](https://vercel.com)
   - Import from GitHub
   - Deploy automatically

### Option 3: GitHub Pages

1. **Enable GitHub Pages:**
   - Go to repository Settings
   - Enable Pages from main branch
   - Access via: `username.github.io/ai-code-docs-generator`

## 📁 Files to Deploy

Make sure these files are included:
- `index.html` (main application)
- `script.js` (functionality)
- `README.md` (documentation)
- `netlify.toml` (deployment config)
- `.gitignore` (git configuration)

## 🔧 Configuration

The application is a static site with no build process required. All dependencies are loaded via CDN:
- TailwindCSS
- Lucide Icons
- Google Fonts

## 🌐 Custom Domain (Optional)

After deployment, you can add a custom domain:
1. Purchase domain from any registrar
2. Add CNAME record pointing to your deployment URL
3. Configure custom domain in hosting platform

## 📊 Performance Tips

- All assets are loaded from CDN for optimal performance
- Application is fully responsive
- Dark/light mode support
- Optimized for Core Web Vitals
