<template>
    <view class="edit-container">
        <view class="form-item">
            <view class="label">分类</view>
            <view class="input-area" @click="showPicker = true">
                <text :class="{ placeholder: !postForm.categoryName }">
                    {{ postForm.categoryName || '请选择分类' }}
                </text>
                <uni-icons type="right" size="14" color="#999"></uni-icons>
            </view>
        </view>

        <view class="form-item">
            <view class="label">标题</view>
            <input class="input" v-model="postForm.title" placeholder="请输入标题" placeholder-class="placeholder-style" />
        </view>

        <view class="form-item">
            <view class="label">内容</view>
            <textarea class="textarea" v-model="postForm.content" placeholder="请输入内容" maxlength="-1" placeholder-class="placeholder-style"></textarea>
        </view>

        <view class="form-item">
            <view class="label">标签 (最多10个)</view>
            <view class="tags-input">
                <input v-model="tagInput" @confirm="addTag" placeholder="空格或回车添加" class="tag-field" />
                <view class="tag-list">
                    <view class="tag" v-for="(tag, index) in postForm.tags" :key="index">
                        {{ tag }}
                        <text class="close-icon" @click="removeTag(index)">×</text>
                    </view>
                </view>
            </view>
        </view>

        <view class="form-item">
            <view class="upload-area">
                <text class="upload-label">图片上传</text>
                <u-upload :fileList="fileList" :maxCount="9" height="180rpx" width="180rpx" multiple @afterRead="afterRead" @delete="deletePic">
                    <view class="custom-upload-btn">
                        <u-icon color="#999" name="plus" size="40"></u-icon>
                        <text>添加图片</text>
                    </view>
                </u-upload>
            </view>
        </view>

        <view class="footer-placeholder"></view>
        <view class="footer-btns">
            <button class="btn delete-btn" @click="handleDelete">删除</button>
            <button class="btn save-btn" @click="handleSave">保存修改</button>
        </view>

        <u-picker :show="showPicker" :columns="categoryColumns" keyName="name" @cancel="showPicker = false" @confirm="onCategoryConfirm"></u-picker>
    </view>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { getItemDetail, updateNote, deleteNote, appUpload, getCategories } from '@/api/remmend.js'

const noteId = ref(null)
const tagInput = ref('')
const showPicker = ref(false)

const categoryColumns = ref([])
const rawCategoryList = ref([])

const fileList = ref([])

const originalDetailData = ref({})

const postForm = reactive({
    title: '',
    content: '',
    categoryId: '',
    categoryName: '',
    tags: [],
    imgs: []
})

onLoad(async options => {
    await getCategoriesData()
    console.log('修改页面', options.id)
    if (options.id) {
        noteId.value = options.id
        loadNoteDetail(options.id)
    }
})

const extractIdFromUrl = url => {
    if (!url) return ''
    const filename = url.substring(url.lastIndexOf('/') + 1)
    const id = filename.substring(0, filename.lastIndexOf('.'))
    return id
}

const loadNoteDetail = async id => {
    try {
        uni.showLoading({ title: '加载中...' })
        const res = await getItemDetail({ noteId: id })
        const data = res.data

        originalDetailData.value = data

        postForm.title = data.noteTitle
        postForm.content = data.noteContent
        postForm.categoryId = data.noteCategory
        postForm.tags = data.tags || []

        if (data.noteCategoryName) {
            postForm.categoryName = data.noteCategoryName
        } else if (data.noteCategory && rawCategoryList.value.length > 0) {
            const found = rawCategoryList.value.find(c => c.categoryId === data.noteCategory)
            if (found) postForm.categoryName = found.categoryName
        }

        if (data.imgList && data.imgList.length > 0) {
            fileList.value = data.imgList.map(url => ({
                url: url,
                status: 'success', // 标记为已成功，防止重复上传
                message: ''
            }))

            if (data.imgs && data.imgs.length > 0) {
                postForm.imgs = [...data.imgs]
            } else {
                // 提取 ID
                postForm.imgs = data.imgList.map(url => extractIdFromUrl(url))
                console.log('后端未返回imgs字段，已从URL解析ID:', postForm.imgs)
            }
        } else {
            postForm.imgs = []
            fileList.value = []
        }
    } catch (error) {
        console.error(error)
        uni.showToast({ title: '获取详情失败', icon: 'none' })
    } finally {
        uni.hideLoading()
    }
}

const afterRead = async event => {
    let lists = [].concat(event.file)
    let fileListLen = fileList.value.length

    lists.forEach(item => {
        fileList.value.push({
            ...item,
            status: 'uploading',
            message: '上传中'
        })
    })

    for (let i = 0; i < lists.length; i++) {
        const item = lists[i]
        const filePath = item.url

        try {
            const res = await appUpload({
                fileSavePath: 'notes',
                filePath: filePath
            })

            const uploadedId = res?.result?.fileId
            if (uploadedId) {
                // 更新 UI 状态
                const targetIndex = fileListLen + i
                fileList.value[targetIndex].status = 'success'
                fileList.value[targetIndex].message = ''

                // 核心：将新图片的 ID 加入数组
                postForm.imgs.push(uploadedId)
                console.log('新图片ID已添加:', uploadedId)
            } else {
                throw new Error('未获取到图片ID')
            }
        } catch (error) {
            console.error(error)
            const targetIndex = fileListLen + i
            fileList.value[targetIndex].status = 'failed'
            fileList.value[targetIndex].message = '失败'
            uni.showToast({ title: '图片上传失败', icon: 'none' })
        }
    }
}

