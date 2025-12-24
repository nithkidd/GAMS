# Netlify CMS (Decap CMS) Integration Guide

## What is Netlify CMS?

Netlify CMS (now called Decap CMS) is a Git-based content management system that provides a user-friendly interface to manage your site's content. All content changes are committed directly to your Git repository.

## Setup Steps

### 1. Enable Netlify Identity

1. Go to your Netlify site dashboard
2. Navigate to **Settings** > **Identity**
3. Click **Enable Identity**

### 2. Configure Git Gateway

1. In Identity settings, scroll down to **Services**
2. Click **Enable Git Gateway**
3. This allows Netlify CMS to commit changes on behalf of users

### 3. Set Registration Preferences

1. In Identity settings, under **Registration preferences**
2. Choose **Invite only** (recommended for security)
3. Or choose **Open** if you want anyone to register

### 4. Invite Users

1. Go to the **Identity** tab in your Netlify dashboard
2. Click **Invite users**
3. Enter email addresses of people who should have CMS access
4. They'll receive an invitation email

### 5. Access the CMS

Once deployed to Netlify, access your CMS at:
```
https://your-site-name.netlify.app/admin/
```

For local development:
```
http://localhost:5173/admin/
```

### 6. Local Development (Optional)

To test the CMS locally with real backend:

1. Install Netlify CLI:
   ```bash
   npm install -g netlify-cli
   ```

2. Run your site with Netlify Dev:
   ```bash
   netlify dev
   ```

3. Access the CMS at the local URL provided

## Content Management

### Products
- Add, edit, and delete products
- Upload product images
- Manage specifications, pricing, and inventory

### Blog Posts
- Create and publish blog posts
- Add featured images and tags
- Write in Markdown format

### Pages
- Edit static pages (About Us, Contact)
- Update site-wide settings

### Settings
- Manage site title, description
- Update logos and social media links

## Content Storage

All content is stored in the `content/` directory:
- `content/products/` - Product data
- `content/blog/` - Blog posts
- `content/pages/` - Static pages
- `content/settings/` - Site configuration

Images are uploaded to `public/images/uploads/`

## Integration with Your App

To use the CMS content in your React app, you'll need to:

1. **Read content files** - Create utility functions to read/parse markdown and YAML files
2. **Use at build time** - Load content during build process
3. **Or use API** - Set up an API to serve content dynamically

### Example: Reading Product Data

```javascript
// utils/contentLoader.js
export async function getProducts() {
  // Implementation depends on your build setup
  // You might use webpack loaders, Vite plugins, or a build script
  const products = await import.meta.glob('../content/products/*.md');
  // Parse and return product data
}
```

## Security Notes

- Only invited users can access the CMS
- All changes are version-controlled in Git
- Content is stored in your repository, not in Netlify
- Use "Invite only" registration for production sites

## Troubleshooting

### Can't log in to CMS
- Ensure Netlify Identity is enabled
- Check that Git Gateway is enabled
- Verify you've been invited (check email)

### Changes not appearing
- CMS commits changes to Git
- Your site needs to rebuild after changes
- Check your Git repository for new commits

### Local CMS not working
- Local backend requires `netlify dev` command
- Or uncomment `local_backend: true` in config.yml for development

## Next Steps

1. Deploy your site to Netlify
2. Enable Identity and Git Gateway
3. Invite team members
4. Start managing content!

For more information, visit:
- [Decap CMS Documentation](https://decapcms.org/docs/)
- [Netlify Identity Documentation](https://docs.netlify.com/visitor-access/identity/)
