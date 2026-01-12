<template>
    <view class="comment-list-container">
        <view class="list-body">
            <view v-for="(comment, index) in comments" :key="index" class="comment-item">
                <view class="user-info">
                    <u-avatar :src="comment.avatar" size="40"></u-avatar>

                    <view class="text-content">
                        <view class="meta">
                            <text class="nickname">{{ comment.nickname }}</text>
                            <text class="time">{{ comment.time }}</text>
                        </view>

                        <view class="content-text" @click="handleReply(comment.nickname)">
                            {{ comment.content }}
                        </view>

                        <view class="actions">
                            <view class="action-btn" @click="handleReply(comment.nickname)">
                                <u-icon name="chat" size="16" color="#909399"></u-icon>
                                <text class="action-text">回复</text>
                            </view>
                            <view class="action-btn" @click="handleLike(index)">
                                <u-icon :name="comment.isLiked ? 'thumb-up-fill' : 'thumb-up'" size="16" :color="comment.isLiked ? '#4A90E2' : '#909399'"></u-icon>
                                <text class="action-text">{{ comment.likes > 0 ? comment.likes : '赞' }}</text>
                            </view>
                        </view>
                    </view>
                </view>

                <view v-if="comment.replies && comment.replies.length" class="reply-area">
                    <view v-for="(reply, rIndex) in comment.replies" :key="'r' + rIndex" class="reply-item">
                        <text class="reply-user">{{ reply.nickname }}</text>
                        <text class="reply-divider">:</text>
                        <text class="reply-content">{{ reply.content }}</text>
                    </view>
                    <text class="view-more-replies" v-if="comment.totalReplies > comment.replies.length">查看全部 {{ comment.totalReplies }} 条回复 ></text>
                </view>
            </view>

            <u-loadmore :status="loadStatus" :line="true" :loading-text="loadingText" />
        </view>

        <view class="bottom-input-bar">
            <u-input
                :placeholder="inputPlaceholder"
                v-model="newCommentContent"
                shape="square"
                clearable
                :customStyle="{
                    backgroundColor: '#f5f5f5',
                    borderRadius: '20px',
                    padding: '8px 15px',
                    paddingRight: '15px' /* 预留给 suffix 的空间 */
                }"
            >
                <template #suffix>
                    <u-button
                        type="primary"
                        size="small"
                        :customStyle="{
                            height: '35px',
                            width: '60px',
                            borderRadius: '20px',
                            fontSize: '14px',
                            marginLeft: '10px'
                        }"
                        @click="submitComment"
                        :disabled="!newCommentContent"
                    >
                        发送
                    </u-button>
                </template>
            </u-input>
        </view>
    </view>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'

const systemInfo = uni.getSystemInfoSync()

const statusBarHeight = systemInfo.statusBarHeight || 0
const customNavBarHeight = systemInfo.platform === 'ios' ? 44 : 48 // iOS 和 Android/其他平台默认导航栏高度

const navbarHeight = statusBarHeight + customNavBarHeight

const comments = ref([])

const loadStatus = ref('loadmore')
const loadingText = ref('正在加载更多评论...')
const newCommentContent = ref('')
const replyTarget = ref(null)

const inputPlaceholder = computed(() => {
    if (replyTarget.value) {
        return `回复 ${replyTarget.value}:`
    }
    return '说点什么...'
})

onMounted(() => {
    getRemmendData()
    setTimeout(() => {
        loadStatus.value = 'nomore'
    }, 1000)
})

// 点赞操作
const handleLike = index => {
    const comment = comments.value[index]
    comment.isLiked = !comment.isLiked
    if (comment.isLiked) {
        comment.likes += 1
    } else {
        comment.likes -= 1
    }
}

// 设置回复目标
const handleReply = nickname => {
    replyTarget.value = nickname
    uni.showToast({ title: `正在回复 ${nickname}`, icon: 'none' })
}

// 提交评论或回复
const submitComment = () => {
    if (!newCommentContent.value.trim()) {
        uni.showToast({ title: '内容不能为空', icon: 'none' })
        return
    }

    const content = newCommentContent.value.trim()
    const target = replyTarget.value

    uni.showToast({ title: target ? '回复成功' : '评论成功', icon: 'success' })

    if (!target) {
        comments.value.unshift({
            id: Date.now(),
            avatar: 'https://cdn.uviewui.com/uview/swiper/6.jpg',
            nickname: '我',
            time: '刚刚',
            content: content,
            likes: 0,
            isLiked: false,
            totalReplies: 0,
            replies: []
        })
    } else {
        console.log(`向 ${target} 回复了: ${content}`)
    }

    // 清空并重置状态
    newCommentContent.value = ''
    replyTarget.value = null
}
</script>

<style lang="scss" scoped>
.comment-list-container {
    min-height: 100vh;
    background-color: #f8f8f8;
    padding-bottom: 120rpx; /* 留出底部输入栏的空间 */
}

/* 评论主体列表区域 */
.list-body {
    padding: 20rpx;
    background-color: #ffffff;
}

.comment-item {
    padding: 20rpx 0;
    border-bottom: 1px solid #f0f0f0;

    &:last-child {
        border-bottom: none;
    }
}

.user-info {
    display: flex;
    margin-bottom: 10rpx;
}

.text-content {
    flex: 1;
    padding-left: 20rpx;
}

.meta {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 8rpx;
}

.nickname {
    font-size: 28rpx;
    color: #333;
    font-weight: bold;
}

.time {
    font-size: 24rpx;
    color: #999;
}

.content-text {
    font-size: 30rpx;
    color: #333;
    line-height: 1.5;
    margin-bottom: 15rpx;
}

.actions {
    display: flex;
    gap: 40rpx;
    margin-top: 10rpx;
}

.action-btn {
    display: flex;
    align-items: center;
}

.action-text {
    font-size: 24rpx;
    color: #909399;
    margin-left: 8rpx;
}

/* 子回复区域 */
.reply-area {
    margin-top: 10rpx;
    margin-left: 60rpx;
    padding: 15rpx 20rpx;
    background-color: #fafafa;
    border-radius: 8rpx;
}

.reply-item {
    font-size: 28rpx;
    line-height: 1.6;
}

.reply-user {
    color: #4a90e2;
    font-weight: bold;
}

.reply-divider {
    color: #333;
    margin: 0 5rpx;
}

.reply-content {
    color: #333;
}

.view-more-replies {
    display: block;
    font-size: 24rpx;
    color: #4a90e2;
    margin-top: 10rpx;
}

/* 底部输入栏 */
.bottom-input-bar {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    background-color: #ffffff;
    padding: 20rpx;
    border-top: 1px solid #f0f0f0;
    /* 适配 iPhone X 等底部安全区 */
    padding-bottom: constant(safe-area-inset-bottom);
    padding-bottom: env(safe-area-inset-bottom);
    z-index: 99;
}

::v-deep .u-input__content {
    padding-right: 10rpx !important;
}

::v-deep .u-input__content__suffix {
    padding-right: 0 !important;
}
</style>