const deletePic = event => {
    const index = event.index
    fileList.value.splice(index, 1)
    postForm.imgs.splice(index, 1)
    console.log('删除后剩余图片ID:', postForm.imgs)
}

const handleSave = async () => {
    // 基础校验
    if (!postForm.title.trim()) return uni.showToast({ title: '请输入标题', icon: 'none' })
    if (!postForm.content.trim()) return uni.showToast({ title: '请输入内容', icon: 'none' })
    if (!postForm.categoryId) return uni.showToast({ title: '请选择分类', icon: 'none' })

    try {
        uni.showLoading({ title: '保存中...' })

        const finalParams = {
            ...originalDetailData.value, // 包含 noteId, authorId, createTime 等所有原字段
            noteTitle: postForm.title,
            noteContent: postForm.content,
            noteCategory: postForm.categoryId,
            noteCategoryName: postForm.categoryName, // 如果后端需要名字也传回去

            imgs: postForm.imgs,
            tags: postForm.tags
        }

        await updateNote(finalParams)

        uni.hideLoading()
        uni.showToast({ title: '修改成功', icon: 'success' })

        setTimeout(() => {
            uni.navigateBack()
        }, 1500)
    } catch (error) {
        uni.hideLoading()
        console.error(error)
        uni.showToast({ title: '保存失败', icon: 'none' })
    }
}

// 其他基础逻辑
const getCategoriesData = async () => {
    try {
        const res = await getCategories()
        if (res.data) {
            rawCategoryList.value = res.data
            const list = res.data.map(item => ({
                id: item.categoryId,
                name: item.categoryName
            }))
            categoryColumns.value = [list]
        }
    } catch (e) {
        console.error(e)
    }
}

const onCategoryConfirm = e => {
    const selected = e.value[0]
    if (selected) {
        postForm.categoryId = selected.id
        postForm.categoryName = selected.name
    }
    showPicker.value = false
}

const addTag = () => {
    const val = tagInput.value.trim()
    if (val && postForm.tags.length < 10 && !postForm.tags.includes(val)) {
        postForm.tags.push(val)
        tagInput.value = ''
    }
}
const removeTag = index => postForm.tags.splice(index, 1)

const handleDelete = () => {
    uni.showModal({
        title: '提示',
        content: '确定要删除这条内容吗？',
        confirmColor: '#ff4d4f',
        success: async res => {
            if (res.confirm) {
                try {
                    await deleteNote(noteId.value)
                    uni.showToast({ title: '删除成功', icon: 'success' })
                    setTimeout(() => uni.reLaunch({ url: '/pages/index/index' }), 1500)
                } catch (error) {
                    uni.showToast({ title: '删除失败', icon: 'none' })
                }
            }
        }
    })
}
</script>

<style lang="scss" scoped>
.edit-container {
    padding: 30rpx;
    background-color: #fff;
    min-height: 100vh;
}
.form-item {
    margin-bottom: 40rpx;
}
.label {
    font-size: 30rpx;
    font-weight: bold;
    color: #333;
    margin-bottom: 20rpx;
}
.input-area {
    display: flex;
    align-items: center;
    justify-content: space-between;
    background-color: #f5f5f5;
    padding: 24rpx;
    border-radius: 12rpx;
    font-size: 28rpx;
    .placeholder {
        color: #999;
    }
}
.input {
    background-color: #f5f5f5;
    height: 80rpx;
    padding: 0 24rpx;
    border-radius: 12rpx;
    font-size: 28rpx;
}
.textarea {
    background-color: #f5f5f5;
    width: 100%;
    height: 240rpx;
    padding: 24rpx;
    border-radius: 12rpx;
    font-size: 28rpx;
    box-sizing: border-box;
}
.placeholder-style {
    color: #999;
}
.tags-input {
    .tag-field {
        background-color: #f5f5f5;
        height: 80rpx;
        padding: 0 24rpx;
        border-radius: 12rpx;
        margin-bottom: 20rpx;
        font-size: 28rpx;
    }
    .tag-list {
        display: flex;
        flex-wrap: wrap;
        .tag {
            background-color: #e6f7ff;
            color: #1890ff;
            padding: 10rpx 20rpx;
            border-radius: 30rpx;
            font-size: 26rpx;
            margin-right: 20rpx;
            margin-bottom: 20rpx;
            display: flex;
            align-items: center;
            .close-icon {
                margin-left: 10rpx;
                font-size: 30rpx;
                line-height: 1;
                color: #1890ff;
                opacity: 0.7;
            }
        }
    }
}
.footer-placeholder {
    height: 140rpx;
}
.footer-btns {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    background-color: #fff;
    padding: 20rpx 40rpx;
    padding-bottom: calc(20rpx + constant(safe-area-inset-bottom));
    padding-bottom: calc(20rpx + env(safe-area-inset-bottom));
    display: flex;
    justify-content: space-between;
    box-shadow: 0 -4rpx 16rpx rgba(0, 0, 0, 0.05);
    z-index: 999;
    .btn {
        flex: 1;
        height: 88rpx;
        line-height: 88rpx;
        border-radius: 44rpx;
        font-size: 32rpx;
        border: none;
        &::after {
            border: none;
        }
    }
    .delete-btn {
        background-color: #fff0f0;
        color: #ff4d4f;
        margin-right: 30rpx;
    }
    .save-btn {
        background-color: #2979ff;
        color: #fff;
    }
}
.upload-area {
    padding: 30rpx 0;
    .upload-label {
        display: block;
        font-size: 30rpx;
        color: #333;
        font-weight: bold;
        margin-bottom: 20rpx;
    }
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
}
</style>
