<template>
    <view class="recommend-page">
        <view class="fixed-top">
            <text class="page-title">推荐</text>

            <view class="search-bar-wrapper">
                <view class="search-input-container">
                    <u-icon color="#909399" name="search" size="20"></u-icon>

                    <input v-model="keyword" class="search-input" confirm-type="search" placeholder="请输入关键词" @confirm="onSearch" />

                    <u-icon v-if="keyword" color="#c0c4cc" name="close-circle-fill" size="18" @click="onClearSearch"></u-icon>
                </view>

                <view class="search-button" @click="onSearch">
                    <text>搜索</text>
                </view>
            </view>

            <view v-if="topBannerData" class="topSwiper card-base">
                <u-image :src="topBannerData.image" height="200rpx" lazy-load mode="aspectFill" radius="20rpx" width="100%">
                    <template #error>
                        <view style="font-size: 24rpx">加载失败</view>
                    </template>
                </u-image>

                <view class="contents" @click="toDetail(topBannerData)">
                    <view class="card-title">{{ topBannerData.title }}</view>
                    <view class="card-desc">
                        <text>{{ topBannerData.shop }}</text>
                    </view>
                    <view class="heartAndStar">
                        <view>
                            <u-icon
                                :label="topBannerData.upCount"
                                :color="topBannerData.isUp ? '#fa3534' : '#999'"
                                :name="topBannerData.isUp ? 'heart-fill' : 'heart'"
                                size="22px"
                            />
                        </view>
                        <view>
                            <u-icon
                                :color="topBannerData.isStar ? '#ffc700' : '#606266'"
                                :label="topBannerData.starCount"
                                :name="topBannerData.isStar ? 'star-fill' : 'star'"
                                size="22px"
                            />
                        </view>
                    </view>
                </view>
            </view>
        </view>

        <scroll-view :scroll-with-animation="false" class="recommend-scroll" scroll-y @scrolltolower="loadMore">
            <u-skeleton :loading="loading" :title="false" rows="13" rowsHeight="30">
                <view class="waterfall">
                    <view class="column">
                        <view v-for="item in leftColumn" :key="item._uid" class="card" @click="toDetail(item)">
                            <view class="img-wrap">
                                <u-image :src="item.image" height="180rpx" lazy-load mode="aspectFill" radius="14rpx" width="100%" />
                            </view>
                            <view class="cardContent">
                                <view class="cardContent-title">{{ item.shop }}</view>
                                <view class="card-desc">
                                    <text>{{ item.title }}</text>
                                </view>
                                <view class="heartAndStar">
                                    <view><u-icon :label="item.upCount" :color="item.isUp ? '#fa3534' : '#999'" :name="item.isUp ? 'heart-fill' : 'heart'" size="22px" /></view>
                                    <view>
                                        <u-icon :color="item.isStar ? '#ffc700' : '#606266'" :label="item.starCount" :name="item.isStar ? 'star-fill' : 'star'" size="22px" />
                                    </view>
                                </view>
                            </view>
                        </view>
                    </view>

                    <view class="column">
                        <view v-for="item in rightColumn" :key="item._uid" class="card" @click="toDetail(item)">
                            <view class="img-wrap">
                                <u-image :src="item.image" height="180rpx" lazy-load mode="aspectFill" radius="14rpx" width="100%" />
                            </view>
                            <view class="cardContent">
                                <view class="cardContent-title">{{ item.shop }}</view>
                                <view class="card-desc">
                                    <text>{{ item.title }}</text>
                                </view>
                                <view class="heartAndStar">
                                    <view><u-icon :label="item.upCount" :color="item.isUp ? '#fa3534' : '#999'" :name="item.isUp ? 'heart-fill' : 'heart'" size="22px" /></view>
                                    <view>
                                        <u-icon :color="item.isStar ? '#ffc700' : '#606266'" :label="item.starCount" :name="item.isStar ? 'star-fill' : 'star'" size="22px" />
                                    </view>
                                </view>
                            </view>
                        </view>
                    </view>
                </view>

                <LoadMoreStatus :finished="finished" :loading="loadingMore" />
            </u-skeleton>
        </scroll-view>
    </view>
</template>

<script setup>
import { nextTick, ref } from 'vue'
import { onPullDownRefresh, onShow, onLoad } from '@dcloudio/uni-app'
import { getAllLikeNotess, getRemmend } from '@/api/remmend.js'
import { useRefreshStore } from '@/store/refresh.js'

const loading = ref(true)
const keyword = ref('')
const RemmendItem = ref([]) // 原始数据列表
const page = ref(1)
const pageSize = 6
const finished = ref(false)

const topBannerData = ref(null)

const leftColumn = ref([])
const rightColumn = ref([])
const loadingMore = ref(false)
const likedNoteIds = ref(new Set())

const fetchLikedNotes = async () => {
    try {
        const res = await getAllLikeNotess()
        console.log(res)

        if (res.code === 200 && Array.isArray(res.data.records)) {
            const ids = res.data.records.map(item => item.noteId)
            likedNoteIds.value = new Set(ids)
        }
    } catch (e) {
        console.error('getAlllikeNotes error', e)
    }
}

const makeItem = (raw, idx) => {
    const id = raw.noteId ?? raw.id ?? `tmp-${Date.now()}-${idx}`
    return {
        _uid: id,
        noteId: raw.noteId,
        title: raw.noteTitle,
        shop: raw.noteContent,
        image: raw.firstPicture,
        upCount: raw.upCount ?? 0,
        starCount: raw.starCount ?? 0,
        isStar: raw.isStar, // 收藏
        isUp: raw.isUp // 喜欢
    }
}

