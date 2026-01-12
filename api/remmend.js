// api/auth.js
import HttpRequest from '@/api/request.js'

// 实例化请求类
const request = new HttpRequest()

// http://8.146.211.120:8080/api/notes?limit=6&page=1&keyword=%E5%87%AF%E6%96%87 搜索search
// 获得推荐 和搜索是同一个 携带关键字keyword
export function getRemmend(data) {
    return request.apiRequest(data, '/api/notes', 'GET')
}

// 获得推荐详情
// http: //8.146.211.120:8080/api/auth/getNoteReply?noteId=0b167ca865e2ccadc7d8e1e849c9695e
export function getItemDetail(data) {
    return request.apiRequest(data, '/api/getNote', 'GET')
}

// 获得详情评论
export function getItemDetailReplys(data) {
    return request.apiRequest(data, '/api/auth/getNoteReply', 'GET')
}

// api/getCategories 获得分类
export function getCategories(data) {
    return request.apiRequest(data, '/api/getCategories', 'GET')
}

//根据分类获得分类下的东西
export function getByCategoriesIdNotes(data) {
    return request.apiRequest(data, '/api/notes', 'GET')
}

//api/auth/addNote 发布笔记
export function AddNote(data) {
    return request.apiRequest(data, '/api/auth/addNote', 'POST')
}

// 文件上传
export function appUpload({
    fileSavePath,
    filePath
}) {
    return new Promise((resolve, reject) => {
        uni.uploadFile({
            url: 'http://192.168.1.207:8081/appUpload', // 替换成 appUpload 接口的实际 URL
            filePath: filePath, // 🌟 传入本地文件路径 (关键！)
            name: 'file', // 🌟 后端接收文件流的字段名 (通常是 'file' 或 'image')
            formData: {
                fileSavePath: fileSavePath, // 传递其他参数
            },
            success: (uploadRes) => {
                // uni.uploadFile 的成功回调返回的 data 是字符串，需要 JSON.parse
                try {
                    const resData = JSON.parse(uploadRes.data);
                    resolve(resData);
                } catch (e) {
                    // 如果解析失败，可能是后端返回了非 JSON 格式
                    reject({
                        message: "Upload success but response format error",
                        response: uploadRes.data
                    });
                }
            },
            fail: (err) => {
                reject(err);
            },
        });
    });
}

// 获得作者发布笔记
export function getMineNotes(data) {
    return request.apiRequest(data, '/api/auth/getMineNotes', 'GET')
}

export function getStarNotes(data) {
    return request.apiRequest(data, '/api/auth/getStarNotes', 'GET')
}

export function getUpNotes(data) {
    return request.apiRequest(data, '/api/auth/getUpNotes', 'GET')
}

// /api/auth/getMine 获得用户数据
export function getMine(data) {
    return request.apiRequest(data, '/api/auth/getMine', 'GET')
}

// upNote | starNote 点赞与收藏
export function upNote(data) {
    return request.apiRequest(data, '/api/auth/upNote', 'POST')
}

export function starNote(data) {
    return request.apiRequest(data, '/api/auth/starNote', 'POST')
}

// 关注 api/auth/followAuthor
export function followAuthor(data) {
    return request.apiRequest(data, '/api/auth/followAuthor', 'POST')
}

// http://8.146.211.120:8080/api/auth/cancelfollowAuthor 取消关注
export function cancelfollowAuthor(data) {
    return request.apiRequest(data, '/api/auth/cancelfollowAuthor', 'POST')
}

//获得所有关注的列表 api/auth/getFollowNotes
export function getAllFollowNotes(data) {
    return request.apiRequest(data, '/api/auth/getFollowNotes', 'GET')
}

// /admin/upNotes/list 获得所有点赞文章
export function getAllLikeNotess(data) {
    return request.apiRequest(data, '/api/auth/getUpNotes', 'GET')
}

// http://8.146.211.120:8080/api/auth/updateMine
export function UpdateMine(data) {
    return request.apiRequest(data, '/api/auth/updateMine', 'POST')
}

// 修改用户头像
// http://8.146.211.120:8080/api/auth/updateAuthorAvatar
export function updateAuthorAvatar(data) {
    // 拼接查询参数
    const query = Object.keys(data)
        .map(key => `${key}=${encodeURIComponent(data[key])}`)
        .join('&');
    console.log(query);

    const url = `/api/auth/updateAuthorAvatar?${query}`;

    return request.apiRequest({}, url, 'POST');
}

// 修改个人信息
// http://8.146.211.120:8080/api/auth/updateMine
export function updateMine(data) {
    return request.apiRequest(data, '/api/auth/updateMine', 'POST')
}

// /api/auth/getAuthor 获取目标博主的个人信息
export function getAuthorById(data) {
    return request.apiRequest(data, '/api/auth/getAuthor', 'GET')
}

// http://8.146.211.120:8080/api/auth/replyNote 回复评论
export function replyNote(data) {
    return request.apiRequest(data, '/api/auth/replyNote', 'POST')
}


// http://8.146.211.120:8080/api/auth/deleteNote 删除笔记
export function deleteNote(data) {
    return request.apiRequest(data, '/api/auth/deleteNote', 'POST')
}

// http://8.146.211.120:8080/api/auth/updateNote 修改笔记
export function updateNote(data) {
    return request.apiRequest(data, '/api/auth/updateNote', 'POST')
}

// http://8.146.211.120:8080/api/auth/getUpMeNotes?limit=10&page=1 获得所有点赞和收藏我的笔记记录
export function getUpMeNotes(data) {
    return request.apiRequest(data, '/api/auth/getUpMeNotes', 'POST')
}