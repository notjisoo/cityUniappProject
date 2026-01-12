<template>
    <view class="container">
        <view v-if="postDetail.id" class="detail-container">
            <view class="post-content-wrap">
                <view v-if="postDetail.mediaList && postDetail.mediaList.length" class="media-area">
                    <u-swiper
                        :autoplay="true"
                        :list="postDetail.mediaList"
                        circular
                        height="550rpx"
                        indicator
                        indicatorActiveColor="#69dade"
                        indicatorInactiveColor="#aaaaaa"
                        indicatorMode="dot"
                        keyName="url"
                    ></u-swiper>
                </view>

                <view class="author-info">
                    <view class="left-box">
                        <u-avatar @click="handleOpenUserData" :src="postDetail.userAvatar" size="40"></u-avatar>
                        <view class="user-details">
                            <text class="user-name u-line-1">{{ postDetail.userName }}</text>
                            <text class="post-time">{{ postDetail.publishTime }}</text>
                        </view>
                    </view>
                    <view class="">
                        <u-button
                            v-if="postDetail.authorId !== loginAuthorId"
                            :color="postDetail.isFollowed ? '#f3f4f6' : '#69dade'"
                            :customStyle="{
                                width: '120rpx',
                                margin: 0,
                                color: postDetail.isFollowed ? '#606266' : '#ffffff'
                            }"
                            :text="postDetail.isFollowed ? '已关注' : '+ 关注'"
                            :type="postDetail.isFollowed ? 'default' : 'primary'"
                            shape="circle"
                            size="small"
                            @click="toggleFollow"
                        ></u-button>

                        <!-- 编辑按钮 -->
                        <view v-if="postDetail.authorId === loginAuthorId" class="edit-float-btn" @click="handleEdit">
                            <text>编辑</text>
                        </view>
                    </view>
                </view>

                <view class="text-area">
                    <text class="title">{{ postDetail.title }}</text>
                    <text class="content">{{ postDetail.content }}</text>
                    <view class="tags-wrap">
                        <u-tag v-for="tag in postDetail.tags" :key="tag" :text="tag" bgColor="#f0f5ff" borderColor="#e8f0ff" color="#406fc4" size="mini"></u-tag>
                    </view>
                </view>

                <view class="comments-section">
                    <text class="section-title">评论 ({{ postDetail.commentCount }})</text>

                    <view class="comment-list">
                        <view v-for="comment in visibleComments" :key="comment.id" class="comment-item">
                            <u-avatar :src="comment.avatar" size="32"></u-avatar>

                            <view class="comment-details">
                                <view class="comment-header">
                                    <text class="comment-user u-line-1">{{ comment.user }}</text>
                                    <text v-if="comment.isAuthor" class="author-badge">作者</text>
                                </view>

                                <text class="comment-text">{{ comment.text }}</text>

                                <view class="comment-footer-info">
                                    <text class="comment-time">{{ comment.time }}</text>
                                    <text class="comment-address">{{ comment.ipRealAddress === '内网IP' ? '未知' : comment.ipRealAddress }}</text>
                                    <text class="comment-reply-btn" @click="replyToComment(comment.id, comment.id, comment.user)">回复</text>
                                </view>

                                <view v-for="child in comment.children" :key="child.id" class="child-comment">
                                    <u-avatar :src="child.avatar" size="24"></u-avatar>

                                    <view class="child-details">
                                        <view class="child-header">
                                            <text class="child-user">{{ child.user }}</text>
                                            <text v-if="child.isAuthor" class="author-badge">作者</text>
                                        </view>

                                        <view class="child-content-line">
                                            <text class="reply-static">回复</text>
                                            <text class="target-user" v-if="child.targetUser">{{ child.targetUser }}</text>
                                            <text class="child-text">{{ child.text }}</text>
                                        </view>

                                        <view class="child-footer-info">
                                            <text class="child-time">{{ child.time }}</text>
                                            <text class="child-address">
                                                {{ comment.ipRealAddress === '内网IP' ? '未知' : comment.ipRealAddress }}
                                            </text>
                                            <text class="child-reply-btn" @click="replyToComment(comment.id, child.id, child.user)">回复</text>
                                        </view>
                                    </view>
                                </view>
                            </view>
                        </view>
                    </view>

                    <view class="comment-footer">
                        <u-button
                            v-if="postDetail.commentCount > 5"
                            :customStyle="{ width: '100%', marginTop: '20rpx', height: '60rpx' }"
                            size="small"
                            text="查看全部评论"
                            type="default"
                            @click="goToComments"
                        ></u-button>
                        <view v-else-if="postDetail.commentCount === 0" class="no-comment">暂无评论，快来抢沙发吧！</view>
                    </view>
                </view>
            </view>

            <view class="footer-bar-placeholder"></view>
            <!-- 底部操作栏 -->
            <view class="footer-bar">
                <view class="input-box" @click="openCommentInput">
                    <u-icon color="#999" name="edit-pen" size="20"></u-icon>
                    <text>说点什么...</text>
                </view>

                <view class="actions">
                    <view class="action-item" @click="toggleCollect">
                        <u-icon :color="postDetail.isCollected ? '#ffc700' : '#606266'" :name="postDetail.isCollected ? 'star-fill' : 'star'" size="22"></u-icon>
                        <text>{{ postDetail.collectCount | numberFormat }}</text>
                    </view>
                    <view class="action-item" @click="toggleLike">
                        <u-icon :color="postDetail.isLiked ? '#fa3534' : '#606266'" :name="postDetail.isLiked ? 'heart-fill' : 'heart'" size="22"></u-icon>
                        <text>{{ postDetail.likes | numberFormat }}</text>
                    </view>
                    <view class="action-item" @click="sharePost">
                        <u-icon color="#606266" name="share" size="22"></u-icon>
                        <text>分享</text>
                    </view>
                </view>
            </view>
        </view>

        <view v-else class="loading-center">
            <u-loading-icon mode="circle" text="加载中..."></u-loading-icon>
        </view>
    </view>

    <u-popup :show="showCommentPopup" closeable mode="bottom" round="10" safeAreaInsetBottom @close="showCommentPopup = false">
        <view class="comment-popup-content">
            <view class="popup-title">
                {{ replyState.targetUser ? `回复 @${replyState.targetUser}` : '发表评论' }}
            </view>

            <u-textarea
                v-model="commentText"
                :customStyle="{ padding: '15rpx', margin: '20rpx 0', backgroundColor: '#f7f7f7' }"
                autoHeight
                count
                height="120"
                maxlength="200"
                placeholder="输入你的精彩评论..."
            ></u-textarea>

            <u-button
                :customStyle="{ height: '80rpx', margin: '20rpx 0 0 0' }"
                :disabled="commentText.trim() === ''"
                color="#69dade"
                shape="square"
                type="primary"
                @click="submitComment"
            >
                发送
            </u-button>
        </view>
    </u-popup>

    <!-- 点击用户头像模态框 -->
    <u-modal
        :show="showUserData"
        :customStyle="{ padding: '0' }"
        :contentStyle="{ padding: '0' }"
        :showConfirmButton="false"
        closeOnClickOverlay
        @close="showUserData = false"
        width="600rpx"
    >
        <view class="user-card-container">
            <view class="card-header-bg"></view>

            <view class="user-info-section">
                <view class="avatar-wrapper">
                    <u-avatar :src="postDetail.userAvatar" size="70" border-color="#fff" border-size="4"></u-avatar>
                </view>
                <view class="user-name">{{ postDetail.userName }}</view>
                <view class="user-id">ID: {{ postDetail.authorNo }}</view>
                <view class="user-intro">{{ postDetail.description || '这个人很懒，什么都没写~' }}</view>
            </view>

            <view class="stats-row">
                <view class="stat-item">
                    <text class="num">{{ postDetail.follow || 0 }}</text>
                    <text class="label">关注</text>
                </view>
                <view class="stat-item">
                    <text class="num">{{ postDetail.fansCount || 0 }}</text>
                    <text class="label">粉丝</text>
                </view>
                <view class="stat-item">
                    <text class="num">{{ postDetail.upAndStarCount || 0 }}</text>
                    <text class="label">获赞与收藏</text>
                </view>
            </view>
        </view>
    </u-modal>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { onLoad, onShow, onUnload } from '@dcloudio/uni-app'
