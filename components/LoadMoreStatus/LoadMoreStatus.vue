<template>
    <view class="loadmore-wrap">
        <u-loading-icon v-if="loading" text="正在加载…" />
        <text v-else-if="finished">没有更多了</text>
        <text v-else>下滑加载更多</text>
    </view>
</template>

<script setup>
defineProps({
    loading: Boolean,
    finished: Boolean
})
</script>

<style scoped lang="scss">
.loadmore-wrap {
    text-align: center;
    padding: 20rpx 0;
    font-size: 26rpx;
    color: #999;
}
</style>
