import type {AxiosRequestConfig, AxiosResponse} from 'axios';
import axios from 'axios';
import {Message, Modal} from '@arco-design/web-vue';
import {useUserStore} from '@/store';
import {getToken} from '@/utils/auth';
import {tansParams} from '@/utils/common';
import errorCode from '@/utils/error-code';
import cache from '@/plugins/cache';

export interface HttpResponse<T = unknown> {
    msg: string;
    code: number;
    data?: T;
    rows?: T;
}

const baseApi = import.meta.env.VITE_APP_BASE_API || '/dev-api';
axios.defaults.baseURL = baseApi;

axios.interceptors.request.use(
    (config: AxiosRequestConfig) => {
        const token = getToken();
        if (!config.headers) {
            config.headers = {};
        }

        const isTokenDisabled = config.headers.isToken === false;
        const isRepeatSubmit = config.headers.repeatSubmit;
        if (token && !isTokenDisabled) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        if (config.headers.isToken !== undefined) {
            delete config.headers.isToken;
        }
        if (config.headers.repeatSubmit !== undefined) {
            delete config.headers.repeatSubmit;
        }
        if (config.params && config.params.current) {
            config.params.pageNum = config.params.current;
        }
        if (config.params && config.params.isAsc) {
            config.params.isAsc = `${config.params.isAsc}ing`;
        }
        if (config.method === 'get' && config.params) {
            let url = `${config.url}?${tansParams(config.params)}`;
            url = url.slice(0, -1);
            config.params = {};
            config.url = url;
        }
        if (config.params)
            if (!isRepeatSubmit && (config.method === 'post' || config.method === 'put')) {
                const requestObj = {
                    url: config.url,
                    data: typeof config.data === 'object' ? JSON.stringify(config.data) : config.data,
                    time: new Date().getTime(),
                };
                const sessionObj = cache.session.getJSON('sessionObj');
                if (sessionObj === undefined || sessionObj === null || sessionObj === '') {
                    cache.session.setJSON('sessionObj', requestObj);
                } else {
                    const sUrl = sessionObj.url;
                    const sData = sessionObj.data;
                    const sTime = sessionObj.time;
                    const interval = 1000;
                    if (sData === requestObj.data && requestObj.time - sTime < interval && sUrl === requestObj.url) {
                        const message = '数据正在处理，请勿重复提交';
                        console.warn(`[${sUrl}]: ${message}`);
                        return Promise.reject(new Error(message));
                    }
                    cache.session.setJSON('sessionObj', requestObj);
                }
            }
        return config;
    },
    (error) => Promise.reject(error)
);

axios.interceptors.response.use(
    (res: AxiosResponse<HttpResponse>) => {
        const code = res.data.code || 200;
        // @ts-ignore
        const msg = errorCode[code] || res.data.msg || errorCode.default;
        if (res.request.responseType === 'blob' || res.request.responseType === 'arraybuffer') {
            return res.data;
        }
        if (code !== 200) {
            if (code === 401) {
                if (!res.config.url?.includes('/system/user/getInfo')) {
                    Modal.error({
                        title: '系统提示',
                        content: '登录状态已过期，您可以继续留在该页面，或者重新登录',
                        okText: '重新登录',
                        async onOk() {
                            const userStore = useUserStore();
                            await userStore.logout();
                            window.location.reload();
                        },
                    });
                }
            } else if (code === 500) {
                Message.error({content: msg, duration: 5 * 1000});
            } else if (code === 601) {
                Message.warning({content: msg, duration: 5 * 1000});
            } else if (code !== 901) {
                Message.error({content: msg || 'Error', duration: 5 * 1000});
            }
            return Promise.reject(new Error(msg || 'Error'));
        }
        return res.data;
    },
    (error) => {
        Message.error({
            content: error.msg || 'Request Error',
            duration: 5 * 1000,
        });
        return Promise.reject(error);
    }
);