import { followAuthor, getItemDetail, getItemDetailReplys, starNote, upNote, replyNote, getAuthorById } from '@/api/remmend.js'
import { getProfile } from '@/api/auth.js'
import { useUserStore } from '@/store/userInfo.js'
import { checkBannedWords } from '@/utils/banned_words.js'

const { userInfo } = useUserStore()
const loginAuthorId = userInfo.authorId

// 评论弹窗状态
const showCommentPopup = ref(false)
const commentText = ref('')
const postId = ref(null)
const showUserData = ref(false)

const replyState = reactive({
    topParentId: null,
    parentId: null,
    targetUser: ''
})

// 帖子详情 template需要的信息
const postDetail = reactive({
    id: null,
    authorId: '',
    authorNo: '',
    title: '',
    content: '',
    mediaList: [],
    userAvatar: '',
    userName: '',
    publishTime: '1小时前',
    isFollowed: false,
    isLiked: false,
    isCollected: false,
    likes: 0,
    collectCount: 0,
    follow: 0,
    upAndStarCount: 0,
    commentCount: 0,
    tags: [],
    comments: []
})

const originDetail = reactive({})
// 登录的用户信息
const loginAuthorData = reactive({})

// 数字格式化
const numberFormat = num => {
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K'
    return num
}

// 跳转编辑
const handleEdit = () => {
    uni.navigateTo({
        url: `/pages/edit/index?id=${postId.value}`
    })
}

