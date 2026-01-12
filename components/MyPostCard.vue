<template>
  <view class="post-card">
    <view class="image-wrap">
      <u-image
          :src="data.firstPicture"
          mode="widthFix"
          radius="20rpx"
          width="100%"
      />

      <view class="stats-overlay left">
        <u-icon color="#fff" name="eye" size="24"></u-icon>
        <text class="stat-text">{{ numberFormat(data.upCount) }}</text>
      </view>

      <view class="stats-overlay right">
        <u-icon color="#fff" name="thumb-up" size="24"></u-icon>
        <text class="stat-text">{{ numberFormat(data.starCount) }}</text>
      </view>
    </view>

    <view class="info-wrap">
      <text class="title u-line-1">{{ data.noteTitle }}</text>

      <view class="footer-row">
        <view class="user-info">
          <u-avatar :src="data.authorAvatar" size="20"></u-avatar>
          <text class="user-name u-line-1">{{ data.authorName }}</text>
        </view>
        <view style="padding-right: 30rpx">
          <u-icon color="#999" name="arrow-right" size="16"></u-icon>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
const props = defineProps({
  data: {
    type: Object,
    required: true,
  },
});

const numberFormat = (num) => {
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + "K";
  }
  return num;
};
</script>

<style lang="scss" scoped>
.post-card {
  background-color: #ffffff;
  border-radius: 10rpx;
  box-shadow: 0 4rpx 10rpx rgba(0, 0, 0, 0.05);
  overflow: hidden;
  margin-bottom: 20rpx;
}

.image-wrap {
  position: relative;
  width: 100%;
  overflow: hidden;
  border-radius: 20rpx;

  u-image {
    display: block;
    width: 100%;
  }

  .stats-overlay {
    position: absolute;
    bottom: 30rpx;
    display: flex;
    align-items: center;
    background-color: rgba(0, 0, 0, 0.4);
    border-radius: 20rpx;
    padding: 4rpx 12rpx;

    &.left {
      left: 20rpx;
    }

    &.right {
      right: 20rpx;
    }

    .stat-text {
      color: #ffffff;
      font-size: 20rpx;
      margin-left: 6rpx;
    }
  }
}

.info-wrap {
  padding: 16rpx 14rpx;

  .title {
    font-size: 28rpx;
    font-weight: bold;
    color: #333333;
    margin-bottom: 10rpx;
  }

  .footer-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: 10rpx;

    .user-info {
      display: flex;
      align-items: center;

      .user-name {
        font-size: 24rpx;
        color: #999999;
        margin-left: 8rpx;
        max-width: 150rpx;
      }
    }
  }
}
</style>
