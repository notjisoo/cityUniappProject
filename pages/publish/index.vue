<template>
    <view class="publish-container">
        <view class="content-area">
            <u-input v-model="postForm.noteTitle" :customStyle="{ padding: '30rpx 0' }" clearable placeholder="请填写一个吸引人的标题..."></u-input>

            <u-textarea
                v-model="postForm.noteContent"
                :customStyle="{ padding: '30rpx 0' }"
                border="none"
                count
                height="180"
                maxlength="500"
                placeholder="分享你的城市漫游故事、攻略和感受..."
            ></u-textarea>

            <u-divider :text="null" customStyle="margin: 0;"></u-divider>

            <view class="form-item" @click="showPicker = true">
                <text class="item-label">分类</text>
                <view class="item-value">
                    <text :class="{ placeholder: !postForm.categoryName }">
                        {{ postForm.categoryName || '请选择分类' }}
                    </text>
                    <u-icon color="#999" name="arrow-right" size="14"></u-icon>
                </view>
            </view>

            <u-divider :text="null" customStyle="margin: 0;"></u-divider>

            <view class="tag-input-wrap">
                <view class="input-title">
                    <text class="item-label">标签</text>
                    <text class="tag-hint">最多 10 个，空格或回车添加</text>
                </view>
                <u-input
                    v-model="tagInput"
                    :customStyle="{
                        padding: '15rpx 20rpx',
                        backgroundColor: '#f9f9f9',
                        borderRadius: '8rpx',
                        border: 'none',
                        marginTop: '10rpx'
                    }"
                    :focus="isTagInputFocused"
                    border="surround"
                    clearable
                    placeholder="输入 #美食 #生活 #攻略"
                    @blur="parseTags"
                    @confirm="parseTags"
                ></u-input>

                <view v-if="tagsList.length > 0" class="tags-display-area">
                    <u-tag v-for="tag in tagsList" :key="tag" :text="`#${tag}`" closeable plain size="large" type="info" @close="removeTag(tag)"></u-tag>
                </view>
            </view>

            <u-divider :text="null" customStyle="margin: 0;"></u-divider>

            <view class="upload-area">
                <text class="upload-label">图片上传</text>
                <u-upload :fileList="fileList" :maxCount="9" height="180rpx" multiple name="postImages" width="180rpx" @afterRead="afterRead" @delete="deletePic">
                    <view class="custom-upload-btn">
                        <u-icon color="#999" name="plus" size="40"></u-icon>
                        <text>添加图片</text>
                    </view>
                </u-upload>
            </view>
        </view>

        <view class="footer-btn-wrap">
            <u-button :disabled="!isFormValid" color="#69dade" shape="square" type="primary" @click="submitPost">发布</u-button>
        </view>

        <u-picker :columns="categoryColumns" :show="showPicker" keyName="name" @cancel="showPicker = false" @confirm="onCategoryConfirm"></u-picker>
        <u-toast ref="uToast"></u-toast>
    </view>
</template>

<script setup>
import { computed, nextTick, onMounted, reactive, ref } from 'vue'
import { AddNote, appUpload, getCategories } from '../../api/remmend'

const uToast = ref(null)
const isTagInputFocused = ref(false)

const postForm = reactive({
    noteTitle: '',
    noteContent: '',
    noteCategory: '',
    categoryId: null,
    categoryName: null
})

const fileList = ref([])

const tagInput = ref('')
const tagsList = ref([])

// --- 分类选择数据 ---
const showPicker = ref(false)
const categoryColumns = ref([])

const isFormValid = computed(() => {
    return postForm.noteTitle.trim() !== '' && postForm.noteContent.trim() !== '' && postForm.noteCategory.trim() !== null
})