// 显示前 5 条评论
const visibleComments = computed(() => {
    return postDetail.comments.slice(0, 5)
})

// 获取帖子详情和评论还有文章作者信息
const fetchPostDetail = async id => {
    // await new Promise((resolve) => setTimeout(resolve, 500));
    const res = await getItemDetail({ noteId: id })
    const res1 = await getItemDetailReplys({ noteId: id })

    // 先拷贝一份源信息
    Object.assign(originDetail, res.data)

    // 获取这篇文章的作者信息
    const currentNotesAuthor = await getAuthorById({ authorId: res.data.authorId })

    console.log(currentNotesAuthor)

    const mockDetail = {
        id: res.data.noteId,
        title: res.data.noteTitle,
        content: res.data.noteContent,
        mediaList: res.data.imgList || [res.data.firstPicture],
        userAvatar: res.data.authorAvatar,
        authorId: res.data.authorId,
        userName: res.data.authorName,
        publishTime: res.data.createTime,
        description: currentNotesAuthor.data.description,
        authorNo: currentNotesAuthor.data.authorNo,
        follow: currentNotesAuthor.data.follow,
        upAndStarCount: currentNotesAuthor.data.upAndStarCount,
        isFollowed: currentNotesAuthor.data.isFollow,
        isLiked: res.data.isUp, // 是否喜欢该笔记
        isCollected: res.data.isStar, // 是否收藏该笔记
        likes: res.data.upCount,
        commentCount: res1.data.replys?.length || 0,
        collectCount: res.data.starCount,
        tags: ['#上海', '#城市夜景', '#魔都探店', '#摄影技巧'],
        // 评论数据映射
        comments: res1.data.replys?.map(item => ({
            id: item.replyId,
            user: item.authorName,
            avatar: item.avatarUrl,
            text: item.replayContent,
            time: item.createTime,
            ipRealAddress: item.ipRealAddress,
            isAuthor: item.authorId === loginAuthorId,
            // 重点修改这里：子评论的映射
            children:
                item.reply?.map(child => ({
                    id: child.replyId,
                    user: child.authorName,
                    avatar: child.avatarUrl,
                    text: child.replayContent,
                    time: child.createTime,
                    ipRealAddress: item.ipRealAddress, // 子评论通常和父评论IP逻辑一致，或者后端返回child.ipRealAddress
                    isAuthor: child.authorId === loginAuthorId,
                    // 尝试获取被回复人的名字，如果没有字段则默认回复层主
                    targetUser: child.toUserName || child.targetName || item.authorName
                })) || []
        }))
    }

    Object.assign(postDetail, mockDetail)
}