const distributeItems = items => {
    items.forEach(item => {
        if (leftColumn.value.length <= rightColumn.value.length) {
            leftColumn.value.push(item)
        } else {
            rightColumn.value.push(item)
        }
    })
}

const getRemmendData = async (isLoadMore = false) => {
    if (finished.value && isLoadMore) return

    try {
        const res = await getRemmend({
            page: page.value,
            size: pageSize,
            keyword: keyword.value
        })

        if (!res || res.code !== 200 || !res.data) {
            finished.value = true
            if (!isLoadMore) topBannerData.value = null
            return
        }

        const records = Array.isArray(res.data.records) ? res.data.records : []
        if (records.length === 0 || records.length < pageSize) {
            finished.value = true
        }

        const mapped = records.map((r, i) => makeItem(r, i))

        if (isLoadMore) {
            RemmendItem.value.push(...mapped)
            await nextTick()
            distributeItems(mapped)
        } else {
            RemmendItem.value = [...mapped]
            leftColumn.value = []
            rightColumn.value = []

            if (mapped.length > 0) {
                topBannerData.value = mapped[0]

                const waterfallItems = mapped.slice(1)
                distributeItems(waterfallItems)
            } else {
                topBannerData.value = null
                distributeItems([])
            }
        }
    } catch (e) {
        console.error('getRemmendData error', e)
        finished.value = true
    } finally {
        loading.value = false
        uni.stopPullDownRefresh()
    }
}

const loadMore = async () => {
    if (finished.value || loadingMore.value) return
    loadingMore.value = true
    page.value++
    await getRemmendData(true)
    loadingMore.value = false
}

const onSearch = () => {
    page.value = 1
    finished.value = false
    loading.value = true
    RemmendItem.value = []
    getRemmendData(false)
}

const onClearSearch = () => {
    page.value = 1
    finished.value = false
    loading.value = true
    keyword.value = ''
    RemmendItem.value = [] // 重置原始数据
    getRemmendData(false)
}

const toDetail = item => {
    if (!item || !item.noteId) {
        console.warn('无效的跳转项', item)
        return
    }
    uni.navigateTo({
        url: `/pages/detail/index?id=${item.noteId}`
    })
}

onShow(async () => {
    if (uni.getStorageSync('needRefresh')) {
        page.value = 1
        finished.value = false
        await getRemmendData(false)
        uni.removeStorageSync('needRefresh')
    }
})

onLoad(() => {
    // 首次进入一定会执行
    page.value = 1
    finished.value = false
    getRemmendData(false)
})

onPullDownRefresh(() => {
    page.value = 1
    finished.value = false
    RemmendItem.value = []
    leftColumn.value = []
    rightColumn.value = []
    getRemmendData(false)
})
</script>

<style lang="scss" scoped>
.recommend-page {
    display: flex;
    flex-direction: column;
    height: 100vh;
    overflow: hidden;
    box-sizing: border-box;
    background-color: #f9f9f9;
}

.fixed-top {
    flex-shrink: 0;
    padding: 20rpx;
    background-color: #fff;
    z-index: 10;
}

.recommend-scroll {
    flex: 1;
    min-height: 0;
    box-sizing: border-box;
    padding: 10rpx;

    // ⭐ 确保底部加载提示不会被 TabBar 遮挡
    // (如果您的 LoadMoreStatus 组件在 scroll-view 内部，它不会被遮挡)
    // (如果它在外部，您可能需要 padding-bottom)
}

.page-title {
    font-size: 40rpx;
    font-weight: bold;
    display: block;
    margin-bottom: 20rpx;
}

.topSwiper {
    .contents {
        padding: 20rpx;
    }

    .card-title {
        font-weight: bold;
        font-size: 32rpx;
        margin-bottom: 10rpx;
        color: #333;
    }

    .card-desc {
        font-size: 24rpx;
        color: #666;
        display: -webkit-box;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 2;
        overflow: hidden;
        margin: 10rpx 0;
    }
}

.waterfall {
    display: flex;
    justify-content: space-between;
    gap: 10rpx;
    padding-bottom: 20rpx;
}

.column {
    width: 49%;
}

.card {
    background: #fff;
    border-radius: 14rpx;
    box-shadow: 0 4rpx 10rpx rgba(0, 0, 0, 0.06);
    margin-bottom: 20rpx;
    overflow: hidden;
}

.cardContent {
    padding: 14rpx;
    display: flex;
    flex-direction: column;
}

.cardContent-title {
    font-weight: bold;
    font-size: 30rpx;
    margin-bottom: 6rpx;
}

.card-desc {
    font-size: 24rpx;
    color: #999;
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    overflow: hidden;
    margin: 12rpx 0;
}

.heartAndStar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: 10rpx;
}

.card-base {
    background-color: #fff;
    border-radius: 20rpx;
    box-shadow: 0 4rpx 10rpx rgba(0, 0, 0, 0.05);
    margin: 12rpx 0 20rpx;
    overflow: hidden;
}

//* 🌟 新增：原生搜索框的样式 🌟 *
.search-bar-wrapper {
    display: flex;
    align-items: center;
    gap: 20rpx;
    width: 100%;
}

.search-input-container {
    flex: 1;
    display: flex;
    align-items: center;
    background-color: #f5f5f5;
    border-radius: 40rpx;
    padding: 0 24rpx;
    height: 72rpx; // 约 36px
}

.search-input {
    flex: 1;
    font-size: 28rpx;
    margin: 0 16rpx;
    height: 100%;
}

.search-button {
    font-size: 30rpx;
    color: #3c9cff; // uView 风格的蓝色
}
</style>
