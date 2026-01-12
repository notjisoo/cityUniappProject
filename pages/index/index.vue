<template>
    <view class="login-container">
        <image class="bg-image-component" mode="aspectFill" src="/static/bg1.png"></image>

        <view class="bg-gradient-overlay"></view>

        <view class="login-card">
            <view class="card-header">
                <text class="welcome-title">欢迎登录</text>
                <text class="welcome-subtitle">畅游你的城市</text>
            </view>

            <view class="form-section">
                <u-form ref="formRef" :labelStyle="{ display: 'none' }" :model="loginForm" :rules="rules" labelPosition="top">
                    <u-form-item :show-message="true" borderBottom="none" prop="phoneNumber">
                        <u-input v-model="loginForm.phoneNumber" :customStyle="inputCustomStyle" border="surround" placeholder="请输入手机号" prefixIcon="account" shape="round" />
                    </u-form-item>

                    <u-form-item :show-message="true" borderBottom="none" prop="password">
                        <u-input
                            v-model="loginForm.password"
                            :customStyle="inputCustomStyle"
                            border="surround"
                            placeholder="请输入密码"
                            prefixIcon="lock"
                            shape="round"
                            type="password"
                        />
                    </u-form-item>
                </u-form>

                <view class="login-btn-wrapper">
                    <u-button :customStyle="buttonCustomStyle" :loading="loading" shape="round" size="large" type="primary" @click="handleLogin">登录</u-button>
                </view>

                <view class="bottom-links">
                    <text class="link-text" @click="handleRegister">还没有账号</text>
                    <text class="link-text" @click="handleForgotPassword">忘记密码？</text>
                </view>
            </view>
        </view>
    </view>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import { useUserStore } from '@/store/userInfo.js'

const userStore = useUserStore()
const formRef = ref(null)

// 响应式数据
const loading = ref(false)
const loginForm = reactive({
    phoneNumber: '13189030604',
    password: '123456'
})

// 表单校验规则
const rules = reactive({
    phoneNumber: [
        { required: true, message: '请输入手机号', trigger: ['blur', 'change'] },
        { min: 11, message: '用户名至少11位', trigger: 'blur' }
    ],
    password: [
        { required: true, message: '请输入密码', trigger: ['blur', 'change'] },
        { min: 6, message: '密码至少6位', trigger: 'blur' }
    ]
})

// 统一输入框的自定义样式
const inputCustomStyle = {
    backgroundColor: '#f8f9fa',
    border: '1px solid #e9ecef',
    borderRadius: '25px',
    height: '50px',
    fontSize: '16px',
    marginBottom: '32rpx'
}
// 统一按钮的自定义样式
const buttonCustomStyle = {
    width: '100%',
    height: '50px',
    borderRadius: '25px',
    backgroundColor: '#4A90E2',
    fontSize: '18px',
    fontWeight: 'bold'
}

// 登录处理
const handleLogin = () => {
    // 触发所有表单验证
    formRef.value
        .validate()
        .then(async res => {
            loading.value = true

            uni.showToast({
                title: '校验成功，正在登录...',
                icon: 'none'
            })

            // 13488888888，123456
            const res1 = await userStore.loginAction({
                phoneNumber: loginForm.phoneNumber,
                password: loginForm.password
            })

            if (res1.code === 200) {
                uni.setStorageSync('token', res1.data.token)
                uni.switchTab({
                    url: '/pages/recommend/index'
                })
            }
        })
        .catch(errors => {
            console.log('表单校验失败', errors)
        })
}

// 注册处理
const handleRegister = () => {
    uni.navigateTo({
        url: '/pages/register/index'
    })
}

// 忘记密码处理
const handleForgotPassword = () => {
    uni.showToast({
        title: '跳转到忘记密码页面',
        icon: 'none'
    })
    // uni.navigateTo({
    //   url: '/pages/forgot-password/index'
    // })
}

onMounted(() => {
    formRef.value.setRules(rules)
})
</script>

<style lang="scss" scoped>
.login-container {
    min-height: 100vh;
    position: relative;
    overflow: hidden;
    display: flex;
    justify-content: center;
    align-items: center;
}

.bg-gradient-overlay {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.2);
    z-index: 1;
}

.bg-image-component {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    z-index: 0;
}

.login-card {
    background: #ffffff;
    border-radius: 32rpx;
    padding: 70rpx 40rpx;
    box-shadow: 0 20rpx 60rpx rgba(0, 0, 0, 0.1);
    width: 80%;
    z-index: 2;
    margin-top: -350rpx; /* 调整以匹配原图视觉效果 */
}

.card-header {
    text-align: center;
    margin-bottom: 60rpx;
}

.welcome-title {
    display: block;
    color: #333333;
    font-size: 42rpx;
    font-weight: bold;
    margin-bottom: 16rpx;
}

.welcome-subtitle {
    color: #999999;
    font-size: 28rpx;
}

.login-btn-wrapper {
    margin: 60rpx 0 40rpx;
}

.bottom-links {
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.link-text {
    color: #4a90e2;
    font-size: 28rpx;

    &:active {
        opacity: 0.7;
    }
}

/* -------------------- UForm 样式覆盖 (确保验证提示可见) -------------------- */

/* 核心修改：移除 u-form-item 默认的底部边框和多余的 padding */
::v-deep .u-form-item {
    padding: 0 !important; /* 移除 form-item 默认的垂直 padding */
}

::v-deep .u-form-item--top[borderBottom] {
    border-bottom: none !important; /* 移除 u-form-item 底部边框 */
}

::v-deep .u-form-item__body {
    padding: 0 !important;
}

/* 确保 u-form-item 的错误提示文本样式正常 */
::v-deep .u-form-item__message {
    padding-left: 15px; /* 与输入框左侧对齐 */
    margin-top: -10px; /* 向上微调，减少间距 */
}

/* ---------------------------------------------------- */

/* 保持你原有的其他不相关的媒体查询样式 */
@media screen and (max-height: 1334rpx) {
    .illustration {
        width: 400rpx;
        height: 240rpx;
    }

    .header {
        padding: 40rpx 0 20rpx;
    }

    .illustration-section {
        margin-bottom: 40rpx;
    }
}
</style>