// 关注逻辑
const toggleFollow = async () => {
    const res = await followAuthor({ authorId: postDetail.authorId })
    postDetail.isFollowed = !postDetail.isFollowed
    uni.showToast({ title: postDetail.isFollowed ? '关注成功' : '已取消关注', icon: 'none' })
    fetchPostDetail(postId.value)
}

// 收藏逻辑
const toggleCollect = async () => {
    const res = await starNote(originDetail)
    if (res.code === 200) {
        postDetail.isCollected = !postDetail.isCollected
        postDetail.collectCount += postDetail.isCollected ? 1 : -1
        uni.showToast({ title: postDetail.isCollected ? '收藏成功' : '已取消收藏', icon: 'none' })
        fetchPostDetail(postId.value)
        getProfileData()
    } else {
        uni.showToast({ title: '网络错误请稍后重试!', icon: 'error' })
    }
}

// 点赞逻辑
const toggleLike = async () => {
    const res = await upNote(originDetail)
    if (res.code === 200) {
        postDetail.isLiked = res.data
        postDetail.likes += postDetail.isLiked ? 1 : -1
        uni.showToast({ title: postDetail.isLiked ? '点赞成功' : '已取消点赞', icon: 'none' })
        fetchPostDetail(postId.value)
        getProfileData()
    } else {
        uni.showToast({ title: '网络错误请稍后重试!', icon: 'error' })
    }
}

// 获得登录用户信息
const getProfileData = async () => {
    const res = await getProfile({ authorId: loginAuthorId })
    Object.assign(loginAuthorData, res.data)
}

const sharePost = () => {
    uni.showToast({ title: '分享功能暂未实现', icon: 'none' })
}

// 核心逻辑：打开直接评论输入框
const openCommentInput = () => {
    replyState.topParentId = null
    replyState.parentId = null
    replyState.targetUser = ''
    showCommentPopup.value = true
}

const replyToComment = (rootId, currentId, userName) => {
    replyState.topParentId = rootId
    replyState.targetUser = userName

    if (rootId === currentId) {
        replyState.parentId = null
    } else {
        replyState.parentId = currentId
    }

    showCommentPopup.value = true
}

const submitComment = async () => {
    const trimmedContent = commentText.value.trim()

    if (trimmedContent === '') {
        uni.showToast({ title: '评论内容不能为空', icon: 'none' })
        return
    }

    const foundWord = checkBannedWords(trimmedContent)

    if (foundWord) {
        uni.showModal({
            title: '内容提醒',
            content: `您的评论中包含敏感词汇 "${foundWord}"，请修改后再发布。`,
            showCancel: false,
            confirmText: '我知道了',
            confirmColor: '#ff4d4f'
        })
        return
    }

    uni.showLoading({ title: '发送中...' })

    try {
        const params = {
            noteId: postId.value,
            replayContent: commentText.value
        }

        if (replyState.topParentId) params.topParentId = replyState.topParentId
        if (replyState.parentId) params.parentId = replyState.parentId

        const res = await replyNote(params)
        uni.hideLoading()

        if (res.code === 200) {
            uni.showToast({ title: '评论成功!', icon: 'success' })
            // 重置状态...
            showCommentPopup.value = false
            commentText.value = ''
            // 刷新数据...
        } else {
            uni.showToast({ title: res.msg || '评论失败', icon: 'none' })
        }
    } catch (error) {
        uni.hideLoading()
        uni.showToast({ title: '网络异常', icon: 'none' })
    }
}

const goToComments = () => {
    uni.navigateTo({ url: '/pages/commentList/index' })
}

const handleOpenUserData = () => {
    showUserData.value = true
}

// onLoad 只存ID
onLoad(options => {
    if (options.id) {
        postId.value = options.id
    }
})

onUnload(() => {
    uni.setStorageSync('needRefresh', true)
})

// onShow 负责请求数据 (支持从编辑页返回刷新)
onShow(() => {
    if (postId.value) {
        fetchPostDetail(postId.value)
        getProfileData()
    }
})
</script>

<style lang="scss" scoped>
.detail-container {
    min-height: 100vh;
    background-color: #ffffff;
}

