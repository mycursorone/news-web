<template>
    <div class="editor-container" v-loaing="loading" element-loading-text="Loading...">
        <div id="iframe"></div>
    </div>
</template>

<script lang="ts" setup>
import { onMounted, onBeforeUnmount, ref, watch } from 'vue'
import { getDocumentType, DocmentType } from '@/utils/util'
import { g_sEmpty_bin } from '@/utils/empty_bin'
// @ts-ignore
import {
    initX2TScript,
    initX2T,
    convertDocument,
    c_oAscFileType2,
} from '@/utils/x2t'
const X2T = ref(null)
// 设置prop
const props = defineProps<{
    file: DocmentType
}>()

const editor = ref<any>(null)
const loading = ref(false)

// 全局 media 映射对象
const media: { [key: string]: string } = {}

onMounted(async () => {
    loading.value = true
    try {
        await initX2TScript()
        // 加载编辑器API
        await loadEditorApi()
        await initX2T()
        console.log('app has loading')
        loading.value = false
        // 页面初始化后，使用 watchEffect 监听 props.file 并执行 openFile
        // 添加props.file监听

        const stopWatch = watch(
            () => props.file.fileName,
            async () => {
                try {
                    await openFile()
                } catch (error) {
                    console.error('Error opening file:', error)
                    alert('文件打开失败，请检查文件格式')
                }
            },
            { immediate: true }, // 立即执行一次以处理初始值
        )

        // 组件卸载时停止监听
        onBeforeUnmount(stopWatch)
    } catch (error) {
        console.error('Failed to initialize editor:', error)
        // 错误已在各函数中处理
    }
})
// 合并后的文件操作方法
async function handleDocumentOperation(options: { isNew: boolean; fileName: string; file?: File }) {
    try {
        const { isNew, fileName, file } = options
        const fileType = fileName.split('.').pop() || ''
        const docType = getDocumentType(fileType)

        // 获取文档内容
        let documentData: {
            bin: ArrayBuffer
            media?: any
        }

        if (isNew) {
            // 新建文档使用空模板
            const emptyBin = g_sEmpty_bin[`.${fileType}`]
            if (!emptyBin) {
                throw new Error(`不支持的文件类型: ${fileType}`)
            }
            documentData = { bin: emptyBin }
        } else {
            // 打开现有文档需要转换
            if (!file) throw new Error('无效的文件对象')
            documentData = await convertDocument(file)
        }

        // 创建编辑器实例
        createEditorInstance({
            fileName,
            fileType,
            binData: documentData.bin,
            media: documentData.media,
        })
    } catch (error: any) {
        console.error('文档操作失败:', error)
        alert(`文档操作失败: ${error.message}`)
        throw error
    }
}

// 公共编辑器创建方法
function createEditorInstance(config: {
    fileName: string
    fileType: string
    binData: ArrayBuffer
    media?: any
}) {
    // 清理旧编辑器实例
    if (editor.value) {
        editor.value.destroyEditor()
        editor.value = null
    }

    const { fileName, fileType, binData, media } = config

    editor.value = new window.DocsAPI.DocEditor('iframe', {
        document: {
            title: fileName,
            url: fileName, // 使用文件名作为标识
            fileType: fileType,
            permissions: {
                edit: true,
                chat: false,
                protect: false,
            },
        },
        editorConfig: {
            lang: 'zh',
            customization: {
                help: false,
                about: false,
                hideRightMenu: true,
                features: {
                    spellcheck: {
                        change: false,
                    },
                },
                anonymous: {
                    request: false,
                    label: 'Guest',
                },
            },
        },
        events: {
            onAppReady: () => {
                // 设置媒体资源
                if (media) {
                    editor.value.sendCommand({
                        command: 'asc_setImageUrls',
                        data: { urls: media },
                    })
                }

                // 加载文档内容
                editor.value.sendCommand({
                    command: 'asc_openDocument',
                    data: { buf: binData },
                })
            },
            onDocumentReady: () => {
                console.log('文档加载完成:', fileName)
            },
            onSave: handleSaveDocument,
            // writeFile
            // todo writeFile 当外部粘贴图片时候处理
            writeFile: handleWriteFile,
        },
    })
}

// 修改后的openFile方法
async function openFile() {
    const { fileName, file } = props.file

    await handleDocumentOperation({
        isNew: !file, // 根据是否存在file判断是否新建
        fileName,
        file,
    })
}

