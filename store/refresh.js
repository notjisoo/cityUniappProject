// store/refresh.js
import {defineStore} from 'pinia';
import {ref} from 'vue'; // 引入 ref

// 导出 useRefreshStore 函数
export const useRefreshStore = defineStore('refresh', () => {
    // 1. 状态 (State)
    const needRecommendRefresh = ref(false);

    // 2. 动作 (Actions)
    /**
     * 设置刷新标记的状态
     * @param {boolean} status - 是否需要刷新
     */
    function setRefreshFlag(status) {
        needRecommendRefresh.value = status;
    }

    // 3. 导出所有需要暴露给组件的状态和方法
    return {
        needRecommendRefresh,
        setRefreshFlag
    };
});