.post-content-wrap {
    padding-bottom: 120rpx; /* 留给底部操作栏空间 */
}

.media-area {
    width: 100%;
}

.author-info {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 30rpx 10rpx;

    .left-box {
        display: flex;
        align-items: center;

        .user-details {
            margin-left: 20rpx;
            display: flex;
            flex-direction: column;

            .user-name {
                font-size: 30rpx;
                font-weight: bold;
                color: #333;
                max-width: 300rpx;
            }

            .post-time {
                font-size: 22rpx;
                color: #999;
                margin-top: 5rpx;
            }
        }
    }
}

.text-area {
    padding: 0 20rpx 30rpx;

    .title {
        display: block;
        font-size: 38rpx;
        font-weight: bold;
        color: #333;
        margin-bottom: 20rpx;
    }

    .content {
        display: block;
        font-size: 32rpx;
        color: #444;
        line-height: 1.6;
        margin-bottom: 30rpx;
    }
}

.tags-wrap {
    display: flex;
    flex-wrap: wrap;
    padding: 10rpx 0;

    :deep(.u-tag) {
        margin-right: 7rpx !important;
    }
}

.comments-section {
    padding: 20rpx 40rpx;
    border-top: 20rpx solid #f7f7f7;

    .section-title {
        font-size: 34rpx;
        font-weight: bold;
        color: #333;
        margin-bottom: 20rpx;
        display: block;
    }

    .no-comment {
        font-size: 28rpx;
        color: #999;
        padding: 30rpx 0;
        text-align: center;
    }

    .comment-list {
        margin-top: 30rpx;
    }

    .comment-item {
        display: flex;
        margin-bottom: 25rpx;

        &:last-child {
            margin-bottom: 0;
        }

        .comment-details {
            flex: 1;
            margin-left: 15rpx;
            display: flex;
            flex-direction: column;

            .comment-user {
                font-size: 26rpx;
                color: #606266;
                font-weight: bold;
            }

            .author-badge {
                display: inline-block;
                margin-left: 10rpx;
                padding: 4rpx 12rpx;
                font-size: 22rpx;
                color: #69dade;
                border: 1rpx solid #69dade;
                border-radius: 999rpx;
                background-color: #f0faff;
            }

            .comment-text {
                font-size: 30rpx;
                color: #333;
                line-height: 1.4;
                margin: 5rpx 0 10rpx;
            }

            .comment-time,
            .comment-address {
                font-size: 24rpx;
                color: #999;
                margin-right: 10rpx;
            }
        }
    }

    .comment-footer {
        padding-bottom: 20rpx;
    }
}

.footer-bar-placeholder {
    height: 120rpx;
}

.footer-bar {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 120rpx;
    background-color: #ffffff;
    border-top: 1rpx solid #f0f0f0;
    padding: 0 30rpx;
    box-shadow: 0 -2rpx 10rpx rgba(0, 0, 0, 0.05);
    z-index: 99;

    .input-box {
        flex: 1;
        display: flex;
        align-items: center;
        background-color: #f7f7f7;
        border-radius: 40rpx;
        height: 70rpx;
        padding: 0 25rpx;
        font-size: 28rpx;
        color: #999;

        text {
            margin-left: 10rpx;
        }
    }

    .actions {
        display: flex;
        margin-left: 30rpx;

        .action-item {
            display: flex;
            flex-direction: column;
            align-items: center;
            margin-left: 30rpx;
            font-size: 20rpx;
            color: #606266;

            text {
                margin-top: 5rpx;
            }
        }
    }
}

.loading-center {
    display: flex;
    justify-content: center;
    align-items: center;
    height: 100vh;
}

.comment-popup-content {
    padding: 30rpx 40rpx 50rpx;

    .popup-title {
        font-size: 32rpx;
        font-weight: bold;
        color: #333;
        text-align: center;
        padding-bottom: 10rpx;
    }
}

.edit-float-btn {
    position: fixed;
    right: 30rpx;
    bottom: 200rpx;
    background-color: #007aff;
    color: #fff;
    padding: 10rpx 20rpx;
    border-radius: 30rpx;
    z-index: 99;
    font-size: 28rpx;
}

.comment-list {
    margin-top: 30rpx;
}

