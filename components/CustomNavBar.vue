<template>
  <view
    class="custom-navbar"
    :style="{ paddingTop: statusBarHeight + 'px', height: navBarHeight + 'px' }"
  >
    <view class="nav-content">
      <!-- 左侧返回按钮（可选） -->
      <view class="left" v-if="showBack" @click="goBack">
        <u-icon name="arrow-left" size="20"></u-icon>
      </view>

      <!-- 中间标题 -->
      <view class="title">{{ title }}</view>

      <!-- 右侧插槽 -->
      <view class="right">
        <slot name="right"></slot>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from "vue";

const props = defineProps({
  title: { type: String, default: "" },
  showBack: { type: Boolean, default: false },
});

const statusBarHeight = ref(20);
const navBarHeight = ref(44);

onMounted(() => {
  const sysInfo = uni.getSystemInfoSync();
  statusBarHeight.value = sysInfo.statusBarHeight;

  // 胶囊按钮信息
  const menuButton = wx.getMenuButtonBoundingClientRect();
  navBarHeight.value =
    menuButton.height + (menuButton.top - sysInfo.statusBarHeight) * 2;
});

const goBack = () => {
  uni.navigateBack();
};
</script>

<style scoped lang="scss">
.custom-navbar {
  width: 100%;
  background-color: #ffffff;
  box-shadow: 0 2rpx 6rpx rgba(0, 0, 0, 0.1);
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
}

.nav-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20rpx;
  height: 100%;
}

.title {
  font-size: 32rpx;
  font-weight: bold;
  text-align: center;
  flex: 1;
}

.left,
.right {
  width: 80rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