// ── 监听父页面发来的 REQUEST_SAVE（父页面保存按钮触发）─────────────────
function handleParentMessage(e: MessageEvent) {
    if (e.data?.type === 'REQUEST_SAVE') {
        console.log('[OnlyOffice] Received REQUEST_SAVE from parent')

        // 方案 A：sendCommand（DocsAPI 层，覆盖部分版本）
        editor.value?.sendCommand({ command: 'asc_save', data: {} })

        // 方案 B（核心修复）：将 Ctrl+S 发到 OnlyOffice 真正的内嵌 iframe 的 document
        // OnlyOffice DocEditor 在 <div id="iframe"> 内再创建一层 iframe，
        // 键盘事件必须发到那一层才能被 OnlyOffice 捕获并触发 onSave
        setTimeout(() => {
            // 查找 OnlyOffice 内嵌的真实 iframe
            const innerIframe = document.querySelector('#iframe iframe') as HTMLIFrameElement | null
            const targetDoc = innerIframe?.contentDocument ?? document

            console.log('[OnlyOffice] Dispatching Ctrl+S to:', innerIframe ? 'inner iframe document' : 'outer document (fallback)')

            const evt = new KeyboardEvent('keydown', {
                key: 's',
                code: 'KeyS',
                ctrlKey: true,
                bubbles: true,
                cancelable: true,
            })
            targetDoc.dispatchEvent(evt)
        }, 150)
    }
}

onMounted(() => {
    window.addEventListener('message', handleParentMessage)
})

onBeforeUnmount(() => {
    window.removeEventListener('message', handleParentMessage)
    // 清理资源
    if (editor.value) {
        if (typeof editor.value.destroyEditor === 'function') {
            editor.value.destroyEditor()
        }
    }
})

function loadEditorApi(): Promise<void> {
    return new Promise((resolve, reject) => {
        // 检查是否已加载
        if (window.DocsAPI) {
            resolve()
            return
        }

        // 加载编辑器API
        const script = document.createElement('script')
        script.src = './web-apps/apps/api/documents/api.js'
        script.onload = () => resolve()
        script.onerror = (error) => {
            console.error('Failed to load OnlyOffice API:', error)
            alert('无法加载编辑器组件。请确保已正确安装 OnlyOffice API。')
            reject(error)
        }
        document.head.appendChild(script)
    })
}

interface SaveEvent {
    data: {
        data: string
        option: any
    }
}

/**
 * 将 OnlyOffice 内部 bin 数据转为标准 .docx Uint8Array（不触发下载）
 * 复用 x2t WASM 模块的转换能力
 */
async function convertBinToDocx(bin: Uint8Array, fileName: string): Promise<Uint8Array> {
    // 动态导入 x2t 内部模块
    const { default: x2tModule } = await import('@/utils/x2t')
    // @ts-ignore — 访问单例内部方法
    const converter = (x2tModule as any)._converter || x2tConverter

    // 直接使用已初始化的 window.Module（x2t WASM 模块）
    const Module = (window as any).Module
    if (!Module || !Module.FS || !Module.ccall) {
        throw new Error('x2t WASM module not ready')
    }

    // 清理文件名，生成安全路径
    const baseName = fileName.replace(/[^a-zA-Z0-9._-]/g, '_').replace(/\.\w+$/, '') || 'document'
    const binPath = `/working/${baseName}.bin`
    const docxPath = `/working/${baseName}.docx`
    const paramsPath = '/working/bin2docx_params.xml'

    // 写入 bin 到虚拟文件系统
    Module.FS.writeFile(binPath, bin)

    // 构造转换参数 XML
    const paramsXml = `<?xml version="1.0" encoding="utf-8"?>
<TaskQueueDataConvert xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xmlns:xsd="http://www.w3.org/2001/XMLSchema">
  <m_sFileFrom>${binPath}</m_sFileFrom>
  <m_sThemeDir>/working/themes</m_sThemeDir>
  <m_sFileTo>${docxPath}</m_sFileTo>
  <m_bIsNoBase64>false</m_bIsNoBase64>
</TaskQueueDataConvert>`
    Module.FS.writeFile(paramsPath, paramsXml)

    // 执行 x2t 转换
    const result = Module.ccall('main1', 'number', ['string'], [paramsPath])
    if (result !== 0) {
        throw new Error(`x2t bin→docx conversion failed with code: ${result}`)
    }

    // 读取转换结果
    const docxBytes = Module.FS.readFile(docxPath) as Uint8Array
    console.log('[OnlyOffice] bin→docx converted, size:', docxBytes.length)
    return docxBytes
}

async function handleSaveDocument(event: SaveEvent) {
    console.log('[OnlyOffice] Save event triggered')

    if (event.data && event.data.data) {
        const { data, option } = event.data
        const uint8arr: Uint8Array = data.data

        // ── 嵌入模式：转换 bin→docx 后 postMessage 给父页面 ──────────────
        const isEmbedded = window.parent && window.parent !== window
        if (isEmbedded) {
            try {
                // 先转为标准 docx bytes，再发给父页面（mammoth 才能处理）
                const docxBytes = await convertBinToDocx(uint8arr, props.file.fileName)
                const dataArray = Array.from(docxBytes)
                window.parent.postMessage(
                    {
                        type: 'ONLYOFFICE_SAVE',
                        filename: props.file.fileName.replace(/\.bin$/, '.docx'),
                        data: dataArray,
                    },
                    '*',
                )
                console.log('[OnlyOffice] postMessage(docx) sent to parent, size:', dataArray.length)
            } catch (e: any) {
                console.error('[OnlyOffice] Save pipeline error:', e)
                // 核心修复：将错误主动通知父页面，避免父页面静默等待 15s 超时
                window.parent.postMessage(
                    {
                        type: 'ONLYOFFICE_SAVE_ERROR',
                        error: e?.message || String(e),
                    },
                    '*',
                )
            }
        } else {
            // 独立窗口模式：仍用原有下载逻辑（兜底）
            // 动态调用本地下载（避免 tree-shaking 移除）
            const { convertBinToDocumentAndDownload } = await import('@/utils/x2t')
            await convertBinToDocumentAndDownload(
                uint8arr,
                props.file.fileName,
                c_oAscFileType2[option?.outputformat] || 'DOCX',
            )
        }
    }

    // 告知编辑器保存完成
    editor.value?.sendCommand({
        command: 'asc_onSaveCallback',
        data: { err_code: 0 },
    })
}

