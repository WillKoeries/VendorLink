import { createApp } from 'vue'
import './style.css'
import 'element-plus/dist/index.css'
import ElementPlus from 'element-plus'
import {MotionPlugin} from '@vueuse/motion'
import App from './App.vue'
import router from './router'

createApp(App)
    .use(router)
    .use(ElementPlus)
    .use(MotionPlugin)
    .mount('#app')
