// api/auth.js
import HttpRequest from '@/api/request.js'

// 实例化请求类
const request = new HttpRequest()

// 登录
export function login(data) {
    // POST 登录接口
    return request.apiRequest(data, '/api/checkCode', 'POST')
}

// 注册
export function register(data) {
    return request.apiRequest(data, '/auth/register', 'POST')
}

// 获取当前用户信息
export function getProfile(data) {
    return request.apiRequest(data, '/api/auth/getAuthor', 'GET')
}

// 登出
export function logout() {
    return request.apiRequest({}, '/auth/logout', 'POST')
}

// 更新用户资料
export function updateProfile(data) {
    return request.apiRequest(data, '/auth/profile', 'PUT')
}

// 修改密码
export function changePassword(data) {
    return request.apiRequest(data, '/auth/change-password', 'PUT')
}

// 发送验证码（用于注册或找回密码）
export function sendCode(data) {
    return request.apiRequest(data, '/auth/send-code', 'POST')
}

// 验证验证码
export function verifyCode(data) {
    return request.apiRequest(data, '/auth/verify-code', 'POST')
}