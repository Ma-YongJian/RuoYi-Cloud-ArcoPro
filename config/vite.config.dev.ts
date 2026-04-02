import type { IncomingMessage } from 'http';
import { mergeConfig } from 'vite';
import eslint from 'vite-plugin-eslint';
import baseConfig from './vite.config.base';

/** 与下方 server.port 一致；用于把后端绝对重定向改回经 dev-api 反代，避免 iframe 落到 :8080 触发 X-Frame-Options */
const DEV_SERVER_PORT = 8991;

export default mergeConfig(
    {
        mode: 'development',
        server: {
            // 是否自动在浏览器打开
            open: true,
            // 端口
            port: DEV_SERVER_PORT,
            // 是否开启 https
            https: false,
            fs: {
                strict: true,
            },
            // 设置反向代理，跨域
            proxy: {
                '/dev-api': {
                    target: `http://localhost:8080`,
                    changeOrigin: true,
                    secure: false,
                    rewrite: (path: string) => path.replace(/^\/dev-api/, ''),
                    configure(proxy) {
                        proxy.on(
                            'proxyRes',
                            (proxyRes, req: IncomingMessage) => {
                                const loc = proxyRes.headers.location;
                                if (loc && typeof loc === 'string') {
                                    if (loc.startsWith('http://localhost:8080')) {
                                        proxyRes.headers.location = loc.replace(
                                            'http://localhost:8080',
                                            `http://localhost:${DEV_SERVER_PORT}/dev-api`
                                        );
                                    } else if (
                                        loc.startsWith('/') &&
                                        !loc.startsWith('//') &&
                                        !loc.startsWith('/dev-api')
                                    ) {
                                        proxyRes.headers.location = `/dev-api${loc}`;
                                    }
                                }
                                delete proxyRes.headers['x-frame-options'];
                            }
                        );
                    },
                },
            },
        },
        plugins: [
            eslint({
                cache: false,
                include: ['src/**/*.ts', 'src/**/*.tsx', 'src/**/*.vue'],
                exclude: ['node_modules'],
            }),
        ],
    },
    baseConfig
);