.comment-item {
    display: flex;
    margin-bottom: 30rpx; // 增加间距

    .comment-details {
        flex: 1;
        margin-left: 20rpx;
        display: flex;
        flex-direction: column;

        // 一级评论头部
        .comment-header {
            display: flex;
            align-items: center;

            .comment-user {
                font-size: 28rpx;
                color: #666; // 昵称灰色
                font-weight: bold;
            }
        }

        .comment-text {
            font-size: 30rpx;
            color: #333; // 内容深黑
            margin-top: 8rpx;
            line-height: 1.5;
        }

        .comment-footer-info,
        .child-footer-info {
            .comment-time,
            .child-time,
            .comment-address,
            .child-address {
                font-size: 22rpx;
                color: #ccc; // 浅灰色时间
                margin-right: 15rpx;
            }

            .comment-reply-btn,
            .child-reply-btn {
                font-size: 24rpx;
                color: #69dade;
                margin-top: 10rpx;
                width: fit-content;
            }
        }
    }
}

.child-comment {
    display: flex;
    margin-top: 20rpx;

    .child-details {
        flex: 1;
        margin-left: 15rpx;
        display: flex;
        flex-direction: column;

        // 1. 昵称行
        .child-header {
            display: flex;
            align-items: center;

            .child-user {
                font-size: 26rpx;
                color: #999; // 图中二级评论昵称比较淡
                line-height: 1;
            }
        }

        // 2. 内容行 (回复...内容)
        .child-content-line {
            margin-top: 8rpx;
            font-size: 28rpx;
            line-height: 1.4;

            .reply-static {
                color: #333; // "回复" 二字颜色
                margin-right: 4rpx;
            }

            .target-user {
                color: #999; // 被回复人名字灰色
                margin-right: 10rpx;
                position: relative;

                // 可选：加个冒号
                // &::after { content: " :"; }
            }

            .child-text {
                color: #333; // 评论内容黑色
            }
        }

        // 3. 底部行在上面通用样式里已经定义
    }
}

// 用户信息弹窗
.user-card-container {
    background-color: #fff;
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 95%;

    .card-header-bg {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        height: 120rpx;
        background: linear-gradient(180deg, #f8f9fa 0%, #ffffff 100%);
        z-index: 0;
    }

    .user-info-section {
        position: relative;
        z-index: 1;
        display: flex;
        flex-direction: column;
        align-items: center;
        width: 100%;

        .avatar-wrapper {
            margin-bottom: 20rpx;
            box-shadow: 0 8rpx 20rpx rgba(0, 0, 0, 0.1);
            border-radius: 50%;
        }

        .user-name {
            font-size: 34rpx;
            font-weight: bold;
            color: #1a1a1a;
            margin-bottom: 8rpx;
        }

        .user-id {
            font-size: 24rpx;
            color: #999;
            background-color: #f2f2f2;
            padding: 4rpx 16rpx;
            border-radius: 20rpx;
            margin-bottom: 20rpx;
        }

        .user-intro {
            font-size: 26rpx;
            color: #666;
            text-align: center;
            padding: 0 40rpx;
            line-height: 1.5;
            margin-bottom: 40rpx;
            // 超过两行显示省略号
            display: -webkit-box;
            -webkit-box-orient: vertical;
            -webkit-line-clamp: 2;
            overflow: hidden;
        }
    }

    .stats-row {
        display: flex;
        width: 100%;
        justify-content: space-around;
        padding: 30rpx 0;
        border-top: 1rpx solid #f0f0f0;
        border-bottom: 1rpx solid #f0f0f0;

        .stat-item {
            display: flex;
            flex-direction: column;
            align-items: center;
            flex: 1;

            .num {
                font-size: 32rpx;
                font-weight: 600;
                color: #1a1a1a;
                margin-bottom: 4rpx;
            }

            .label {
                font-size: 22rpx;
                color: #999;
            }

            // 给中间的项目加侧边线
            &:not(:last-child) {
                border-right: 1rpx solid #f0f0f0;
            }
        }
    }

    .card-footer {
        margin-top: 40rpx;
        display: flex;
        width: 100%;
        justify-content: center;
    }
}
</style>
