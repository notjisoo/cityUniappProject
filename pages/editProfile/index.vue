<template>
    <view class="edit-profile-container">
        <view class="content-wrap">
            <u-cell-group :border="false">
                <u-cell title="头像" isLink @click="changeAvatar">
                    <template #value>
                        <u-avatar :src="profileForm.avatar" size="40"></u-avatar>
                    </template>
                </u-cell>
            </u-cell-group>

            <u-gap height="20" bgColor="#f7f7f7"></u-gap>

            <u-cell-group :border="false">
                <u-cell title="昵称" :isLink="false" :arrow="false">
                    <template #value>
                        <u-input
                            v-model="profileForm.nickname"
                            placeholder="请输入新昵称"
                            border="none"
                            inputAlign="right"
                            clearable
                            :maxlength="15"
                            :customStyle="{ width: '300rpx' }"
                        ></u-input>
                    </template>
                </u-cell>
            </u-cell-group>

            <u-cell-group :border="false">
                <u-cell title="ID" :value="userInfo.authorId" :isLink="false" :arrow="false"></u-cell>
            </u-cell-group>
        </view>

        <view class="footer-btn-wrap">
            <u-button type="primary" shape="square" :disabled="!isProfileChanged" @click="saveProfile" color="#69dade">保存</u-button>
        </view>
    </view>
</template>
<script setup>
import { reactive, ref, computed, nextTick, onMounted } from 'vue'
import { appUpload, updateAuthorAvatar, updateMine, getMine } from '../../api/remmend'

// 模拟当前用户信息
const userInfo = reactive({})

const profileForm = reactive({
    nickname: userInfo.nickname,
    avatar: userInfo.avatar
})

const isProfileChanged = computed(() => {
    return profileForm.nickname !== userInfo.nickname || profileForm.avatar !== userInfo.avatar
})

const changeAvatar = () => {
    uni.chooseImage({
        count: 1,
        sizeType: ['compressed'],
        sourceType: ['album', 'camera'],
        success: async res => {
            const tempFilePath = res.tempFilePaths[0]

            console.log('开始上传:', Date.now())
            const uploadResult = await appUpload({
                fileSavePath: '/avatar',
                filePath: tempFilePath
            })
            const fileId = uploadResult?.result?.fileId
            console.log('上传完成:', Date.now())

            if (fileId) {
                console.log('开始更新头像:', Date.now())
                const updateAuthorAvatarResult = await updateAuthorAvatar({
                    fileId: fileId
                })
                console.log('更新完成:', Date.now())

                console.log(updateAuthorAvatarResult)
            } else {
                console.error('fileId 为空，无法更新头像')
            }

            profileForm.avatar = tempFilePath
        },
        fail: () => {
            uni.showToast({
                title: '选择图片失败',
                icon: 'error',
                mask: true
            })
        }
    })
}

const saveProfile = async () => {
    if (!isProfileChanged.value) {
        uni.showToast({
            title: '资料未做修改',
            icon: 'warning',
            mask: true
        })
        return
    }

    if (profileForm.nickname.trim().length < 2) {
        uni.showToast({
            title: '昵称至少2个字符',
            icon: 'error',
            mask: true
        })
        return
    }

    uni.showLoading({ title: '保存中...' })

    const res = await updateMine({
        ...userInfo,
        authorName: profileForm.nickname
    })

    uni.hideLoading()

    userInfo.nickname = res.data.authorName
    userInfo.avatar = res.data.avatarUrl

    uni.showToast({
        title: '资料保存成功',
        icon: 'success',
        mask: true
    })
    setTimeout(() => {
        uni.switchTab({
            url: '/pages/me/index'
        })
    }, 200)
}

// getMine
const getMinedata = async () => {
    const res = await getMine()
    Object.assign(userInfo, res.data)
    profileForm.nickname = res.data.authorName
    profileForm.avatar = res.data.avatarUrl
}
// onload
onMounted(() => {
    getMinedata()
})
</script>

<style lang="scss" scoped>
.edit-profile-container {
    min-height: 100vh;
    background-color: #f7f7f7;
}

.content-wrap {
    background-color: #ffffff;
}

.footer-btn-wrap {
    padding: 40rpx 40rpx;

    .u-button {
        height: 90rpx;
        border-radius: 16rpx;
        font-size: 34rpx;
        font-weight: bold;
    }
}
</style>
