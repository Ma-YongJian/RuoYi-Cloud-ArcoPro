import axios from 'axios';
import {RouteRecordNormalized} from "vue-router";
import {UserAction} from "@/store/modules/user/types";

export interface LoginData {
    username: string;
    password: string;
    code: string;
    uuid: string;
}

export interface LoginRes {
    token: string;
}

export function login(data: LoginData) {
    return axios({
        method: 'post',
        url: '/auth/login',
        headers: {
            isToken: false,
            repeatSubmit: false
        },
        data
    } as any);
}

export function logout() {
    return axios({
        url: '/auth/logout',
        method: 'delete'
    });
}

export function getUserInfo() {
    return axios.get<UserAction>('/system/user/getInfo');
}

export function getMenuList() {
    return axios.get<RouteRecordNormalized[]>('/system/menu/getRouters');
}
