<template>
    <view class="settings-container">
        <view class="section-group">
            <u-cell-group title="账号与安全" :border="false">
                <u-cell title="账号与隐私" isLink @click="goToPage('/pages/settings/privacy')"></u-cell>
            </u-cell-group>
        </view>

        <u-gap height="20" bgColor="#f7f7f7"></u-gap>

        <view class="section-group">
            <u-cell-group title="通用设置" :border="false">
                <u-cell title="通知设置" isLink @click="goToPage('/pages/settings/notifications')"></u-cell>
                <u-cell title="清除缓存" :value="cacheSize" isLink @click="clearCache"></u-cell>
                <u-cell title="关于我们" isLink @click="goToPage('/pages/settings/about')"></u-cell>
            </u-cell-group>
        </view>

        <u-gap height="60" bgColor="#f7f7f7"></u-gap>

        <view class="logout-btn-wrap">
            <u-button
                type="error"
                shape="square"
                @click="logout"
                :customStyle="{
                    height: '90rpx',
                    borderRadius: '16rpx',
                    fontSize: '34rpx'
                }"
            >
                退出登录
            </u-button>
        </view>

        <u-toast ref="uToast"></u-toast>
    </view>
</template>
<script setup>
import { ref } from 'vue'

const uToast = ref(null)
const cacheSize = ref('12.5MB') // 模拟缓存大小

const goToPage = url => {
    uni.navigateTo({ url })
}

const clearCache = () => {
    uni.showLoading({ title: '清理中...' })
    setTimeout(() => {
        // 模拟清理操作
        cacheSize.value = '0.0MB'
        uni.hideLoading()
        uToast.value.show({ message: '缓存已清理', type: 'success' })
    }, 800)
}

const logout = () => {
    uni.showModal({
        title: '提示',
        content: '确定要退出登录吗？',
        success: res => {
            if (res.confirm) {
                uni.showLoading({ title: '退出中...' })
                uni.clearStorageSync()

                setTimeout(() => {
                    uni.hideLoading()

                    uni.showToast({
                        title: '已安全退出',
                        icon: 'success'
                    })

                    uni.reLaunch({ url: '/pages/index/index' })
                }, 1000)
            }
        }
    })
}
</script>

<style lang="scss" scoped>
.settings-container {
    min-height: 100vh;
    background-color: #f7f7f7;
}

.section-group {
    background-color: #ffffff;
    padding: 0 30rpx;
}

// 覆盖 u-cell-group 标题的默认样式
:deep(.u-cell-group__title) {
    padding: 20rpx 0 10rpx 0 !important;
    color: #909399;
    font-size: 26rpx;
}

.logout-btn-wrap {
    padding: 0 40rpx;
}
</style>
