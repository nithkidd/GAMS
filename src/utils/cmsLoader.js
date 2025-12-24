/**
 * Content Management System Utilities
 * 
 * These utilities help you load and parse content from Netlify CMS.
 * Content is stored in markdown files with frontmatter in the /content directory.
 */

/**
 * Parse frontmatter from markdown content
 * @param {string} content - The raw markdown content
 * @returns {Object} - Object containing frontmatter data and markdown body
 */
export function parseFrontmatter(content) {
  const frontmatterRegex = /^---\s*\n([\s\S]*?)\n---\s*\n([\s\S]*)$/;
  const match = content.match(frontmatterRegex);

  if (!match) {
    return { data: {}, content: content };
  }

  const [, frontmatter, markdown] = match;
  const data = {};

  // Parse YAML-like frontmatter
  frontmatter.split('\n').forEach(line => {
    const colonIndex = line.indexOf(':');
    if (colonIndex > 0) {
      const key = line.substring(0, colonIndex).trim();
      let value = line.substring(colonIndex + 1).trim();

      // Remove quotes
      if ((value.startsWith('"') && value.endsWith('"')) || 
          (value.startsWith("'") && value.endsWith("'"))) {
        value = value.slice(1, -1);
      }

      // Convert numbers
      if (!isNaN(value) && value !== '') {
        value = parseFloat(value);
      }

      // Convert booleans
      if (value === 'true') value = true;
      if (value === 'false') value = false;

      data[key] = value;
    }
  });

  return { data, content: markdown.trim() };
}

/**
 * Load all products from the CMS
 * Note: In a real implementation, you'd need to set up a build process
 * to convert markdown files to JSON or use a plugin like vite-plugin-markdown
 * 
 * For now, this is a placeholder that shows the expected structure.
 */
export async function loadProducts() {
  // This would need to be implemented based on your build setup
  // Options:
  // 1. Use import.meta.glob with Vite
  // 2. Use a build script to convert MD to JSON
  // 3. Use a Vite plugin like vite-plugin-markdown
  
  console.warn('loadProducts: You need to implement content loading based on your build setup');
  
  // Example return structure:
  return [
    {
      slug: 'asus-rog-strix-g15',
      title: 'ASUS ROG Strix G15 Gaming Laptop',
      description: 'High-performance gaming laptop...',
      price: 1599.99,
      category: 'Laptop',
      brand: 'ASUS',
      stock: 15,
      featured: true,
      image: '/images/uploads/asus-rog-strix-g15.jpg',
      specifications: {
        processor: 'AMD Ryzen 9 5900HX',
        ram: '16GB DDR4',
        storage: '1TB NVMe SSD',
        graphics: 'NVIDIA GeForce RTX 3070 8GB',
        display: '15.6" FHD',
        resolution: '1920x1080',
        refreshRate: '300Hz',
      }
    }
  ];
}

/**
 * Load blog posts from the CMS
 */
export async function loadBlogPosts() {
  console.warn('loadBlogPosts: You need to implement content loading based on your build setup');
  return [];
}

/**
 * Load a specific page content
 * @param {string} pageName - Name of the page (e.g., 'about', 'contact')
 */
export async function loadPage(pageName) {
  console.warn('loadPage: You need to implement content loading based on your build setup');
  return { title: '', content: '' };
}

/**
 * Load site settings
 */
export async function loadSettings() {
  console.warn('loadSettings: You need to implement content loading based on your build setup');
  return {
    site_title: 'GAMS - Gaming & Computing Store',
    site_description: 'Your one-stop shop for gaming equipment',
    logo: '/images/logo.png',
    footer_text: '© 2025 GAMS. All rights reserved.',
    social_media: {
      facebook: '',
      twitter: '',
      instagram: '',
      linkedin: ''
    }
  };
}

// Vite-specific implementation example (uncomment and modify as needed):
/*
const productFiles = import.meta.glob('../content/products/*.md', { as: 'raw', eager: true });

export function loadProducts() {
  const products = [];
  
  for (const path in productFiles) {
    const content = productFiles[path];
    const { data } = parseFrontmatter(content);
    const slug = path.split('/').pop().replace('.md', '');
    
    products.push({
      slug,
      ...data
    });
  }
  
  return products;
}
*/
