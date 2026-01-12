<template>
    <view class="login-container">
        <image src="/static/bg1.png" mode="aspectFill" class="bg-image-component"></image>

        <view class="bg-gradient-overlay"></view>

        <view class="login-card">
            <view class="card-header">
                <text class="welcome-title">欢迎注册</text>
                <text class="welcome-subtitle">开启你的城市漫游</text>
            </view>

            <view class="form-section">
                <u-form :model="formData" :rules="rules" ref="formRef" labelPosition="top" :labelStyle="{ display: 'none' }">
                    <u-form-item prop="username" borderBottom="none" :show-message="true">
                        <u-input
                            v-model="formData.username"
                            placeholder="请设置用户名 (至少3位)"
                            prefixIcon="account"
                            :customStyle="inputCustomStyle"
                            shape="circle"
                            :border="true"
                        />
                    </u-form-item>

                    <u-form-item prop="password" borderBottom="none" :show-message="true">
                        <u-input
                            v-model="formData.password"
                            type="password"
                            placeholder="请设置密码 (至少6位)"
                            prefixIcon="lock"
                            :customStyle="inputCustomStyle"
                            shape="circle"
                            :border="true"
                        />
                    </u-form-item>

                    <u-form-item prop="confirmPassword" borderBottom="none" :show-message="true">
                        <u-input
                            v-model="formData.confirmPassword"
                            type="password"
                            placeholder="请再次输入密码"
                            prefixIcon="lock"
                            :customStyle="inputCustomStyle"
                            shape="circle"
                            :border="true"
                        />
                    </u-form-item>
                </u-form>

                <view class="login-btn-wrapper">
                    <u-button type="primary" shape="round" size="large" :loading="loading" :customStyle="buttonCustomStyle" @click="handleRegister">注册</u-button>
                </view>

                <view class="bottom-links">
                    <text class="link-text" @click="handleToLogin">已有账号?</text>
                    <text class="link-text" @click="handleHelp">注册遇到问题？</text>
                </view>
            </view>
        </view>
    </view>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'

const formRef = ref(null)

const loading = ref(false)
const formData = reactive({
    username: '',
    password: '',
    confirmPassword: ''
})

const inputCustomStyle = {
    backgroundColor: '#f8f9fa',
    border: '1px solid #e9ecef',
    borderRadius: '25px', // 确保为圆形
    height: '50px',
    fontSize: '16px',
    marginBottom: '32rpx'
}
const buttonCustomStyle = {
    width: '100%',
    height: '50px',
    borderRadius: '25px',
    backgroundColor: '#4A90E2',
    fontSize: '18px',
    fontWeight: 'bold'
}

// 表单校验规则
const rules = reactive({
    username: [
        { required: true, message: '请输入用户名', trigger: ['blur', 'change'] },
        { min: 3, message: '用户名长度不能少于3位', trigger: 'blur' },
        { max: 15, message: '用户名长度不能超过15位', trigger: 'blur' }
    ],
    password: [
        { required: true, message: '请设置密码', trigger: ['blur', 'change'] },
        { min: 6, message: '密码长度不能少于6位', trigger: 'blur' }
    ],
    confirmPassword: [
        { required: true, message: '请再次输入密码', trigger: ['blur', 'change'] },
        {
            // 自定义校验规则：检查两次密码是否一致
            validator: (rule, value, callback) => {
                return value === formData.password
            },
            message: '两次密码输入不一致',
            trigger: ['blur']
        }
    ]
})

// 注册处理
const handleRegister = async () => {
    // 触发所有表单验证
    formRef.value
        .validate()
        .then(res => {
            loading.value = true

            uni.showToast({
                title: '校验成功，正在注册...',
                icon: 'none'
            })

            try {
                // 这里添加你的注册逻辑
                // 模拟注册请求
                new Promise(resolve => setTimeout(resolve, 2000))

                uni.showToast({
                    title: '注册成功',
                    icon: 'success'
                })

                // 注册成功后跳转到登录页
                setTimeout(() => {
                    handleToLogin()
                }, 1500)
            } catch (error) {
                uni.showToast({
                    title: '注册失败，请重试',
                    icon: 'none'
                })
            } finally {
                loading.value = false
            }
        })
        .catch(errors => {
            console.log('表单校验失败', errors)
            uni.showToast({
                title: '请检查表单输入',
                icon: 'none'
            })
        })
}

// 跳转到登录页
const handleToLogin = () => {
    uni.navigateTo({
        url: '/pages/index/index'
    })
}

// 帮助处理
const handleHelp = () => {
    uni.showToast({
        title: '联系客服:010-88888888',
        icon: 'none'
    })
}

// 页面生命周期
onMounted(() => {
    // 必须在onMounted中调用 setRules
    formRef.value.setRules(rules)
})
</script>

<style lang="scss" scoped>
/* 样式沿用自你的 login-container，确保视觉一致 */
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

/* 覆盖样式：使用 card-header 的样式 */
.login-card {
    background: #ffffff;
    border-radius: 32rpx;
    padding: 70rpx 40rpx;
    box-shadow: 0 20rpx 60rpx rgba(0, 0, 0, 0.1);
    width: 80%;
    z-index: 2;
    /* 调整 margin-top 使其居中 */
    margin-top: -150rpx;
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

.form-section {
    /* u-form-item 默认有 padding，无需 input-group */
    /* 调整按钮上方的间距，由 customStyle 接管 */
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
::v-deep .u-form-item--top[borderBottom] {
    padding-bottom: 0;
    border-bottom: none !important;
}

::v-deep .u-input {
    padding: 0 !important;
}

:deep(.u-input__content) {
    padding: 0 20rpx;
}
</style>
