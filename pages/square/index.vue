<template>
  <view class="square-container">
    <!-- Tabs（吸顶） -->
    <view class="category-tabs-wrap sticky-tabs">
      <u-tabs
          :activeStyle="{
          color: '#303133',
          fontWeight: 'bold',
          transform: 'scale(1.05)'
        }"
          :current="currentCategoryIndex"
          :inactiveStyle="{ color: '#606266' }"
          :list="categoryList"
          itemStyle="padding: 0 30rpx; height: 80rpx;"
          lineColor="#fa3534"
          lineWidth="60rpx"
          @change="onCategoryChange"
      ></u-tabs>
    </view>

    <!-- 内容滚动区域 -->
    <scroll-view
        class="scroll-content"
        scroll-y
        @scrolltolower="onReachBottom"
    >
      <view v-if="currentList.length">
        <view
            v-for="item in currentList"
            :key="item.noteId"
            class="post-card"
            @click="goToDetail(item.noteId)"
        >
          <MyPostCard :data="item"/>
        </view>

        <u-loadmore :status="loadMoreStatus" customStyle="padding: 20rpx 0;"/>
      </view>

      <view v-else class="empty-tip">
        <u-empty mode="list" text="暂无内容"></u-empty>
      </view>
    </scroll-view>
  </view>
</template>

<script setup>
import {computed, onMounted, reactive, ref} from "vue";
import MyPostCard from "../../components/MyPostCard.vue";
import {getByCategoriesIdNotes, getCategories} from "../../api/remmend";

// 状态定义
const searchKeyword = ref("");
const currentCategoryIndex = ref(0);
const loadMoreStatus = ref("loadmore");
const categoryList = ref([]);
const allPostsData = reactive({});
const pageInfo = reactive({}); // 每个分类的分页记录

// 当前分类数据
const currentList = computed(() => {
  const currentCategory = categoryList.value[currentCategoryIndex.value];
  if (!currentCategory) return [];
  return allPostsData[currentCategory.id] || [];
});

// 搜索事件
const onSearch = (value) => {
  console.log("搜索内容:", value);
};

// 获取分类
const getCategoryList = async () => {
  const res = await getCategories();
  categoryList.value = res.data.map((i) => ({
    id: i.categoryId,
    name: i.categoryName,
  }));

  // 页面初始化时加载第一个分类的数据
  if (categoryList.value.length > 0) {
    await fetchPosts(categoryList.value[0].id, true);
  }
};

// 请求帖子数据
const fetchPosts = async (categoryId, isInit = false) => {
  if (!categoryId) return;
  loadMoreStatus.value = "loading";

  const page = isInit ? 1 : (pageInfo[categoryId] || 1) + 1;

  const res = await getByCategoriesIdNotes({
    noteCategory: categoryId,
    limit: 6,
    page,
  });

  const records = res?.data?.records || [];

  if (isInit) {
    allPostsData[categoryId] = records;
  } else {
    allPostsData[categoryId] = [...(allPostsData[categoryId] || []), ...records];
  }

  pageInfo[categoryId] = page;

  if (records.length < 6) {
    loadMoreStatus.value = "nomore";
  } else {
    loadMoreStatus.value = "loadmore";
  }
};

// 分类切换
const onCategoryChange = async (item) => {
  const nextIndex = item.index;
  const nextCategoryId = item.id;
  if (nextIndex === currentCategoryIndex.value) return;

  currentCategoryIndex.value = nextIndex;

  if (!allPostsData[nextCategoryId] || allPostsData[nextCategoryId].length === 0) {
    await fetchPosts(nextCategoryId, true);
  }
};

// 滚动到底部触发加载更多
const onReachBottom = async () => {
  const currentCategory = categoryList.value[currentCategoryIndex.value];
  if (!currentCategory || loadMoreStatus.value !== "loadmore") return;
  await fetchPosts(currentCategory.id, false);
};

// 跳转详情
const goToDetail = (noteId) => {
  uni.navigateTo({
    url: `/pages/detail/index?id=${noteId}`
  })
};


// 初始化
onMounted(() => {
  getCategoryList();
});
</script>

<style lang="scss" scoped>
.square-container {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: #f7f7f7;
}

/* 让搜索栏吸顶 */
.sticky-header {
  position: sticky;
  top: 0;
  z-index: 99;
  background-color: #ffffff;
}

/* 让 tabs 吸顶（紧贴搜索栏下面） */
.sticky-tabs {
  position: sticky;
  z-index: 98;
  background-color: #ffffff;
}

.scroll-content {
  flex: 1;
  overflow-y: auto;
  padding: 20rpx;
}

.post-card {
  margin-bottom: 20rpx;
}

.square-container {
  min-height: 100vh;
  background-color: #f7f7f7;
  display: flex;
  flex-direction: column;
}

.header-search {
  display: flex;
  align-items: center;
  padding: 20rpx 30rpx;
  background-color: #ffffff;
  box-shadow: 0 2rpx 4rpx rgba(0, 0, 0, 0.05);
}

.category-tabs-wrap {
  background-color: #ffffff;
}

.scroll-content {
  box-sizing: border-box;
  flex: 1;
  height: calc(100vh - 180rpx); /* 顶部搜索 + tabs 高度 */
  overflow-y: auto;
  background-color: #f7f7f7;
  padding: 20rpx;
}

.post-card {
  margin-bottom: 20rpx;
}

.empty-tip {
  padding: 100rpx 0;
  display: flex;
  justify-content: center;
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
