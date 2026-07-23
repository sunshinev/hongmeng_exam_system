import { createApp } from 'vue'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import 'element-plus/theme-chalk/dark/css-vars.css'
import zhCn from 'element-plus/dist/locale/zh-cn.mjs'
import App from './App.vue'
import './style.css'

const app = createApp(App)
app.use(ElementPlus, { locale: zhCn })

// 移动端按钮点击振动反馈（仅 Android 支持，iOS 浏览器不支持 vibrate API）
if ('vibrate' in navigator && typeof navigator.vibrate === 'function') {
  document.addEventListener('click', (e) => {
    const target = e.target.closest('button, [role="button"], .exam-card, .grid-cell, .theme-toggle')
    if (target) {
      navigator.vibrate(30)
    }
  }, true)
}

app.mount('#app')
