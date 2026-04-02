import type {Router} from 'vue-router';

let appRouter: Router | null = null;

/** 在 main.ts 中于 createApp 之前调用，避免 store / guard 与 router 模块循环依赖 */
export function setAppRouter(router: Router): void {
  appRouter = router;
}

export function getAppRouter(): Router | null {
  return appRouter;
}
