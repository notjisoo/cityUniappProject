// api/request.js
//http://8.146.211.120:8080
// 统一请求类（适配 uni.request）
class HttpRequest {
    constructor(baseURL) {
        this.baseURL = baseURL || 'http://192.168.1.207:8081'
        this.queue = {}
    }

    destroy(url) {
        delete this.queue[url]
    }

    async request({
                      url,
                      method = 'GET',
                      data = {},
                      header = {}
                  }) {
        const fullUrl = this.baseURL + url
        let token = ''

        try {
            token = uni.getStorageSync('token')
        } catch (e) {
            token = ''
        }

        // 默认头部
        const defaultHeader = {
            Accept: 'application/json, text/plain, */*',
            'Content-Type': 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
        }

        if (token) {
            defaultHeader.Authorization = `Bearer ${token}`
            defaultHeader.token = token
        }


        // 合并 header
        const finalHeader = {
            ...defaultHeader,
            ...header
        }

        return new Promise((resolve) => {
            uni.request({
                url: fullUrl,
                method: method.toUpperCase(),
                data,
                header: finalHeader,
                timeout: 30000,
                success: (res) => {
                    this.destroy(url)

                    const {
                        statusCode,
                        data: resData
                    } = res

                    // 鉴权失败
                    if (statusCode === 401 || resData.code === 401) {
                        uni.removeStorageSync('token')
                        uni.reLaunch({
                            url: '/pages/login/login'
                        })
                        return
                    }

                    resolve(resData)
                },
                fail: (err) => {
                    this.destroy(url)
                    console.log('请求失败:', err)
                    resolve({
                        code: -1,
                        message: '网络超时,请重新操作',
                        data: null
                    })
                }
            })
        })
    }

    // 封装通用 apiRequest
    async apiRequest(data, url, method = 'POST') {
        return this.request({
            url,
            method,
            data
        })
    }
}

export default HttpRequest