const parseTags = () => {
    if (tagInput.value.trim() === '') return

    const rawText = tagInput.value.replace(/#/g, ' ').trim()

    const newTags = rawText
        .split(/[\s,，\n]+/)
        .map(tag => tag.trim())
        .filter(tag => tag.length > 0)

    let combinedTags = [...tagsList.value, ...newTags]

    const finalTags = [...new Set(combinedTags)].map(tag => tag.slice(0, 10)).slice(0, 10)

    tagsList.value = finalTags
    tagInput.value = '' // 清空输入框

    isTagInputFocused.value = false

    nextTick(() => {
        isTagInputFocused.value = true
    })

    if (finalTags.length > 10) {
        uToast.value.show({ title: '最多只能添加 10 个标签', type: 'warning' })
    }
}

// 删除单个标签
const removeTag = tagToRemove => {
    tagsList.value = tagsList.value.filter(tag => tag !== tagToRemove)
}

// 分类选择确认
const onCategoryConfirm = ({ value }) => {
    const selected = value[0]

    postForm.noteCategory = selected.id
    postForm.categoryName = selected.name
    postForm.categoryId = selected.id

    showPicker.value = false
}

// 图片删除
const deletePic = event => {
    fileList.value.splice(event.index, 1)
}

// 图片读取完成 (这里应该处理上传逻辑)
const afterRead = async event => {
    const uploadedFiles = event.file

    const filesToAdd = Array.isArray(uploadedFiles) ? uploadedFiles : [uploadedFiles]

    if (fileList.value.length + filesToAdd.length > 9) {
        uToast.value.show({ title: '最多只能上传 9 张图片', type: 'warning' })
        const availableSlots = 9 - fileList.value.length
        filesToAdd.splice(availableSlots)
    }

    filesToAdd.forEach(file => {
        file.status = 'uploading'
        file.message = '上传中'
        fileList.value.push(file)
    })

    for (const file of filesToAdd) {
        file.status = 'uploading'
        file.message = '上传中'
        const originalFilePath = file.url || file.tempFilePath

        const uploadResult = await appUpload({
            fileSavePath: '/notes',
            filePath: originalFilePath
        })

        const remoteUrl = uploadResult?.result?.fileUrl || uploadResult?.data
        const fileId = uploadResult?.result?.fileId

        const index = fileList.value.findIndex(item => item.url === originalFilePath)

        if (index !== -1 && remoteUrl) {
            fileList.value[index].url = remoteUrl
            fileList.value[index].fileId = fileId
            fileList.value[index].status = 'success'
            fileList.value[index].message = '上传成功'
        } else if (index !== -1) {
            fileList.value[index].status = 'failed'
            fileList.value[index].message = '上传失败'
        }
    }
}

// 提交发布
const submitPost = async () => {
    if (!isFormValid.value) {
        uni.showToast({ title: '请完善所有信息和图片', icon: 'none' })
        return
    }

    const fileIdArray = fileList.value.map(f => f.fileId)

    const finalData = {
        firstPicture: fileList.value.map(f => f.url)[0],
        imgs: fileIdArray, // 提取图片 URL 数组
        musicUrl: '',
        noteCategory: postForm.noteCategory,
        noteContent: postForm.noteContent,
        noteTitle: postForm.noteTitle,
        noteType: 1,
        productId: '',
        videoUrl: ''
    }

    console.log('Final Post Data:', finalData)
    const res = await AddNote(finalData)
    if (res.code === 200) {
        uni.showToast({
            title: '发布成功！',
            icon: 'success'
        })

        setTimeout(() => {
            uni.switchTab({
                url: '/pages/me/index'
            })
        }, 500)
    } else {
        uni.showToast({
            title: '网络错误，请稍后重试！',
            icon: 'error'
        })
    }
}

// 获取分类
const getCategoriesData = async () => {
    const res = await getCategories()
    const categoryList = res.data?.map(i => {
        return {
            id: i.categoryId,
            name: i.categoryName
        }
    })
    categoryColumns.value = [categoryList || []]
}

// 获取分类列表先
onMounted(() => {
    getCategoriesData()
})
</script>

<style lang="scss" scoped>
.publish-container {
    min-height: 100vh;
    background-color: #f7f7f7; // 浅灰色背景
    padding: 30rpx;
    display: flex;
    flex-direction: column;
}

.content-area {
    flex: 1;
    background-color: #ffffff;
    padding: 0 30rpx;
    border-radius: 20rpx;
    box-shadow: 0 4rpx 10rpx rgba(0, 0, 0, 0.05);
}

// 分类选择项样式
.form-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 30rpx 0;

    .item-label {
        font-size: 30rpx;
        color: #333;
        font-weight: bold;
    }

    .item-value {
        display: flex;
        align-items: center;
        color: #606266;

        .placeholder {
            color: #999; // 占位符颜色
        }

        .u-icon {
            margin-left: 10rpx;
        }
    }
}

// 🌟 标签输入和展示区域样式 🌟
.tag-input-wrap {
    padding: 30rpx 0;

    .input-title {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 10rpx;
    }

    .item-label {
        font-size: 30rpx;
        color: #333;
        font-weight: bold;
    }

    .tag-hint {
        font-size: 24rpx;
        color: #999;
    }
}

.tags-display-area {
    display: flex;
    flex-wrap: wrap;
    padding-bottom: 10rpx; // 底部留白
    gap: 10rpx;
    margin-top: 10rpx;
}

// 图片上传区域
.upload-area {
    padding: 30rpx 0;

    .upload-label {
        display: block;
        font-size: 30rpx;
        color: #333;
        font-weight: bold;
        margin-bottom: 20rpx;
    }

    // 自定义上传按钮样式，模仿图中的虚线框
    .custom-upload-btn {
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        width: 180rpx;
        height: 180rpx;
        border: 2rpx dashed #dcdfe6;
        border-radius: 10rpx;
        color: #999;
        font-size: 24rpx;
        line-height: 1.5;
    }

    :deep(.u-upload__deletable) {
        // 放大删除图标的点击区域和图标本体
        width: 40rpx !important;
        height: 40rpx !important;
        line-height: 40rpx !important;

        .u-upload__deletable__ico {
            font-size: 20rpx !important;
            transform: scale(1.5) !important;
        }

        top: -10rpx !important;
        right: -10rpx !important;
    }
}

// 底部按钮
.footer-btn-wrap {
    margin-top: 40rpx;
    padding: 0 30rpx;

    // 覆盖 u-button 默认的圆角和高度
    .u-button {
        height: 90rpx;
        border-radius: 16rpx;
        font-size: 34rpx;
        font-weight: bold;
    }
}

:deep(.u-tag__text) {
    color: #226fff !important;
}

:deep(.u-tag) {
    border-color: #226fff !important;
}
</style>
