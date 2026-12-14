import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';
import { spawn, type ChildProcess } from 'node:child_process';
import net from 'node:net';

function isPortListening(port: number, host = '127.0.0.1'): Promise<boolean> {
  return new Promise((resolve) => {
    const socket = net.createConnection({ port, host });
    socket.once('connect', () => {
      socket.destroy();
      resolve(true);
    });
    socket.once('error', () => {
      socket.destroy();
      resolve(false);
    });
  });
}

function phpBackendAutoStart(): Plugin {
  let phpProc: ChildProcess | null = null;

  return {
    name: 'php-backend-auto-start',
    configureServer(server) {
      isPortListening(8000, '127.0.0.1').then((running) => {
        if (!running && !phpProc) {
          phpProc = spawn('php', ['-S', '127.0.0.1:8000', 'backend/router.php'], {
            stdio: 'inherit',
            shell: false,
          });
          phpProc.on('error', (err) => {
            console.error('[PHP Backend] Failed to auto-start on 127.0.0.1:8000:', err.message);
          });
        }
      });

      server.httpServer?.once('close', () => {
        if (phpProc && !phpProc.killed) {
          phpProc.kill();
          phpProc = null;
        }
      });
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  base: '/icecream/',
  plugins: [react(), phpBackendAutoStart()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
});
