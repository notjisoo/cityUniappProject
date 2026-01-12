import {defineStore} from 'pinia'
import {ref} from 'vue'
import {login, logout} from '@/api/auth.js'

export const useUserStore = defineStore('user', () => {
    // ====== 状态 ======
    const token = ref(uni.getStorageSync('token') || '')
    const userInfo = ref(uni.getStorageSync('userInfo') || {})
    const isLogin = ref(!!token.value)

    // ====== 登录 ======
    const loginAction = async (data) => {
        try {
            const res = await login(data)
            // console.log(res.data.token)
            if (res.code === 0 || res.code === 200) {
                token.value = res.data.token
                userInfo.value = res.data.user || {}
                isLogin.value = true

                uni.setStorageSync('token', token.value)
                uni.setStorageSync('userInfo', res.data)
            } else {
                uni.showToast({
                    title: res.message || '登录失败',
                    icon: 'none'
                })
            }
            return res
        } catch (e) {
            console.error('登录异常:', e)
            uni.showToast({
                title: '网络错误',
                icon: 'none'
            })
            return {
                code: -1,
                message: '网络错误'
            }
        }
    }

    // ====== 登出 ======
    const logoutAction = async () => {
        try {
            await logout()
        } catch (e) {
            console.warn('登出接口异常:', e)
        }
        clearUserInfo()
    }

    // ====== 清除本地缓存 ======
    const clearUserInfo = () => {
        token.value = ''
        userInfo.value = {}
        isLogin.value = false
        uni.removeStorageSync('token')
        uni.removeStorageSync('userInfo')
    }

    return {
        token,
        userInfo,
        isLogin,
        loginAction,
        logoutAction,
        clearUserInfo
    }
})