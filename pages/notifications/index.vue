<template>
    <view class="notifications-container">
        <view class="tabs-wrap">
            <u-tabs
                :list="tabList"
                :current="currentTab"
                @change="onTabChange"
                lineColor="#69dade"
                :activeStyle="{ color: '#303133', fontWeight: 'bold' }"
                :inactiveStyle="{ color: '#606266' }"
            ></u-tabs>
        </view>

        <view class="content-list-wrap">
            <scroll-view scroll-y style="height: 100%" @scrolltolower="loadMore">
                <view class="notification-list" v-if="currentNotifications.length > 0">
                    <u-cell-group :border="false">
                        <u-cell
                            v-for="item in currentNotifications"
                            :key="item.id"
                            :title="item.title"
                            :label="item.time"
                            :isLink="item.type !== 'follow'"
                            @click="handleNotificationClick(item)"
                            :customStyle="{ padding: '25rpx 0' }"
                            titleClass="notification-title-single-line"
                        >
                            <template #icon>
                                <u-avatar :src="item.avatar" size="40" customStyle="margin-right: 20rpx;"></u-avatar>
                            </template>
                            <template #right-icon v-if="item.type === 'follow'">
                                <u-button
                                    :text="item.isFollowed ? '已关注' : '回关'"
                                    :type="item.isFollowed ? 'default' : 'primary'"
                                    shape="circle"
                                    size="small"
                                    :color="item.isFollowed ? '#f3f4f6' : '#69dade'"
                                    :customStyle="{
                                        width: '120rpx',
                                        color: item.isFollowed ? '#606266' : '#ffffff'
                                    }"
                                    @click.stop="toggleFollow(item)"
                                ></u-button>
                            </template>
                            <template #value v-else>
                                <text class="status-text u-line-1">{{ item.preview || '' }}</text>
                            </template>
                        </u-cell>
                    </u-cell-group>
                </view>

                <view class="no-data" v-else>
                    <u-empty mode="message" text="暂无新消息"></u-empty>
                </view>

                <u-loadmore v-if="currentNotifications.length > 0" :status="loadStatus" line loadmoreText="上拉加载更多" />
            </scroll-view>
        </view>

        <u-toast ref="uToast"></u-toast>
    </view>
</template>

<script setup>
import { reactive, ref, computed } from 'vue'
import { onReady } from '@dcloudio/uni-app'

const uToast = ref(null)
const currentTab = ref(0) // 当前选中的 Tab 索引
const loadStatus = ref('loadmore') // 加载状态：loadmore, loading, nomore

const tabList = reactive([{ name: '全部' }, { name: '点赞' }, { name: '评论' }, { name: '关注' }])

// 模拟所有消息数据
const allNotifications = reactive({
    all: [],
    like: [],
    comment: [],
    follow: []
})

const currentNotifications = computed(() => {
    loadStatus.value = 'loadmore'

    const currentName = tabList[currentTab.value].name

    if (currentName === '全部') {
        return allNotifications.all
    }

    // 否则，根据类型进行筛选
    const typeMap = {
        点赞: 'like',
        评论: 'comment',
        关注: 'follow'
    }
    const targetType = typeMap[currentName]

    if (allNotifications[targetType].length === 0) {
        return allNotifications.all.filter(item => item.type === targetType)
    }

    return allNotifications[targetType]
})

onReady(() => {
    allNotifications.like = allNotifications.all.filter(item => item.type === 'like')
    allNotifications.comment = allNotifications.all.filter(item => item.type === 'comment')
    allNotifications.follow = allNotifications.all.filter(item => item.type === 'follow')
})

// Tab 切换事件
const onTabChange = e => {
    currentTab.value = e.index
}

// 消息项点击事件
const handleNotificationClick = item => {
    if (item.postId) {
        uni.navigateTo({
            url: `/pages/detail/index?id=${item.postId}`
        })
    } else if (item.commentId) {
        uni.navigateTo({
            url: `/pages/detail/index?id=${item.postId}&commentId=${item.commentId}` // 假设评论也能跳转到帖子
        })
    } else if (item.type === 'system') {
        uni.navigateTo({ url: '/pages/notifications/systemDetail' })
    }
}

// 关注/回关逻辑
const toggleFollow = item => {
    item.isFollowed = !item.isFollowed
    uToast.value.show({
        message: item.isFollowed ? `已回关 ${item.title.split(' ')[0]}` : `已取消回关`,
        type: 'success'
    })
}

// 滚动到底部加载更多 (分页逻辑)
const loadMore = () => {
    if (loadStatus.value === 'nomore' || loadStatus.value === 'loading') return

    loadStatus.value = 'loading'

    setTimeout(() => {
        loadStatus.value = 'nomore'
    }, 1500)
}
</script>

<style lang="scss" scoped>
.notifications-container {
    min-height: 100vh;
    background-color: #f7f7f7;
    display: flex;
    flex-direction: column;
}

.tabs-wrap {
    background-color: #ffffff;
    padding: 0 20rpx;
    position: sticky;
    top: 0;
    z-index: 9;
    border-bottom: 1rpx solid #f0f0f0;
}

.content-list-wrap {
    flex: 1;
    overflow: hidden;
    padding: 20rpx 10rpx 0 30rpx;
}

.notification-list {
    background-color: #ffffff;
    border-radius: 16rpx;
    padding: 0 10rpx;
    overflow: hidden;
}

// 覆盖 u-cell 内部样式
:deep(.u-cell__title) {
    font-size: 30rpx;
    font-weight: normal;
    color: #333;
    min-width: 0;
    max-width: 60%;
}
:deep(.notification-title-single-line) {
    white-space: nowrap;
    overflow: hidden; /* 隐藏超出部分 */
    text-overflow: ellipsis; /* 显示省略号 */
}
:deep(.u-cell__title-text) {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

:deep(.u-cell__label) {
    font-size: 24rpx;
    color: #999;
}

:deep(.u-cell__body) {
    padding: 20rpx 5rpx !important;
}

.status-text {
    font-size: 28rpx;
    color: #999;
    margin-left: 20rpx;
    max-width: 250rpx;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.no-data {
    height: 60vh;
    display: flex;
    justify-content: center;
    align-items: center;
}
</style>
