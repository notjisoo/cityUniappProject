// main.js
import App from "./App"
import {
    createSSRApp
} from "vue"
import {
    createPinia
} from "pinia"
import uviewPlus from "uview-plus"
import CustomNavBar from "./components/CustomNavBar.vue"

export function createApp() {
    const app = createSSRApp(App)

    // 1️⃣ 安装 Pinia（状态管理）
    const pinia = createPinia()
    app.use(pinia)

    // 2️⃣ 安装 uview-plus（UI 组件库）
    app.use(uviewPlus)

    // 3️⃣ 全局注册自定义组件
    app.component("CustomNavBar", CustomNavBar)

    // 返回 app 实例
    return {
        app,
        pinia,
    }
}