<template>
    <view class="me-container">
        <view class="container">
            <view class="container-top">
                <view class="setting-notice-box">
                    <view class="setting" @click="goToSettings">
                        <u-icon color="#333" name="setting" size="24"></u-icon>
                    </view>
                    <view class="notice" @click="goToNotice">
                        <u-icon color="#333" name="bell" size="24"></u-icon>
                    </view>
                </view>

                <view class="content-box">
                    <view class="avatar-box">
                        <u-image :src="userInfo.avatarUrl" height="200rpx" mode="aspectFill" shape="circle" width="200rpx"></u-image>
                    </view>

                    <view class="info-section">
                        <view class="user-info-name" @click="editProfile">
                            <text>{{ userInfo.authorName || '未设置昵称' }}</text>
                            <u-icon color="#999" name="edit-pen" size="25" style="margin-left: 10rpx"></u-icon>
                        </view>
                        <view class="user-id">ID:&nbsp;{{ userInfo.authorNo }}</view>
                        <view class="user-desc">{{ userInfo.description || '这个人很神秘，还没有简介~' }}</view>

                        <view class="user-profile">
                            <view class="stat-item">
                                <text class="stat-num">{{ userInfo.follow }}</text>
                                <text class="stat-label">关注</text>
                            </view>
                            <view class="stat-item">
                                <text class="stat-num">{{ userInfo.fans }}</text>
                                <text class="stat-label">粉丝</text>
                            </view>
                            <view class="stat-item">
                                <text class="stat-num">{{ userInfo.upAndStarCount || 0 }}</text>
                                <text class="stat-label">收藏与获赞</text>
                            </view>
                        </view>
                    </view>
                </view>
            </view>

            <view class="me-tabs-container">
                <u-tabs
                    :activeStyle="{
                        color: '#303133',
                        fontWeight: 'bold',
                        transform: 'scale(1.05)'
                    }"
                    :current="currentTab"
                    :inactiveStyle="{
                        color: '#606266'
                    }"
                    :list="tabsList"
                    itemStyle="flex: 1; padding: 5px; height: 44px;"
                    lineColor="#69dade"
                    lineWidth="120rpx"
                    @change="onTabChange"
                ></u-tabs>

                <view class="tab-content">
                    <view class="content-list">
                        <!-- 第一页加载中 -->
                        <u-loading-icon v-if="isLoading && pageConfig[currentTab].page === 1" class="loading-center" mode="circle" size="20" text="加载中..." />

                        <!-- 有数据时显示列表 -->
                        <view v-else-if="currentList.length > 0">
                            <view v-for="(item, index) in currentList" :key="item.noteId || index" @click="handleCardClick(item.noteId)">
                                <MyPostCard :data="item" />
                            </view>
                        </view>

                        <!-- 空状态 -->
                        <u-empty v-else class="loading-center" mode="data" text="暂无内容" />
                    </view>
                </view>
            </view>
        </view>
    </view>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { onPullDownRefresh, onReachBottom, onShow } from '@dcloudio/uni-app'
import MyPostCard from '../../components/MyPostCard.vue'
import { getMine, getMineNotes, getStarNotes, getUpNotes } from '../../api/remmend'

const userInfo = ref({})
const currentTab = ref(0)
const isLoading = reactive([false, false, false])

const tabsList = ref([
    { name: '我的发布', index: 0 },
    { name: '我的喜欢', index: 1 },
    { name: '收藏', index: 2 }
])

// 存储所有 Tab 的数据
const allWaterfallData = reactive({
    0: [], // 我的发布
    1: [], // 我的喜欢
    2: [] // 收藏
})
//
const fetchUserInfo = async () => {
    try {
        const res = await getMine()
        if (res.data) {
            userInfo.value.upCount = res.data.upCount
            userInfo.value.follow = res.data.follow
            userInfo.value.fans = res.data.fans
            userInfo.value.upAndStarCount = res.data.upAndStarCount
            userInfo.value.authorName = res.data.authorName
            userInfo.value.authorNo = res.data.authorNo
            userInfo.value.description = res.data.description
            userInfo.value.avatarUrl = res.data.avatarUrl

            uni.setStorageSync('userInfo', { ...userInfo.value, ...res.data })
        }
    } catch (e) {
        console.error('获取用户统计数据失败', e)
    }
}

const pageConfig = reactive({
    0: { api: getMineNotes, page: 1, limit: 6, hasMore: true }, // 我的发布
    1: { api: getStarNotes, page: 1, limit: 6, hasMore: true }, // 我的喜欢
    2: { api: getUpNotes, page: 1, limit: 6, hasMore: true } // 收藏
})

const currentList = computed(() => {
    return allWaterfallData[currentTab.value]
})

