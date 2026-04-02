import axios from 'axios';

export interface NoticeRecord {
    createBy?: string;
    createTime?: string;
    updateBy?: string;
    updateTime?: any;
    remark?: string;
    noticeId?: number;
    noticeTitle?: string;
    noticeType?: string;
    noticeContent?: string;
    status?: string;
}

/** 顶部通知列表项（含已读标记，与 RuoYi listTop 一致） */
export interface NoticeTopRecord {
    noticeId: number;
    noticeTitle?: string;
    noticeType?: string;
    noticeContent?: string;
    createBy?: string;
    createTime?: string;
    isRead?: boolean;
}

export interface NoticeListTopBody {
    data?: NoticeTopRecord[];
    unreadCount?: number;
}

// 查询公告列表
export function listNotice(query: any) {
    return axios({
        url: '/system/notice/list',
        method: 'get',
        params: query
    })
}

// 查询公告详细
export function getNotice(noticeId: number) {
    return axios({
        url: `/system/notice/${noticeId}`,
        method: 'get'
    })
}

// 新增公告
export function addNotice(data: NoticeRecord) {
    return axios({
        url: '/system/notice',
        method: 'post',
        data
    })
}

// 修改公告
export function updateNotice(data: NoticeRecord) {
    return axios({
        url: '/system/notice',
        method: 'put',
        data
    })
}

// 删除公告
export function delNotice(noticeId: number) {
    return axios({
        url: `/system/notice/${noticeId}`,
        method: 'delete'
    })
}

/** 顶部公告列表（带已读状态，最多 5 条） */
export function listNoticeTop() {
    return axios.get<NoticeListTopBody>('/system/notice/listTop')
}

/** 标记单条已读 */
export function markNoticeRead(noticeId: number) {
    return axios({
        url: '/system/notice/markRead',
        method: 'post',
        params: {noticeId},
    })
}

/** 批量标记已读，ids 为逗号分隔 */
export function markNoticeReadAll(ids: string) {
    return axios({
        url: '/system/notice/markReadAll',
        method: 'post',
        params: {ids},
    })
}
