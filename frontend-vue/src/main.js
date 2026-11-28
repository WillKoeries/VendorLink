import { createApp } from 'vue'
import './style.css'
import 'element-plus/theme-chalk/base.css'
import 'element-plus/theme-chalk/el-button.css'
import 'element-plus/theme-chalk/el-icon.css'
import 'element-plus/theme-chalk/el-message.css'
import 'element-plus/theme-chalk/el-message-box.css'
import 'element-plus/theme-chalk/el-switch.css'
import { ElButton, ElSwitch } from 'element-plus'
import {MotionPlugin} from '@vueuse/motion'
import App from './App.vue'
import router from './router'

createApp(App)
    .use(router)
    .use(MotionPlugin)
    .component('ElButton', ElButton)
    .component('ElSwitch', ElSwitch)
    .mount('#app')