const fetchDataByTab = async tabIndex => {
    // 每个 tab 独立 loading
    if (isLoading[tabIndex]) return

    const config = pageConfig[tabIndex]

    // 判断是否还有数据
    if (!config.hasMore && config.page > 1) {
        return
    }

    // 设置为加载中
    isLoading[tabIndex] = true

    try {
        const params = { limit: config.limit, page: config.page }
        const res = await config.api(params)

        const dataList = res.data.records || res.data.list || []

        if (config.page === 1) {
            allWaterfallData[tabIndex] = [...dataList]
        } else {
            allWaterfallData[tabIndex].push(...dataList)
        }

        // 更新分页
        config.page += 1
        config.hasMore = dataList.length === config.limit
    } catch (error) {
        console.error(`加载 Tab ${tabIndex} 数据失败:`, error)
    } finally {
        isLoading[tabIndex] = false
    }
}

const onTabChange = async item => {
    const nextTabIndex = item.index
    if (nextTabIndex === currentTab.value) return

    currentTab.value = nextTabIndex

    if (allWaterfallData[nextTabIndex].length === 0) {
        isLoading.value = true
        await fetchDataByTab(nextTabIndex)
    }
}

onReachBottom(async () => {
    const config = pageConfig[currentTab.value]
    if (config.hasMore && !isLoading.value) {
        console.log(`Tab ${currentTab.value} 触底，加载第 ${config.page} 页...`)
        await fetchDataByTab(currentTab.value)
    }
})

onPullDownRefresh(async () => {
    console.log(`Tab ${currentTab.value} 下拉刷新...`)

    const config = pageConfig[currentTab.value]

    config.page = 1
    config.hasMore = true

    allWaterfallData[currentTab.value] = []

    await fetchDataByTab(currentTab.value)

    uni.stopPullDownRefresh()
})

onMounted(() => {
    fetchDataByTab(0)
})

onShow(() => {
    fetchUserInfo()

    refreshCurrentTab()
    ;[(0, 1, 2)].forEach(index => {
        if (index !== currentTab.value) {
            allWaterfallData[index] = []
            pageConfig[index].page = 1
            pageConfig[index].hasMore = true
        }
    })
})

const refreshCurrentTab = async () => {
    const index = currentTab.value

    pageConfig[index].page = 1
    pageConfig[index].hasMore = true

    await fetchDataByTab(index)
}

const handleCardClick = id => {
    if (!id) {
        console.warn('点击了无效的卡片，缺少 ID')
        return
    }
    uni.navigateTo({ url: `/pages/detail/index?id=${id}` })
}

// 跳转到修改信息
const editProfile = () => {
    uni.navigateTo({ url: '/pages/editProfile/index' })
}

// 跳转到设置页面
const goToSettings = () => {
    uni.navigateTo({ url: '/pages/settings/index' })
}

// 跳转到通知页面
const goToNotice = () => {
    uni.navigateTo({ url: '/pages/notifications/index' })
}
</script>

<style lang="scss" scoped>
// 定义头像尺寸，用于计算偏移量
$avatar-size: 200rpx;

.me-container {
    min-height: 100vh;
    background-color: #eff0f5;
    padding: 1rpx 0;
}

.container {
    padding: 0 40rpx;
    margin-top: 150rpx;
}

.container-top {
    position: relative;
    width: 100%;
    background-color: #ffffff;
    border-radius: 20rpx;
    box-shadow: 0 10rpx 30rpx rgba(0, 0, 0, 0.1);
    padding-bottom: 40rpx;
    min-height: 350rpx;
}

.setting-notice-box {
    position: absolute;
    top: 30rpx;
    right: 30rpx;
    display: flex;
    gap: 30rpx;
    z-index: 10;
}

.avatar-box {
    position: absolute;
    left: 50%;
    transform: translateX(-50%);
    top: calc(-#{$avatar-size} / 2);
    z-index: 5;
    box-shadow: 0 0 0 10rpx #ffffff;
    border-radius: 50%;
}

.content-box {
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 100%;
    padding-top: calc(#{$avatar-size} / 2 + 10rpx);
}

.info-section {
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 100%;
}

.user-info-name {
    display: flex;
    align-items: center;
    font-size: 38rpx;
    font-weight: bold;
    color: #333;
    margin-top: 20rpx;
}

.user-id {
    font-size: 26rpx;
    color: #999;
    margin-top: 8rpx;
}

.user-desc {
    margin: 20rpx 0;
}

.user-profile {
    display: flex;
    justify-content: space-around;
    width: 80%;
    text-align: center;
}

.stat-item {
    display: flex;
    flex-direction: column;
    align-items: center;

    .stat-num {
        font-size: 32rpx;
        font-weight: bold;
        color: #333;
    }

    .stat-label {
        font-size: 24rpx;
        color: #999;
        margin-top: 5rpx;
    }
}

.me-tabs-container {
    width: 100%;
    background-color: #ffffff;
    margin-top: 40rpx;
    border-bottom: 1rpx solid #eeeeee;
    border-radius: 30rpx;
    overflow: hidden; /* 保证圆角 */

    .tab-content {
        // 🌟 优化：移除 padding，让瀑布流组件自己处理间距
        padding: 0 20rpx 20rpx;
        margin-top: 20rpx;
    }

    .content-list {
        min-height: 50vh; /* 确保内容区有最小高度，防止抖动 */
    }
}

.loading-center {
    padding-top: 100rpx;
}
</style>
