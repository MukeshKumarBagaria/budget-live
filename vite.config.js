import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path';
import { fileURLToPath } from 'url';
import tailwindcss from '@tailwindcss/vite'

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default ({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  
  // Extract backend origin from VITE_API_BASE_URL for dev proxy
  const getBackendOrigin = () => {
    const baseUrl = env.VITE_API_BASE_URL;
    if (!baseUrl) return undefined;
    
    // If it's an absolute URL, extract the origin
    if (baseUrl.startsWith('http')) {
      try {
        const url = new URL(baseUrl);
        return `${url.protocol}//${url.host}`;
      } catch {
        return undefined;
      }
    }
    
    return undefined;
  };
  
  // Normalize base path (remove trailing slash for routes)
  const getBasePath = () => {
    const rawBasePath = env.VITE_BASE_PATH || '';
    return rawBasePath === '/' ? '' : rawBasePath.replace(/\/$/, '');
  };

  return defineConfig({
    base: getBasePath() || '/',
    plugins: [
      react(),
      tailwindcss(),
    ],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
    server: {
      port: 5173,
      proxy: {
        '/api': {
          target: getBackendOrigin(),
          changeOrigin: true,
        },
      },
    },
  });
};