// 辅助函数：将base64转为Blob
function dataURItoBlob(dataURI: string): Blob {
    // 从base64字符串中提取数据部分
    const byteString = atob(dataURI.split(',')[1])

    // 创建ArrayBuffer
    const ab = new ArrayBuffer(byteString.length)
    const ia = new Uint8Array(ab)

    for (let i = 0; i < byteString.length; i++) {
        ia[i] = byteString.charCodeAt(i)
    }

    return new Blob([ab])
}

/**
 * 处理文件写入请求（主要用于处理粘贴的图片）
 * @param event - OnlyOffice 编辑器的文件写入事件
 */
function handleWriteFile(event: any) {
    debugger
    try {
        console.log('Write file event:', event)

        const { data: eventData } = event
        if (!eventData) {
            console.warn('No data provided in writeFile event')
            return
        }

        const {
            data: imageData, // Uint8Array 图片数据
            file: fileName, // 文件名，如 "display8image-174799443357-0.png"
            target, // 目标对象，包含 frameOrigin 等信息
        } = eventData

        // 验证数据
        if (!imageData || !(imageData instanceof Uint8Array)) {
            throw new Error('Invalid image data: expected Uint8Array')
        }

        if (!fileName || typeof fileName !== 'string') {
            throw new Error('Invalid file name')
        }

        // 从文件名中提取扩展名
        const fileExtension = fileName.split('.').pop()?.toLowerCase() || 'png'
        const mimeType = getMimeTypeFromExtension(fileExtension)

        // 创建 Blob 对象
        const blob = new Blob([imageData], { type: mimeType })

        // 创建对象 URL
        const objectUrl = URL.createObjectURL(blob)
        // 将图片设置为base64url
        //  const base64Url = `data:${mimeType};base64,${btoa(String.fromCharCode(...imageData))}`;
        // 将图片URL添加到媒体映射中，使用原始文件名作为key
        media[`media/${fileName}`] = objectUrl
        editor.value.sendCommand({
            command: 'asc_setImageUrls',
            data: {
                urls: media,
            },
        })

        editor.value.sendCommand({
            command: 'asc_writeFileCallback',
            data: {
                // 图片base64
                path: objectUrl,
                imgName: fileName,
            },
        })
        console.log(`Successfully processed image: ${fileName}, URL: ${media}`)
    } catch (error) {
        console.error('Error handling writeFile:', error)

        // 通知编辑器文件处理失败
        if (editor.value && typeof editor.value.sendCommand === 'function') {
            editor.value.sendCommand({
                command: 'asc_writeFileCallback',
                data: {
                    success: false,
                    error: error.message,
                },
            })
        }

        if (event.callback && typeof event.callback === 'function') {
            event.callback({
                success: false,
                error: error.message,
            })
        }
    }
}

/**
 * 根据文件扩展名获取 MIME 类型
 * @param extension - 文件扩展名
 * @returns string - MIME 类型
 */
function getMimeTypeFromExtension(extension: string): string {
    const mimeMap: { [key: string]: string } = {
        png: 'image/png',
        jpg: 'image/jpeg',
        jpeg: 'image/jpeg',
        gif: 'image/gif',
        bmp: 'image/bmp',
        webp: 'image/webp',
        svg: 'image/svg+xml',
        ico: 'image/x-icon',
        tiff: 'image/tiff',
        tif: 'image/tiff',
    }

    return mimeMap[extension?.toLowerCase()] || 'image/png'
}

// 组件卸载时清理对象 URL
onBeforeUnmount(() => {
    // 清理媒体资源的对象 URL
    Object.values(media).forEach((url) => {
        if (typeof url === 'string' && url.startsWith('blob:')) {
            URL.revokeObjectURL(url)
        }
    })

    // 清理编辑器资源
    if (editor.value) {
        if (typeof editor.value.destroyEditor === 'function') {
            editor.value.destroyEditor()
        }
    }
})
</script>

<style scoped>
.editor-container {
    width: 100%;
    height: 100vh;
}

#iframe {
    width: 100%;
    height: 100%;
}
</style>

