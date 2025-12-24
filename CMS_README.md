# 🎮 GAMS - Netlify CMS Integration

Your e-commerce site now has a powerful content management system integrated!

## 📁 What's Been Added

### CMS Admin Interface
- **Location**: `/public/admin/`
- **Files**:
  - `index.html` - CMS admin interface
  - `config.yml` - CMS configuration

### Content Directories
- `content/products/` - Product listings
- `content/blog/` - Blog posts and news
- `content/pages/` - Static pages (About, Contact)
- `content/settings/` - Site-wide settings

### Utilities
- `src/utils/cmsLoader.js` - Helper functions to load CMS content

## 🚀 Quick Start

### For Deployment on Netlify

1. **Push to GitHub/GitLab**
   ```bash
   git add .
   git commit -m "Add Netlify CMS integration"
   git push origin main
   ```

2. **Deploy to Netlify**
   - Connect your repository to Netlify
   - Deploy your site

3. **Enable Netlify Identity**
   - Go to Site Settings → Identity
   - Click "Enable Identity"

4. **Enable Git Gateway**
   - In Identity settings → Services
   - Enable "Git Gateway"

5. **Invite Users**
   - Identity tab → Invite users
   - Add email addresses of CMS users

6. **Access CMS**
   - Visit `https://your-site.netlify.app/admin/`
   - Log in with invited credentials

### For Local Development

**Option 1: Use Netlify Dev (Recommended)**
```bash
npm install -g netlify-cli
netlify login
netlify link
netlify dev
```
Then visit the local URL provided and add `/admin/`

**Option 2: Local Backend Mode**
1. Uncomment `local_backend: true` in `/public/admin/config.yml`
2. Run `npx netlify-cms-proxy-server` in one terminal
3. Run `npm run dev` in another terminal
4. Visit `http://localhost:5173/admin/`

## 📝 Content Management

### Managing Products

1. Go to `/admin/` and log in
2. Click "Products" in the sidebar
3. Click "New Product" to add items
4. Fill in:
   - Product name, description, price
   - Category, brand, stock quantity
   - Upload product images
   - Add specifications (processor, RAM, etc.)
5. Click "Publish" to save

### Managing Blog Posts

1. Click "Blog Posts" in the CMS
2. Create posts with markdown formatting
3. Add featured images and tags
4. Schedule or publish immediately

### Editing Pages

- Edit About Us and Contact pages
- Update content in markdown format
- Changes commit directly to Git

### Site Settings

- Update site title and description
- Change logos and branding
- Manage social media links

## 🔌 Using CMS Content in Your React App

### Current Setup

Your app currently uses Supabase for products. You have two options:

**Option A: Keep Supabase, Use CMS for Other Content**
- Use CMS for blog posts, pages, and settings
- Keep products in Supabase database
- Best for dynamic e-commerce needs

**Option B: Migrate to CMS for All Content**
- Use CMS for products, blog, and pages
- Content stored as files in Git
- Simpler setup, version-controlled content

### Loading CMS Content

The `src/utils/cmsLoader.js` file provides utilities:

```javascript
import { loadProducts, loadBlogPosts, loadSettings } from './utils/cmsLoader';

// Load products
const products = await loadProducts();

// Load blog posts
const posts = await loadBlogPosts();

// Load settings
const settings = await loadSettings();
```

**Note**: You'll need to implement the actual loading logic based on your build setup. See the file for implementation options.

### Implementation Options

**1. Build-Time Generation**
Create a script to convert markdown to JSON during build:

```javascript
// scripts/generateContent.js
import fs from 'fs';
import path from 'path';
import { parseFrontmatter } from '../src/utils/cmsLoader.js';

const productsDir = './content/products';
const files = fs.readdirSync(productsDir);
const products = files.map(file => {
  const content = fs.readFileSync(path.join(productsDir, file), 'utf-8');
  const { data } = parseFrontmatter(content);
  return { slug: file.replace('.md', ''), ...data };
});

fs.writeFileSync('./src/data/products.json', JSON.stringify(products, null, 2));
```

**2. Vite Plugin**
Use `vite-plugin-markdown` or `vite-plugin-md`:

```bash
npm install -D vite-plugin-markdown
```

**3. API Route**
Create a Netlify function to serve content dynamically.

## 🔒 Security

- CMS access requires Netlify Identity authentication
- All users must be invited
- Content changes are version-controlled
- No database required - all content in Git

## 📦 Content Storage

- **Products**: Markdown files in `content/products/`
- **Blog**: Markdown files in `content/blog/`
- **Images**: Uploaded to `public/images/uploads/`
- **Settings**: YAML files in `content/settings/`

## 🎨 Customizing the CMS

Edit `/public/admin/config.yml` to:
- Add new content collections
- Modify field types
- Change upload paths
- Add custom widgets

## 📚 Resources

- [Decap CMS Documentation](https://decapcms.org/docs/)
- [Netlify Identity Docs](https://docs.netlify.com/visitor-access/identity/)
- [Configuration Options](https://decapcms.org/docs/configuration-options/)
- [Widget Types](https://decapcms.org/docs/widgets/)

## 🆘 Troubleshooting

**"Error loading config.yml"**
- Check file is in `/public/admin/config.yml`
- Verify YAML syntax is correct

**Can't log in**
- Ensure Netlify Identity is enabled
- Check you've been invited
- Try the invitation link in your email

**Content not updating**
- CMS commits to Git
- Site needs to rebuild after changes
- Check your repository for new commits

**Local development issues**
- Use `netlify dev` for full functionality
- Or enable `local_backend` mode in config

---

Need help? Check `NETLIFY_CMS_SETUP.md` for detailed setup instructions!
